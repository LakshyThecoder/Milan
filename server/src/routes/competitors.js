/**
 * POST /api/competitors/analyze  — deep competitor analysis
 * POST /api/competitors/monitor  — get latest content/signals from competitor URLs
 */
import { Router } from 'express';
import { gemini, geminiWithUrl } from '../lib/gemini.js';

const router = Router();

router.post('/analyze', async (req, res) => {
  const { competitorUrls = [], yourBusiness, industry } = req.body;
  if (!competitorUrls.length) return res.status(400).json({ error: 'competitorUrls required' });

  try {
    const analyses = await Promise.all(
      competitorUrls.slice(0, 4).map(url =>
        geminiWithUrl(url,
          `Analyze this competitor website deeply. Extract:
           - Main product/service and pricing signals
           - Target audience and positioning
           - Content strategy and themes  
           - SEO keywords they target
           - Their strengths and weaknesses
           - Recent content or announcements
           
           Be specific and actionable. Format as structured analysis.`, 'flash')
          .catch(err => `Analysis failed for ${url}: ${err.message}`)
      )
    );

    const comparison = await gemini(
      `You are a strategic CMO. Compare these competitor analyses against our business:
      
      Our business: ${yourBusiness}
      Industry: ${industry}
      
      Competitor analyses:
      ${analyses.map((a, i) => `Competitor ${i + 1} (${competitorUrls[i]}):\n${a}`).join('\n\n---\n\n')}
      
      Return JSON:
      {
        "competitorMatrix": [
          {
            "url": string,
            "name": string,
            "positioning": string,
            "strengths": string[],
            "weaknesses": string[],
            "contentThemes": string[],
            "threatLevel": "high|medium|low"
          }
        ],
        "marketGaps": string[],
        "ourAdvantages": string[],
        "urgentActions": string[],
        "contentOpportunities": string[]
      }`,
      'pro', { temperature: 0.3, maxTokens: 3000 }
    );

    const match = comparison.match(/\{[\s\S]*\}/);
    res.json({
      rawAnalyses: analyses,
      comparison: JSON.parse(match?.[0] || '{}'),
      analyzedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('[competitors/analyze]', err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/monitor', async (req, res) => {
  const { competitorUrls = [] } = req.body;
  try {
    const signals = await Promise.all(
      competitorUrls.slice(0, 4).map(async url => {
        const analysis = await geminiWithUrl(url,
          `What is the most recent/notable content, news, or strategic move on this website?
           Focus on: new product launches, pricing changes, new content, partnerships, campaigns.
           Be brief and specific. Date signals if visible.`, 'flash'
        ).catch(() => 'Could not fetch');
        return { url, signal: analysis };
      })
    );
    res.json({ signals, monitoredAt: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
