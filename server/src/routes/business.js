/**
 * /api/business
 * Save & retrieve the user's BusinessProfile.
 * Also triggers the background CMO intelligence audit pipeline.
 */
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { gemini } from '../lib/gemini.js';

const router  = Router();
const prisma  = new PrismaClient();

/* ── GET /api/business — return saved profile ── */
router.get('/', async (req, res) => {
  try {
    const profile = await prisma.$queryRawUnsafe(
      `SELECT * FROM "BusinessProfile" WHERE "userId" = $1 LIMIT 1`,
      req.user.userId
    );
    if (!profile.length) return res.json({ profile: null });

    const p = profile[0];
    res.json({
      profile: {
        ...p,
        goals:          JSON.parse(p.goals          || '[]'),
        audience:       JSON.parse(p.audience       || '[]'),
        competitorUrls: JSON.parse(p.competitorUrls || '[]'),
        addonData:      p.addonData ? JSON.parse(p.addonData) : null,
      },
    });
  } catch (err) {
    console.error('[GET /api/business]', err);
    res.status(500).json({ error: err.message });
  }
});

/* ── POST /api/business — upsert profile ── */
router.post('/', async (req, res) => {
  const {
    businessName, description, websiteUrl, industry,
    goals = [], audience = [], competitorUrls = [], addonData = null,
  } = req.body;

  if (!description) return res.status(400).json({ error: 'description required' });

  try {
    /* Auto-discover competitors via Gemini if none supplied */
    let finalCompetitors = competitorUrls;
    if (!competitorUrls.length && (websiteUrl || description)) {
      try {
        const raw = await gemini(
          `List 4 real competitor website URLs for this business (return ONLY a JSON array of URLs, no markdown):
Business: ${businessName || ''} — ${description}
Industry: ${industry || 'unknown'}`,
          'flash', { maxTokens: 256, temperature: 0.3 }
        );
        const match = raw.match(/\[[\s\S]*?\]/);
        if (match) finalCompetitors = JSON.parse(match[0]).filter(u => u.startsWith('http'));
      } catch { /* non-fatal */ }
    }

    /* Upsert */
    await prisma.$executeRawUnsafe(`
      INSERT INTO "BusinessProfile"
        ("id","userId","businessName","description","websiteUrl","industry","goals","audience","competitorUrls","addonData","updatedAt")
      VALUES
        (gen_random_uuid()::text, $1, $2, $3, $4, $5, $6, $7, $8, $9, now())
      ON CONFLICT ("userId") DO UPDATE SET
        "businessName"   = EXCLUDED."businessName",
        "description"    = EXCLUDED."description",
        "websiteUrl"     = EXCLUDED."websiteUrl",
        "industry"       = EXCLUDED."industry",
        "goals"          = EXCLUDED."goals",
        "audience"       = EXCLUDED."audience",
        "competitorUrls" = EXCLUDED."competitorUrls",
        "addonData"      = COALESCE(EXCLUDED."addonData", "BusinessProfile"."addonData"),
        "updatedAt"      = now()
    `,
      req.user.userId,
      businessName || null,
      description,
      websiteUrl   || null,
      industry     || null,
      JSON.stringify(goals),
      JSON.stringify(audience),
      JSON.stringify(finalCompetitors),
      addonData ? JSON.stringify(addonData) : null,
    );

    const saved = await prisma.$queryRawUnsafe(
      `SELECT * FROM "BusinessProfile" WHERE "userId" = $1 LIMIT 1`,
      req.user.userId
    );
    const p = saved[0];

    res.json({
      success: true,
      profile: {
        ...p,
        goals:          JSON.parse(p.goals          || '[]'),
        audience:       JSON.parse(p.audience       || '[]'),
        competitorUrls: JSON.parse(p.competitorUrls || '[]'),
        addonData:      p.addonData ? JSON.parse(p.addonData) : null,
      },
      competitorsDiscovered: finalCompetitors.length > 0 && !competitorUrls.length,
    });
  } catch (err) {
    console.error('[POST /api/business]', err);
    res.status(500).json({ error: err.message });
  }
});

/* ── PATCH /api/business/addons — merge in addon data (HubSpot, GA, etc.) ── */
router.patch('/addons', async (req, res) => {
  const { addonType, data } = req.body;
  if (!addonType || !data) return res.status(400).json({ error: 'addonType and data required' });

  try {
    const existing = await prisma.$queryRawUnsafe(
      `SELECT "addonData" FROM "BusinessProfile" WHERE "userId" = $1 LIMIT 1`,
      req.user.userId
    );

    const current = existing[0]?.addonData ? JSON.parse(existing[0].addonData) : {};
    const merged  = { ...current, [addonType]: data, updatedAt: new Date().toISOString() };

    await prisma.$executeRawUnsafe(
      `UPDATE "BusinessProfile" SET "addonData" = $1, "updatedAt" = now() WHERE "userId" = $2`,
      JSON.stringify(merged),
      req.user.userId
    );

    res.json({ success: true, addonData: merged });
  } catch (err) {
    console.error('[PATCH /api/business/addons]', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
