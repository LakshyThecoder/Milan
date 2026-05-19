/**
 * POST /api/analytics/report  — generate AI marketing report from raw data
 * POST /api/analytics/insights — get AI insights from metrics
 */
import { Router } from 'express';
import { gemini } from '../lib/gemini.js';

const router = Router();

router.post('/report', async (req, res) => {
  const { metrics, period, business } = req.body;
  try {
    const report = await gemini(
      `You are a data-driven CMO. Analyze these marketing metrics and write an executive report.
      
      Business: ${business}
      Period: ${period || 'last 30 days'}
      Metrics: ${JSON.stringify(metrics, null, 2)}
      
      Return JSON:
      {
        "executiveSummary": string,
        "keyWins": string[],
        "concerns": string[],
        "recommendations": [{ "action": string, "priority": "high|medium|low", "expectedImpact": string }],
        "nextMonthFocus": string[],
        "channelGrades": [{ "channel": string, "grade": string, "rationale": string }]
      }`,
      'pro', { temperature: 0.3, maxTokens: 2048 }
    );
    const match = report.match(/\{[\s\S]*\}/);
    res.json({ report: JSON.parse(match?.[0] || '{}') });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/insights', async (req, res) => {
  const { data, question } = req.body;
  try {
    const answer = await gemini(
      `Analyze this marketing data and answer the question.
      Data: ${JSON.stringify(data)}
      Question: ${question}
      
      Be specific, data-driven, and actionable. Keep under 200 words.`,
      'flash', { temperature: 0.4 }
    );
    res.json({ insight: answer });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
