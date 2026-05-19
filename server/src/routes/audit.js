/**
 * POST /api/audit
 * Full CMO intelligence pipeline:
 * 1. Playwright deep-scrape of business website + competitor sites
 * 2. SerpAPI — real keyword ranking data
 * 3. NewsAPI  — competitor news monitoring
 * 4. Reddit   — real audience pain points
 * 5. Google Places — local business intel
 * 6. Gemini 2.5 Pro — synthesize everything into actionable strategy
 */
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { gemini } from '../lib/gemini.js';
import { deepScrape, scrapeMany, scrapePricing } from '../lib/scraper.js';
import {
  serpSearch, serpKeywordRankings,
  monitorCompetitors, redditInsights,
  competitorPlacesAnalysis, findImages,
  getTrendingTopics,
} from '../lib/intelligence.js';

const router = Router();
const prisma = new PrismaClient();

router.post('/', async (req, res) => {
  const {
    description, websiteUrl, businessName,
    competitorUrls = [], goals = [], audience = [],
    industry = '',
  } = req.body;

  if (!description) return res.status(400).json({ error: 'description is required' });

  /* Stream progress events so frontend can animate each phase */
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const emit = (phase, data) => {
    res.write(`data: ${JSON.stringify({ phase, ...data })}\n\n`);
  };

  /* Create a pending AuditResult row immediately */
  const userId = req.user?.userId;
  let auditId = null;
  if (userId) {
    try {
      const rows = await prisma.$queryRawUnsafe(
        `INSERT INTO "AuditResult" ("id","userId","status","updatedAt")
         VALUES (gen_random_uuid()::text,$1,'running',now())
         RETURNING "id"`,
        userId
      );
      auditId = rows[0]?.id;
    } catch { /* non-fatal */ }
  }

  try {
    emit('start', { message: 'Initialising intelligence pipeline…', auditId });

    /* ── Phase 1: Playwright scrape own website ── */
    emit('scraping', { message: 'Scanning your website with Playwright…' });
    const [ownSite, competitorSites] = await Promise.all([
      websiteUrl ? deepScrape(websiteUrl, { screenshot: true }) : Promise.resolve(null),
      competitorUrls.length ? scrapeMany(competitorUrls.slice(0, 4)) : Promise.resolve([]),
    ]);

    /* ── Phase 2: Competitor pricing pages ── */
    emit('pricing', { message: 'Extracting competitor pricing…' });
    const pricingData = competitorUrls.length
      ? await Promise.all(competitorUrls.slice(0, 3).map(u => scrapePricing(u)))
      : [];

    /* ── Phase 3: SERP intelligence ── */
    emit('serp', { message: 'Running SERP analysis…' });
    const primaryKeywords = industry
      ? [`${industry} software`, `best ${industry} tool`, `${industry} platform`]
      : description.split(' ').slice(0, 5);

    const [serpData, keywordRankings] = await Promise.all([
      serpSearch(`${businessName || description} ${industry}`.trim()),
      websiteUrl ? serpKeywordRankings(new URL(websiteUrl).hostname, primaryKeywords) : Promise.resolve([]),
    ]);

    /* ── Phase 4: News + Reddit intelligence ── */
    emit('intelligence', { message: 'Monitoring news & community signals…' });
    const competitorNames = competitorUrls.map(u => {
      try { return new URL(u).hostname.replace('www.', ''); } catch { return u; }
    });

    const [newsSignals, redditPosts, trendingTopics] = await Promise.all([
      monitorCompetitors(competitorNames, industry),
      redditInsights(industry || description.split(' ').slice(0, 3).join(' ')),
      getTrendingTopics(industry || 'B2B SaaS'),
    ]);

    /* ── Phase 5: Local business intel ── */
    emit('places', { message: 'Gathering local business intelligence…' });
    const placesData = competitorNames.length
      ? await competitorPlacesAnalysis(competitorNames.slice(0, 3), industry)
      : [];

    /* ── Phase 6: AI images for brand ── */
    const heroImages = await findImages(`${industry || 'business'} professional modern`);

    /* ── Phase 7: Gemini 2.5 Pro synthesis ── */
    emit('strategy', { message: 'Gemini 2.5 Pro synthesising full CMO strategy…' });

    const ownSiteContext = ownSite
      ? `Website title: ${ownSite.title}\nDescription: ${ownSite.description}\nH1s: ${ownSite.h1s?.join(', ')}\nBody: ${ownSite.bodyText?.slice(0, 1500)}`
      : 'No website provided';

    const competitorContext = competitorSites.map((s, i) => `
Competitor ${i + 1} (${competitorUrls[i]}):
  Title: ${s.title}
  H1s: ${s.h1s?.join(', ')}
  CTAs: ${s.ctaButtons?.join(', ')}
  Pricing found: ${pricingData[i]?.found ? pricingData[i].prices.join(' | ') : 'not scraped'}
  Body preview: ${s.bodyText?.slice(0, 800)}
`).join('\n---\n');

    const serpContext = serpData.organic?.slice(0, 5).map(r => `#${r.position} ${r.domain}: ${r.snippet}`).join('\n') || 'No SERP data';
    const newsContext = newsSignals.slice(0, 8).map(n => `[${n.source}] ${n.title}`).join('\n') || 'No news';
    const redditContext = redditPosts.slice(0, 6).map(r => `r/${r.subreddit} (${r.score}↑): ${r.title}`).join('\n') || 'No Reddit data';
    const trendContext = [...(trendingTopics.newsTopics || []).slice(0, 4), ...(trendingTopics.redditTopics || []).slice(0, 4)].join(', ');

    const strategyPrompt = `You are a world-class CMO and growth strategist. You have access to LIVE market intelligence.

BUSINESS:
Name: ${businessName || 'Unknown'}
Description: ${description}
Goals: ${goals.join(', ') || 'growth, leads, brand awareness'}
Target audience: ${audience.join(', ') || 'not specified'}
Industry: ${industry || 'SaaS/Tech'}

OWN WEBSITE ANALYSIS (Playwright-scraped):
${ownSiteContext}

COMPETITOR INTELLIGENCE (Live-scraped):
${competitorContext || 'No competitors provided'}

SERP LANDSCAPE (SerpAPI):
${serpContext}

COMPETITOR NEWS (NewsAPI - last 7 days):
${newsContext}

REDDIT AUDIENCE SIGNALS (Real pain points):
${redditContext}

TRENDING TOPICS IN INDUSTRY:
${trendContext}

Based on ALL this real market intelligence, generate the most comprehensive CMO strategy ever written. Return ONLY valid JSON:
{
  "brandVoice": {
    "tone": string,
    "personality": string[],
    "avoid": string[],
    "messagingFramework": string
  },
  "targetAudience": {
    "primary": string,
    "secondary": string,
    "painPoints": string[],
    "desiredOutcomes": string[],
    "watering_holes": string[]
  },
  "contentPillars": string[],
  "seoKeywords": {
    "primary": string[],
    "longTail": string[],
    "contentGap": string[]
  },
  "competitors": string[],
  "competitorWeaknesses": { [name: string]: string },
  "quickWins": string[],
  "30dayPlan": {
    "week1": string[],
    "week2": string[],
    "week3": string[],
    "week4": string[]
  },
  "channelPriority": { "channel": string, "rationale": string, "expectedROI": string }[],
  "contentCalendarThemes": string[],
  "emailSequenceOutline": { "subject": string, "goal": string }[],
  "monthlyGoals": { "traffic": string, "leads": string, "content": string, "revenue": string },
  "unfairAdvantage": string,
  "northStarMetric": string
}`;

    const strategyRaw = await gemini(strategyPrompt, 'pro', { maxTokens: 4096, temperature: 0.3 });

    let strategy;
    try {
      const match = strategyRaw.match(/\{[\s\S]*\}/);
      strategy = JSON.parse(match?.[0] || strategyRaw);
    } catch {
      strategy = { raw: strategyRaw };
    }

    const competitorDataArr = competitorSites.map((s, i) => ({
      url:     competitorUrls[i],
      ...s,
      pricing: pricingData[i] || null,
    }));

    /* Persist results to DB */
    if (auditId) {
      try {
        await prisma.$executeRawUnsafe(
          `UPDATE "AuditResult" SET
            "status"          = 'complete',
            "strategy"        = $1,
            "websiteAnalysis" = $2,
            "competitorData"  = $3,
            "serpData"        = $4,
            "newsSignals"     = $5,
            "redditInsights"  = $6,
            "trendingTopics"  = $7,
            "completedAt"     = now(),
            "updatedAt"       = now()
          WHERE "id" = $8`,
          JSON.stringify(strategy),
          JSON.stringify(ownSite),
          JSON.stringify(competitorDataArr),
          JSON.stringify(serpData),
          JSON.stringify(newsSignals.slice(0, 10)),
          JSON.stringify(redditPosts.slice(0, 8)),
          JSON.stringify(trendingTopics),
          auditId
        );
      } catch (dbErr) {
        console.error('[audit] DB persist error:', dbErr.message);
      }
    }

    emit('complete', { message: 'Intelligence pipeline complete!', auditId });
    res.write('data: [DONE]\n\n');

    const payload = {
      success:         true,
      auditId,
      businessName:    businessName || '',
      websiteUrl:      websiteUrl   || '',
      goals, audience, industry,
      websiteAnalysis: ownSite,
      competitorData:  competitorDataArr,
      serpData,
      keywordRankings,
      newsSignals:     newsSignals.slice(0, 10),
      redditInsights:  redditPosts.slice(0, 8),
      trendingTopics,
      placesData,
      heroImages:      heroImages.photos || [],
      strategy,
      generatedAt:     new Date().toISOString(),
    };

    res.write(`data: ${JSON.stringify({ phase: 'result', payload })}\n\n`);
    res.end();

  } catch (err) {
    console.error('[audit]', err);
    if (auditId) {
      try {
        await prisma.$executeRawUnsafe(
          `UPDATE "AuditResult" SET "status"='error',"errorMessage"=$1,"updatedAt"=now() WHERE "id"=$2`,
          err.message, auditId
        );
      } catch { /* ignore */ }
    }
    emit('error', { message: err.message });
    res.write('data: [DONE]\n\n');
    res.end();
  }
});

/* Also support non-streaming POST for compatibility */
router.post('/sync', async (req, res) => {
  const { description, websiteUrl, businessName, competitorUrls = [], goals = [], audience = [], industry = '' } = req.body;
  if (!description) return res.status(400).json({ error: 'description required' });

  try {
    const [ownSite] = await Promise.all([
      websiteUrl ? deepScrape(websiteUrl) : Promise.resolve(null),
    ]);

    const strategy = await gemini(
      `CMO strategy for: ${businessName} — ${description}. Industry: ${industry}.
       Website data: ${ownSite?.bodyText?.slice(0, 1000) || 'none'}.
       Return JSON with brandVoice, targetAudience, contentPillars, seoKeywords, competitors, quickWins, monthlyGoals.`,
      'pro', { maxTokens: 2048, temperature: 0.4 }
    );

    let parsed;
    try { parsed = JSON.parse(strategy.match(/\{[\s\S]*\}/)?.[0] || '{}'); }
    catch { parsed = { raw: strategy }; }

    res.json({ success: true, businessName, websiteUrl, strategy: parsed, websiteAnalysis: ownSite, generatedAt: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── GET /api/audit/latest — most recent completed audit for user ── */
router.get('/latest', async (req, res) => {
  const userId = req.user?.userId;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const rows = await prisma.$queryRawUnsafe(
      `SELECT * FROM "AuditResult"
       WHERE "userId" = $1
       ORDER BY "startedAt" DESC
       LIMIT 1`,
      userId
    );
    if (!rows.length) return res.json({ audit: null });

    const a = rows[0];
    res.json({
      audit: {
        ...a,
        strategy:        a.strategy        ? JSON.parse(a.strategy)        : null,
        websiteAnalysis: a.websiteAnalysis  ? JSON.parse(a.websiteAnalysis) : null,
        competitorData:  a.competitorData   ? JSON.parse(a.competitorData)  : null,
        serpData:        a.serpData         ? JSON.parse(a.serpData)        : null,
        newsSignals:     a.newsSignals      ? JSON.parse(a.newsSignals)     : null,
        redditInsights:  a.redditInsights   ? JSON.parse(a.redditInsights)  : null,
        trendingTopics:  a.trendingTopics   ? JSON.parse(a.trendingTopics)  : null,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── GET /api/audit/status/:id — poll a specific audit run ── */
router.get('/status/:id', async (req, res) => {
  const userId = req.user?.userId;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const rows = await prisma.$queryRawUnsafe(
      `SELECT "id","status","errorMessage","startedAt","completedAt"
       FROM "AuditResult"
       WHERE "id" = $1 AND "userId" = $2
       LIMIT 1`,
      req.params.id, userId
    );
    if (!rows.length) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
