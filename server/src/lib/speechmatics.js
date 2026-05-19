/**
 * Speechmatics Real-Time STT WebSocket bridge.
 * This module creates a Speechmatics RT session and relays audio chunks
 * from the browser WS to Speechmatics, returning transcripts back.
 */
import WebSocket from 'ws';
import fetch     from 'node-fetch';

const SM_RT_URL = 'wss://eu2.rt.speechmatics.com/v2';

/**
 * Get a short-lived JWT for Speechmatics RT.
 */
export async function getSpeechmaticsJWT(ttl = 60) {
  const res = await fetch('https://mp.speechmatics.com/v1/api_keys?type=rt', {
    method: 'POST',
    headers: {
      'Content-Type':  'application/json',
      'Authorization': `Bearer ${process.env.SPEECHMATICS_API_KEY}`,
    },
    body: JSON.stringify({ ttl }),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Speechmatics JWT error ${res.status}: ${txt}`);
  }

  const data = await res.json();
  return data.key_value;
}

/**
 * Open a Speechmatics RT session.
 * Relays audio chunks from browserWs → Speechmatics,
 * and transcripts from Speechmatics → browserWs.
 *
 * @param {WebSocket} browserWs   - The browser's WS connection
 * @param {'en'|string} language
 */
export async function openSpeechmaticsSession(browserWs, language = 'en') {
  const jwt = await getSpeechmaticsJWT(120);
  const smWs = new WebSocket(`${SM_RT_URL}?jwt=${jwt}`);

  /* Start recognition once SM connects */
  smWs.on('open', () => {
    smWs.send(JSON.stringify({
      message:  'StartRecognition',
      audio_format: { type: 'raw', encoding: 'pcm_f32le', sample_rate: 16000 },
      transcription_config: {
        language,
        operating_point: 'enhanced',
        enable_partials: true,
        max_delay: 2,
      },
    }));
  });

  /* Forward Speechmatics events to browser */
  smWs.on('message', (data) => {
    try {
      const msg = JSON.parse(data.toString());
      if (msg.message === 'AddTranscript' || msg.message === 'AddPartialTranscript') {
        const text = msg.results?.map(r => r.alternatives?.[0]?.content).join(' ') ?? '';
        if (text && browserWs.readyState === WebSocket.OPEN) {
          browserWs.send(JSON.stringify({
            type:    msg.message === 'AddTranscript' ? 'final' : 'partial',
            text,
          }));
        }
      }
      if (msg.message === 'RecognitionStarted') {
        browserWs.send(JSON.stringify({ type: 'ready' }));
      }
      if (msg.message === 'EndOfTranscript') {
        browserWs.send(JSON.stringify({ type: 'done' }));
      }
    } catch {}
  });

  smWs.on('error', (err) => {
    console.error('[Speechmatics WS]', err.message);
    browserWs.send(JSON.stringify({ type: 'error', message: err.message }));
  });

  smWs.on('close', () => {
    if (browserWs.readyState === WebSocket.OPEN) {
      browserWs.send(JSON.stringify({ type: 'closed' }));
    }
  });

  /* When browser sends audio, relay to Speechmatics */
  browserWs.on('message', (chunk) => {
    if (smWs.readyState === WebSocket.OPEN) {
      smWs.send(JSON.stringify({ message: 'AddAudio', seq_no: Date.now() }));
      smWs.send(chunk); /* binary audio */
    }
  });

  /* Clean up when browser disconnects */
  browserWs.on('close', () => {
    if (smWs.readyState === WebSocket.OPEN) {
      smWs.send(JSON.stringify({ message: 'EndOfStream', last_seq_no: Date.now() }));
      smWs.close();
    }
  });

  return smWs;
}
