/**
 * POST /api/content/generate   — generate a piece of content
 * POST /api/content/ideas       — generate content ideas
 * POST /api/content/repurpose   — repurpose content for different channels
 */
import { Router } from 'express';
import { gemini, geminiStream } from '../lib/gemini.js';

const router = Router();

/* Generate content */
router.post('/generate', async (req, res) => {
  const { type, topic, tone, audience, keywords, brandVoice, stream } = req.body;
  if (!type || !topic) return res.status(400).json({ error: 'type and topic required' });

  const prompt = `You are an expert content writer and CMO. 

Write a ${type} about: "${topic}"
Tone: ${tone || 'professional, authoritative'}
Target audience: ${audience || 'business professionals'}
Keywords to include: ${keywords?.join(', ') || 'none specified'}
Brand voice: ${brandVoice || 'helpful, expert, modern'}

${type === 'blog_post' ? 'Include: compelling headline, intro hook, 3-5 sections with subheadings, CTA.' : ''}
${type === 'linkedin_post' ? 'Max 1300 chars. Hook first line. Use line breaks. End with question or CTA.' : ''}
${type === 'twitter_thread' ? 'Write 5-7 tweets. Start with hook. Number each tweet. End with CTA.' : ''}
${type === 'ad_copy' ? 'Write 3 variations: headline, description, CTA. Vary angles.' : ''}
${type === 'email' ? 'Subject line, preview text, body with personalization tokens, CTA button text.' : ''}`;

  if (stream) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    try {
      await geminiStream(prompt, (chunk) => {
        res.write(`data: ${JSON.stringify({ chunk })}\n\n`);
      }, 'flash');
      res.write('data: [DONE]\n\n');
      res.end();
    } catch (err) {
      res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
      res.end();
    }
    return;
  }

  try {
    const content = await gemini(prompt, 'flash', { maxTokens: 2048 });
    res.json({ content, type, topic, generatedAt: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* Generate ideas */
router.post('/ideas', async (req, res) => {
  const { industry, audience, goal, count = 10 } = req.body;
  try {
    const raw = await gemini(
      `Generate ${count} high-impact content ideas for:
      Industry: ${industry}
      Audience: ${audience}
      Goal: ${goal || 'brand awareness and lead generation'}
      
      Return JSON array: [{"title": string, "type": string, "angle": string, "estimatedImpact": "high|medium|low"}]`,
      'flash', { temperature: 0.9, maxTokens: 1024 }
    );
    const match = raw.match(/\[[\s\S]*\]/);
    const ideas = JSON.parse(match?.[0] || '[]');
    res.json({ ideas });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* Repurpose content */
router.post('/repurpose', async (req, res) => {
  const { originalContent, originalType, targetChannels } = req.body;
  if (!originalContent) return res.status(400).json({ error: 'originalContent required' });

  try {
    const variations = await gemini(
      `Repurpose the following ${originalType || 'content'} for these channels: ${targetChannels?.join(', ') || 'LinkedIn, Twitter, Email'}.
      
      Original content:
      ${originalContent}
      
      Return JSON: { "linkedin": string, "twitter": string, "email": string }`,
      'flash', { maxTokens: 2048 }
    );
    const match = variations.match(/\{[\s\S]*\}/);
    res.json({ variations: JSON.parse(match?.[0] || '{}') });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
