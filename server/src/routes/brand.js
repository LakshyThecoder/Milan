/**
 * POST /api/brand/analyze     — full competitor + brand analysis
 * POST /api/brand/competitors — scrape & analyze competitor websites
 * GET  /api/brand/swot        — SWOT analysis from stored context
 */
import { Router } from 'express';
import { gemini, geminiWithUrl } from '../lib/gemini.js';

const router = Router();

router.post('/analyze', async (req, res) => {
  const { businessName, description, websiteUrl, competitorUrls = [] } = req.body;
  if (!description) return res.status(400).json({ error: 'description required' });

  try {
    const [brandAnalysis, ...competitorAnalyses] = await Promise.all([
      websiteUrl
        ? geminiWithUrl(websiteUrl,
            `Analyze this brand's website. Extract: positioning, messaging, design quality, 
             content strategy, SEO signals, CTAs, social proof. Be specific and actionable.`, 'flash')
        : Promise.resolve('No website provided.'),
      ...competitorUrls.slice(0, 3).map(url =>
        geminiWithUrl(url,
          `Analyze this competitor website. Extract: main product/offer, pricing signals, 
           target audience, strengths, weaknesses, content themes. Be brief and specific.`, 'flash')
          .catch(() => `Could not analyze ${url}`)
      ),
    ]);

    const swot = await gemini(
      `Based on this brand and competitor analysis, create a detailed SWOT analysis.
      
      Business: ${businessName} — ${description}
      Brand Analysis: ${brandAnalysis}
      Competitor Analyses: ${competitorAnalyses.join('\n---\n')}
      
      Return JSON: {
        "strengths": string[],
        "weaknesses": string[],
        "opportunities": string[],
        "threats": string[],
        "contentGaps": string[],
        "differentiators": string[]
      }`,
      'pro', { temperature: 0.3, maxTokens: 2048 }
    );

    const match = swot.match(/\{[\s\S]*\}/);
    res.json({
      brandAnalysis,
      competitorAnalyses,
      swot: JSON.parse(match?.[0] || '{}'),
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[brand/analyze]', err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/voice', async (req, res) => {
  const { description, audience, competitors, tone } = req.body;
  try {
    const raw = await gemini(
      `Define a complete brand voice guide for this business:
      Description: ${description}
      Audience: ${audience}
      Competitors: ${competitors?.join(', ')}
      Desired tone: ${tone || 'professional, approachable'}
      
      Return JSON: {
        "primaryTone": string,
        "personality": string[],
        "writingStyle": string,
        "doList": string[],
        "dontList": string[],
        "sampleTaglines": string[],
        "vocabularyToUse": string[],
        "vocabularyToAvoid": string[]
      }`,
      'pro', { temperature: 0.5, maxTokens: 1024 }
    );
    const match = raw.match(/\{[\s\S]*\}/);
    res.json({ brandVoice: JSON.parse(match?.[0] || '{}') });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
