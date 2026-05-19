/**
 * POST /api/seo/keywords   — keyword research + clusters
 * POST /api/seo/audit      — on-page SEO audit
 * POST /api/seo/strategy   — full SEO content strategy
 */
import { Router } from 'express';
import { gemini, geminiWithUrl } from '../lib/gemini.js';

const router = Router();

router.post('/keywords', async (req, res) => {
  const { industry, audience, websiteUrl, seedKeywords = [] } = req.body;
  try {
    const raw = await gemini(
      `You are an expert SEO strategist. Generate a comprehensive keyword research report.

      Industry: ${industry}
      Target audience: ${audience}
      Seed keywords: ${seedKeywords.join(', ')}
      ${websiteUrl ? `Website: ${websiteUrl}` : ''}

      Return JSON with this structure:
      {
        "clusters": [
          {
            "name": string,
            "intent": "informational|commercial|transactional|navigational",
            "keywords": [{ "term": string, "volume": string, "difficulty": string, "priority": "high|medium|low" }]
          }
        ],
        "quickWins": [{ "term": string, "rationale": string }],
        "longTail": string[],
        "topicalAuthority": string[]
      }`,
      'pro', { temperature: 0.3, maxTokens: 3000 }
    );
    const match = raw.match(/\{[\s\S]*\}/);
    res.json({ keywords: JSON.parse(match?.[0] || '{}') });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/audit', async (req, res) => {
  const { websiteUrl } = req.body;
  if (!websiteUrl) return res.status(400).json({ error: 'websiteUrl required' });
  try {
    const analysis = await geminiWithUrl(websiteUrl,
      `Perform a thorough SEO audit of this website. Check:
       - Title tags, meta descriptions, H1-H6 structure
       - Content quality, keyword usage, internal linking
       - Page speed signals, mobile-friendliness indicators
       - Schema markup, Open Graph tags
       - Content gaps and opportunities
       
       Return JSON: {
         "score": number (0-100),
         "criticalIssues": string[],
         "recommendations": [{ "issue": string, "fix": string, "impact": "high|medium|low" }],
         "strengths": string[],
         "technicalChecklist": { "item": string, "status": "pass|fail|warning" }[]
       }`, 'pro'
    );
    const match = analysis.match(/\{[\s\S]*\}/);
    res.json({ audit: JSON.parse(match?.[0] || '{}'), url: websiteUrl });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/strategy', async (req, res) => {
  const { business, keywords, audience, months = 3 } = req.body;
  try {
    const strategy = await gemini(
      `Create a ${months}-month SEO content strategy for:
      Business: ${business}
      Target keywords: ${keywords?.join(', ')}
      Audience: ${audience}
      
      Return JSON: {
        "pillarPages": [{ "title": string, "targetKeyword": string, "outline": string[] }],
        "clusterContent": [{ "title": string, "pillar": string, "type": string }],
        "monthlyPlan": [{ "month": number, "focus": string, "pieces": number }],
        "expectedResults": { "month1": string, "month3": string, "month6": string }
      }`,
      'pro', { maxTokens: 3000 }
    );
    const match = strategy.match(/\{[\s\S]*\}/);
    res.json({ strategy: JSON.parse(match?.[0] || '{}') });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
