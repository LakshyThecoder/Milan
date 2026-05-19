/**
 * GET  /api/voice/token    — get a Speechmatics RT JWT for the browser
 * POST /api/voice/command  — process a transcribed voice command with Gemini
 */
import { Router } from 'express';
import { getSpeechmaticsJWT, openSpeechmaticsSession } from '../lib/speechmatics.js';
import { gemini } from '../lib/gemini.js';
import { wss }   from '../index.js';
import WebSocket from 'ws';

const router = Router();

/* Issue a short-lived JWT — browser uses it to connect directly */
router.get('/token', async (_req, res) => {
  try {
    const jwt = await getSpeechmaticsJWT(120);
    res.json({ jwt, expiresIn: 120 });
  } catch (err) {
    console.error('[voice/token]', err.message);
    res.status(500).json({ error: err.message });
  }
});

/* Process a completed voice transcript as an AI CMO command */
router.post('/command', async (req, res) => {
  const { transcript, context } = req.body;
  if (!transcript) return res.status(400).json({ error: 'transcript required' });

  try {
    const result = await gemini(
      `You are an AI CMO assistant. A user has given you a voice command.
      
      Command: "${transcript}"
      Current context: ${context || 'CMO Dashboard'}
      
      Interpret the command and return JSON:
      {
        "intent": string,
        "action": "navigate|generate|analyze|report|search",
        "target": string,
        "parameters": object,
        "response": string,
        "suggestedRoute": string
      }`,
      'flash', { temperature: 0.2, maxTokens: 512 }
    );
    const match = result.match(/\{[\s\S]*\}/);
    res.json(JSON.parse(match?.[0] || '{"response": result}'));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
