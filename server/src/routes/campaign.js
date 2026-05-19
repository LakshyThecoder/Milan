/**
 * POST /api/campaign/adcopy    — generate ad copy variants
 * POST /api/campaign/ab        — generate A/B test variants
 * POST /api/campaign/strategy  — full campaign strategy
 */
import { Router } from 'express';
import { gemini } from '../lib/gemini.js';

const router = Router();

router.post('/adcopy', async (req, res) => {
  const { product, audience, goal, platform, budget, usp } = req.body;
  try {
    const raw = await gemini(
      `You are a world-class performance marketer. Create high-converting ad copy for:
      Product/Service: ${product}
      Audience: ${audience}
      Goal: ${goal || 'conversions'}
      Platform: ${platform || 'Google Ads'}
      USP: ${usp || 'not specified'}
      
      Return JSON with 3 variants:
      {
        "variants": [
          {
            "id": "A"|"B"|"C",
            "angle": string,
            "headline": string,
            "headline2": string,
            "description": string,
            "cta": string,
            "estimatedCTR": string,
            "targetEmotion": string
          }
        ],
        "audienceInsights": string,
        "recommendedBid": string
      }`,
      'pro', { temperature: 0.7, maxTokens: 2048 }
    );
    const match = raw.match(/\{[\s\S]*\}/);
    res.json(JSON.parse(match?.[0] || '{}'));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/ab', async (req, res) => {
  const { element, original, goal, audience } = req.body;
  try {
    const raw = await gemini(
      `Create A/B test variants for this ${element}:
      Original: "${original}"
      Goal: ${goal || 'increase conversions'}
      Audience: ${audience}
      
      Return JSON:
      {
        "variantA": { "text": string, "hypothesis": string, "expectedLift": string },
        "variantB": { "text": string, "hypothesis": string, "expectedLift": string },
        "testingGuidelines": string,
        "successMetrics": string[]
      }`,
      'flash', { temperature: 0.8 }
    );
    const match = raw.match(/\{[\s\S]*\}/);
    res.json(JSON.parse(match?.[0] || '{}'));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/strategy', async (req, res) => {
  const { objective, budget, audience, product, duration, channels } = req.body;
  try {
    const raw = await gemini(
      `Create a complete campaign strategy:
      Objective: ${objective}
      Budget: ${budget}
      Audience: ${audience}
      Product: ${product}
      Duration: ${duration || '30 days'}
      Channels: ${channels?.join(', ') || 'Google, LinkedIn, Email'}
      
      Return JSON:
      {
        "campaignName": string,
        "theme": string,
        "channelSplit": [{ "channel": string, "budget": string, "goal": string }],
        "timeline": [{ "week": number, "activities": string[] }],
        "kpis": [{ "metric": string, "target": string }],
        "creativeDirection": string,
        "estimatedROI": string
      }`,
      'pro', { maxTokens: 2048 }
    );
    const match = raw.match(/\{[\s\S]*\}/);
    res.json(JSON.parse(match?.[0] || '{}'));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
