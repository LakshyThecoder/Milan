import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Zap, Volume2, CheckCircle2, Send, Loader2, AlertCircle } from 'lucide-react';
import { voice as voiceApi } from '../lib/api.js';

const pv = { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0, transition: { duration: 0.4 } }, exit: { opacity: 0 } };

const commands = [
  { text: 'Generate a LinkedIn post about our new AI features',    result: 'Content Factory — 3 variants generated', time: '2h ago' },
  { text: 'Analyze our top 3 competitors and find content gaps',   result: 'Brand Intelligence — Report ready',       time: '4h ago' },
  { text: 'Create a 30-day social calendar for June',              result: 'Social Calendar — Calendar generated',    time: 'Yesterday' },
  { text: 'Run a full SEO audit of our website',                   result: 'SEO Command — 6 issues found',            time: '2d ago' },
];

const WAVEFORM_BARS = 40;

export default function Voice() {
  const [recording, setRecording]   = useState(false);
  const [transcript, setTranscript] = useState('');
  const [partial, setPartial]       = useState('');
  const [processing, setProcessing] = useState(false);
  const [result, setResult]         = useState(null);
  const [cmdHistory, setCmdHistory] = useState(commands);
  const [error, setError]           = useState(null);
  const [bars, setBars]             = useState(Array(WAVEFORM_BARS).fill(4));
  const mediaRef   = useRef(null);
  const wsRef      = useRef(null);
  const audioCtxRef = useRef(null);
  const animRef    = useRef(null);

  function animateBars() {
    setBars(prev => prev.map(() => recording ? Math.random() * 52 + 4 : 4));
    animRef.current = requestAnimationFrame(animateBars);
  }

  useEffect(() => {
    if (recording) {
      animRef.current = requestAnimationFrame(animateBars);
    } else {
      cancelAnimationFrame(animRef.current);
      setBars(Array(WAVEFORM_BARS).fill(4));
    }
    return () => cancelAnimationFrame(animRef.current);
  }, [recording]);

  async function toggleMic() {
    if (recording) {
      /* Stop */
      if (audioCtxRef.current) { audioCtxRef.current.close(); audioCtxRef.current = null; }
      if (mediaRef.current)    { mediaRef.current.getTracks().forEach(t => t.stop()); mediaRef.current = null; }
      if (wsRef.current)       { wsRef.current.close(); wsRef.current = null; }
      setRecording(false);
      /* Merge partial */
      setTranscript(t => (t + ' ' + partial).trim());
      setPartial('');
      return;
    }

    setError(null);
    setTranscript('');
    setResult(null);
    setPartial('');

    try {
      let jwt = null;
      try { const d = await voiceApi.token(); jwt = d.jwt; } catch {}

      const stream = await navigator.mediaDevices.getUserMedia({ audio: { sampleRate: 16000, channelCount: 1 } });
      mediaRef.current = stream;

      if (jwt) {
        const smWs = new WebSocket(`wss://eu2.rt.speechmatics.com/v2?jwt=${jwt}`);
        wsRef.current = smWs;
        smWs.onopen = () => {
          smWs.send(JSON.stringify({
            message: 'StartRecognition',
            audio_format: { type: 'raw', encoding: 'pcm_f32le', sample_rate: 16000 },
            transcription_config: { language: 'en', operating_point: 'enhanced', enable_partials: true },
          }));
        };
        smWs.onmessage = (e) => {
          const msg = JSON.parse(e.data);
          if (msg.message === 'AddPartialTranscript') {
            setPartial(msg.results?.map(r => r.alternatives?.[0]?.content).join(' ') ?? '');
          }
          if (msg.message === 'AddTranscript') {
            const text = msg.results?.map(r => r.alternatives?.[0]?.content).join(' ') ?? '';
            setTranscript(t => (t + ' ' + text).trim());
            setPartial('');
          }
        };
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx({ sampleRate: 16000 });
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const proc   = ctx.createScriptProcessor(4096, 1, 1);
        proc.onaudioprocess = (e) => {
          if (smWs.readyState !== WebSocket.OPEN) return;
          smWs.send(e.inputBuffer.getChannelData(0).buffer);
        };
        source.connect(proc);
        proc.connect(ctx.destination);
      } else {
        /* Fallback — no JWT */
        const rec = new MediaRecorder(stream);
        rec.start();
        mediaRef.current = { stream, getTracks: () => stream.getTracks(), stop: () => { rec.stop(); stream.getTracks().forEach(t => t.stop()); } };
        setPartial('(Live transcript requires Speechmatics API key in backend .env)');
      }

      setRecording(true);
    } catch (err) {
      setError('Microphone access denied — please allow microphone access.');
    }
  }

  async function handleSend() {
    const cmd = transcript.trim();
    if (!cmd) return;
    setProcessing(true);
    setResult(null);
    try {
      const res = await voiceApi.command({ transcript: cmd, context: 'CMO Dashboard' });
      setResult(res);
      setCmdHistory(h => [{ text: cmd, result: res.response || res.intent || 'Processed', time: 'Just now' }, ...h.slice(0, 9)]);
    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(false);
    }
  }

  return (
    <motion.div {...pv} className="page-shell">
      <div className="page-header">
        <div className="page-title">
          <p className="eyebrow">AI Agent · Voice Command</p>
          <h1 className="heading-display">Voice Command</h1>
          <p className="lead-copy">Speak your command. Speechmatics transcribes it in real-time. Your AI C-Suite executes it instantly.</p>
        </div>
      </div>

      {/* Main voice UI */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Mic panel */}
        <div style={{
          padding: 40, borderRadius: 'var(--radius-xl)',
          background: 'linear-gradient(135deg, rgba(59,130,246,0.08), rgba(139,92,246,0.06))',
          border: '1px solid rgba(59,130,246,0.2)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '0.72rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--accent-blue)', fontWeight: 700, marginBottom: 8 }}>
              Powered by Speechmatics
            </div>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              {recording ? 'Listening… speak your marketing command' : processing ? 'Processing with Gemini...' : 'Click the mic to start speaking'}
            </div>
          </div>

          {/* Partial transcript live preview */}
          {partial && (
            <div style={{ fontSize: '0.82rem', color: 'var(--accent-blue)', fontStyle: 'italic', textAlign: 'center', minHeight: 20, maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {partial}
            </div>
          )}

          {/* Waveform */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 3, height: 64, width: '100%', justifyContent: 'center' }}>
            {bars.map((h, i) => (
              <div key={i} style={{
                width: 4, height: h, borderRadius: 2,
                background: recording
                  ? `hsl(${210 + i * 3}, 80%, ${50 + h / 2}%)`
                  : 'var(--surface-3)',
                transition: recording ? 'height 0.05s ease' : 'height 0.3s ease',
              }} />
            ))}
          </div>

          {/* Mic button */}
          <button
            className={`mic-btn${recording ? ' recording' : ''}`}
            style={{ width: 72, height: 72 }}
            onClick={toggleMic}
          >
            {recording ? <MicOff size={28} color="#fff" /> : <Mic size={28} color="#fff" />}
          </button>

          <div style={{ display: 'flex', gap: 20, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            <span>Real-time STT</span>
            <span>·</span>
            <span>Natural language</span>
            <span>·</span>
            <span>100+ languages</span>
          </div>
        </div>

        {/* Transcript + result */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="section-card" style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2>Transcript</h2>
              {processing && (
                <span className="badge blue" style={{ gap: 6 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent-blue)', display: 'inline-block', animation: 'pulse 1s infinite' }} />
                  Processing…
                </span>
              )}
            </div>
            <div style={{ position: 'relative' }}>
              <textarea
                className="input-field"
                style={{ minHeight: 120, fontFamily: 'var(--font-mono)', fontSize: '0.88rem', paddingRight: 48 }}
                placeholder="Your voice command will appear here…"
                value={transcript}
                onChange={e => setTranscript(e.target.value)}
              />
              <button
                className="btn btn-primary btn-icon"
                style={{ position: 'absolute', right: 10, bottom: 10 }}
                onClick={handleSend}
                disabled={!transcript.trim() || processing}
              >
                <Send size={14} />
              </button>
            </div>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                style={{ padding: '12px 16px', borderRadius: 'var(--radius-md)', background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)', display: 'flex', gap: 10, alignItems: 'center', color: '#fb7185', fontSize: '0.82rem' }}
              >
                <AlertCircle size={14} style={{ flexShrink: 0 }} /> {error}
              </motion.div>
            )}
            {result && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                style={{ padding: '16px 20px', borderRadius: 'var(--radius-md)', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', display: 'flex', gap: 12, alignItems: 'flex-start' }}
              >
                <CheckCircle2 size={18} color="var(--accent-emerald)" style={{ flexShrink: 0, marginTop: 1 }} />
                <div>
                  <div style={{ fontSize: '0.88rem', color: 'var(--text-primary)', lineHeight: 1.6, fontWeight: 600 }}>{result.response}</div>
                  {result.action && (
                    <div style={{ marginTop: 8, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <span className="badge blue">{result.action}</span>
                      {result.target && <span className="badge neutral">{result.target}</span>}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Command history */}
      <div className="section-card">
        <h2 style={{ marginBottom: 16 }}>Recent Voice Commands</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {cmdHistory.map((c, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 14, padding: '14px 0', borderBottom: i < cmdHistory.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(59,130,246,0.1)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                <Volume2 size={14} color="var(--accent-blue)" />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-primary)', fontWeight: 500, marginBottom: 4 }}>"{c.text}"</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--accent-emerald)' }}>✓ {c.result}</div>
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', flexShrink: 0 }}>{c.time}</span>
            </div>
          ))}
        </div>
      </div>
      <style>{`@keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.5;transform:scale(0.8)} }`}</style>
    </motion.div>
  );
}
