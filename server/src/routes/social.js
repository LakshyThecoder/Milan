/**
 * POST /api/social/calendar  — generate a 30-day social content calendar
 * POST /api/social/post       — generate a single platform-optimized post
 */
import { Router } from 'express';
import { gemini } from '../lib/gemini.js';

const router = Router();

router.post('/calendar', async (req, res) => {
  const { business, audience, brandVoice, platforms = ['linkedin', 'twitter', 'instagram'], month } = req.body;
  try {
    const raw = await gemini(
      `Create a 30-day social media content calendar for:
      Business: ${business}
      Audience: ${audience}
      Brand voice: ${brandVoice || 'professional, helpful, modern'}
      Platforms: ${platforms.join(', ')}
      Month: ${month || new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}
      
      Return JSON array of 30 posts:
      [
        {
          "day": number,
          "platform": string,
          "type": "educational|promotional|engagement|story|case_study|tip",
          "topic": string,
          "caption": string,
          "hashtags": string[],
          "time": string,
          "mediaType": "image|video|carousel|text"
        }
      ]`,
      'pro', { maxTokens: 4000, temperature: 0.8 }
    );
    const match = raw.match(/\[[\s\S]*\]/);
    res.json({ calendar: JSON.parse(match?.[0] || '[]') });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/post', async (req, res) => {
  const { platform, topic, tone, audience, includeHashtags = true, includeEmoji = true } = req.body;
  try {
    const post = await gemini(
      `Write an optimized ${platform} post about: ${topic}
      Tone: ${tone || 'professional'}
      Audience: ${audience || 'business professionals'}
      ${includeHashtags ? 'Include 3-5 relevant hashtags.' : 'No hashtags.'}
      ${includeEmoji ? 'Use 1-2 relevant emojis.' : 'No emojis.'}
      
      Platform guidelines:
      ${platform === 'linkedin' ? 'Max 1300 chars. Hook on first line. Use line breaks.' : ''}
      ${platform === 'twitter' ? 'Max 280 chars. Punchy. Optional thread indicator.' : ''}
      ${platform === 'instagram' ? 'Engaging caption. Heavy hashtags (15-20). Story format.' : ''}
      
      Return JSON: { "post": string, "hashtags": string[], "bestTime": string }`,
      'flash', { temperature: 0.9 }
    );
    const match = post.match(/\{[\s\S]*\}/);
    res.json(JSON.parse(match?.[0] || '{"post": post}'));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
