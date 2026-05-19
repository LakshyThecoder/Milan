/**
 * POST /api/email/sequence  — generate full email nurture sequence
 * POST /api/email/single    — generate a single email
 * POST /api/email/subject   — generate subject line variants
 */
import { Router } from 'express';
import { gemini } from '../lib/gemini.js';

const router = Router();

router.post('/sequence', async (req, res) => {
  const { type, product, audience, goal, length = 5, brandVoice } = req.body;
  try {
    const raw = await gemini(
      `Create a ${length}-email ${type || 'welcome'} sequence for:
      Product: ${product}
      Audience: ${audience}
      Goal: ${goal || 'nurture leads to conversion'}
      Brand voice: ${brandVoice || 'professional, friendly'}
      
      Return JSON array:
      [
        {
          "step": number,
          "sendDelay": string,
          "subject": string,
          "previewText": string,
          "body": string,
          "cta": string,
          "goal": string
        }
      ]`,
      'pro', { maxTokens: 4000, temperature: 0.6 }
    );
    const match = raw.match(/\[[\s\S]*\]/);
    res.json({ sequence: JSON.parse(match?.[0] || '[]') });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/single', async (req, res) => {
  const { type, subject, audience, goal, product, tone } = req.body;
  try {
    const email = await gemini(
      `Write a high-converting ${type || 'marketing'} email:
      Subject context: ${subject || goal}
      Audience: ${audience}
      Product: ${product}
      Goal: ${goal}
      Tone: ${tone || 'professional, conversational'}
      
      Return JSON:
      {
        "subject": string,
        "previewText": string,
        "body": string,
        "ctaText": string,
        "ps": string
      }`,
      'flash', { temperature: 0.7, maxTokens: 1024 }
    );
    const match = email.match(/\{[\s\S]*\}/);
    res.json(JSON.parse(match?.[0] || '{}'));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/subject', async (req, res) => {
  const { topic, audience, tone, count = 10 } = req.body;
  try {
    const raw = await gemini(
      `Generate ${count} high open-rate email subject lines for: ${topic}
      Audience: ${audience}
      Tone: ${tone || 'professional'}
      
      Mix of: curiosity, benefit, urgency, personalization, question.
      Return JSON array: [{ "subject": string, "type": string, "estimatedOpenRate": string }]`,
      'flash', { temperature: 0.95 }
    );
    const match = raw.match(/\[[\s\S]*\]/);
    res.json({ subjects: JSON.parse(match?.[0] || '[]') });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
