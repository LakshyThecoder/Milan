import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Mic, MicOff, ArrowRight, ArrowLeft, Check, Globe,
  Building2, Target, Users, Zap, BrainCircuit, Loader2,
  ShoppingCart, BarChart2, Mail, MessageCircle, Database, Link2
} from 'lucide-react';
import api from '../lib/api.js';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const steps = [
  { id: 'business',    title: 'Tell us about your business',     sub: 'Speak or type — your AI C-Suite is listening' },
  { id: 'website',     title: 'Your website & competitors',      sub: 'We will scrape and analyze these for you' },
  { id: 'goals',       title: 'Business goals',                 sub: 'What does success look like for you?' },
  { id: 'audience',    title: 'Your target audience',            sub: 'Who are you trying to reach?' },
  { id: 'addons',      title: 'Connect your data sources',       sub: 'Import real data so your executives hit the ground running (all optional)' },
  { id: 'launching',   title: 'Launching your AI C-Suite...',    sub: 'Creating CEO · CFO · CSO · CMO · CTO' },
];

const addonSources = [
  { id: 'hubspot',    label: 'HubSpot',       icon: Database,      color: '#ff7a59', desc: 'CRM contacts, deals & pipeline' },
  { id: 'shopify',    label: 'Shopify',       icon: ShoppingCart,  color: '#96bf48', desc: 'Products, orders & revenue' },
  { id: 'ga',         label: 'Google Analytics', icon: BarChart2,  color: '#e8710a', desc: 'Website traffic & conversions' },
  { id: 'mailchimp',  label: 'Mailchimp',     icon: Mail,          color: '#ffe01b', desc: 'Email lists & campaign data' },
  { id: 'slack',      label: 'Slack',         icon: MessageCircle, color: '#4a154b', desc: 'Team & customer conversations' },
  { id: 'custom',     label: 'Custom CSV',    icon: Link2,         color: '#6366f1', desc: 'Upload any business data' },
];

const goalOptions = [
  'Increase brand awareness',
  'Generate more leads',
  'Drive website traffic',
  'Improve social media presence',
  'Launch a new product',
  'Enter new markets',
  'Increase customer retention',
  'Build email subscriber list',
];

const audienceOptions = [
  'B2B — Small Businesses',
  'B2B — Mid-Market',
  'B2B — Enterprise',
  'B2C — Consumers 18–35',
  'B2C — Consumers 35–60',
  'B2C — Professionals',
  'E-commerce Buyers',
  'Local/Regional Customers',
];

const pv = {
  initial: { opacity: 0, x: 40 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.35 } },
  exit:    { opacity: 0, x: -40, transition: { duration: 0.25 } },
};

export default function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep]               = useState(0);
  const [recording, setRecording]     = useState(false);
  const [transcript, setTranscript]   = useState('');
  const [form, setForm]               = useState({
    businessDesc: '',
    website:      '',
    competitors:  ['', '', ''],
    goals:        [],
    audience:     [],
  });
  const [addons, setAddons]           = useState({});
  const [launching, setLaunching]     = useState(false);
  const [launchPhase, setLaunchPhase] = useState(0);
  const [launchError, setLaunchError] = useState(null);
  const [partialText, setPartialText] = useState('');
  const mediaRef   = useRef(null);
  const wsRef      = useRef(null);
  const contextRef = useRef(null);
  const srRef      = useRef(null); /* Web Speech Recognition fallback */

  const launchSteps = [
    { label: 'Analyzing your business description...', icon: BrainCircuit },
    { label: 'Scraping your website...',               icon: Globe },
    { label: 'Crawling competitor sites...',           icon: Target },
    { label: 'Building brand intelligence report...',  icon: Zap },
    { label: 'Generating 30-day content calendar...', icon: Zap },
    { label: 'Creating SEO keyword strategy...',       icon: Zap },
    { label: 'Preparing your C-Suite dashboard...',        icon: BrainCircuit },
  ];

  function toggleGoal(g) {
    setForm(f => ({
      ...f,
      goals: f.goals.includes(g) ? f.goals.filter(x => x !== g) : [...f.goals, g]
    }));
  }

  function toggleAudience(a) {
    setForm(f => ({
      ...f,
      audience: f.audience.includes(a) ? f.audience.filter(x => x !== a) : [...f.audience, a]
    }));
  }

  function updateComp(i, val) {
    setForm(f => {
      const comps = [...f.competitors];
      comps[i] = val;
      return { ...f, competitors: comps };
    });
  }

  async function toggleMic() {
    if (recording) {
      /* Stop recording */
      if (contextRef.current) { contextRef.current.close(); contextRef.current = null; }
      if (srRef.current)      { srRef.current.stop(); srRef.current = null; }
      if (wsRef.current)      { wsRef.current.close(); wsRef.current = null; }
      if (mediaRef.current?.getTracks) {
        mediaRef.current.getTracks().forEach(t => t.stop());
      } else if (mediaRef.current?.stop) {
        mediaRef.current.stop();
      }
      mediaRef.current = null;
      setRecording(false);
      setForm(f => ({ ...f, businessDesc: (f.businessDesc + ' ' + partialText).trim() }));
      setPartialText('');
      return;
    }
    try {
      /* Get Speechmatics JWT from backend, fall back to browser-only if backend unavailable */
      let jwt = null;
      try { const data = await api.voice.token(); jwt = data.jwt; } catch {}

      const stream = await navigator.mediaDevices.getUserMedia({ audio: { sampleRate: 16000, channelCount: 1 } });
      mediaRef.current = stream;

      if (jwt) {
        /* ── Real Speechmatics RT WebSocket ── */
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
            const text = msg.results?.map(r => r.alternatives?.[0]?.content).join(' ') ?? '';
            setPartialText(text);
          }
          if (msg.message === 'AddTranscript') {
            const text = msg.results?.map(r => r.alternatives?.[0]?.content).join(' ') ?? '';
            setTranscript(t => (t + ' ' + text).trim());
            setForm(f => ({ ...f, businessDesc: (f.businessDesc + ' ' + text).trim() }));
            setPartialText('');
          }
        };

        /* Stream PCM float32 via AudioWorklet / ScriptProcessor */
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx({ sampleRate: 16000 });
        contextRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const processor = ctx.createScriptProcessor(4096, 1, 1);
        processor.onaudioprocess = (e) => {
          if (smWs.readyState !== WebSocket.OPEN) return;
          const f32 = e.inputBuffer.getChannelData(0);
          smWs.send(f32.buffer);
        };
        source.connect(processor);
        processor.connect(ctx.destination);
      } else {
        /* ── Fallback: Web Speech API (built into Chrome/Edge — live transcript, zero keys needed) ── */
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
          const sr = new SpeechRecognition();
          sr.continuous   = true;
          sr.interimResults = true;
          sr.lang         = 'en-US';
          srRef.current   = sr;
          sr.onresult = (event) => {
            let interim = '';
            let finalText = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
              const t = event.results[i][0].transcript;
              if (event.results[i].isFinal) finalText += t + ' ';
              else interim += t;
            }
            if (interim)   setPartialText(interim);
            if (finalText) {
              setTranscript(prev => (prev + ' ' + finalText).trim());
              setForm(f => ({ ...f, businessDesc: (f.businessDesc + ' ' + finalText).trim() }));
              setPartialText('');
            }
          };
          sr.onerror = () => { /* ignore aborted errors on stop */ };
          sr.start();
          /* still capture mic stream so stop() can close tracks */
          mediaRef.current = { stream, stop: () => { sr.stop(); stream.getTracks().forEach(t => t.stop()); } };
        } else {
          /* Last resort: capture + note */
          const rec = new MediaRecorder(stream);
          rec.start();
          mediaRef.current = { stream, stop: () => { rec.stop(); stream.getTracks().forEach(t => t.stop()); } };
          setPartialText('Mic active — browser does not support live transcription, please type.');
        }
      }

      setRecording(true);
    } catch (err) {
      alert('Microphone access denied. Please type your description instead.');
    }
  }

  async function handleLaunch() {
    setStep(5);
    setLaunching(true);
    setLaunchError(null);

    const isDemo = localStorage.getItem('demo-mode') === 'true';

    /* In demo mode: create demo agents in localStorage and go */
    if (isDemo) {
      /* Store the form data */
      const stored = (() => { try { return JSON.parse(localStorage.getItem('cmo-strategy') || '{}'); } catch { return {}; } })();
      localStorage.setItem('cmo-strategy', JSON.stringify({
        ...stored,
        businessName: form.businessDesc.split(' ').slice(0, 3).join(' ') || stored.businessName || 'NovaSpark AI',
        industry:     form.audience[0] || stored.industry || 'B2B SaaS',
        goals:        form.goals,
        audience:     form.audience,
        websiteUrl:   form.website || stored.websiteUrl || 'https://novaspark.ai',
      }));
      
      /* Create demo agents in localStorage so AgentSelect can show them */
      const demoAgents = [
        { id: 'demo-ceo', type: 'ceo', name: 'CEO', email: 'ceo@apexos.ai', status: 'active', businessDescription: form.businessDesc },
        { id: 'demo-cfo', type: 'cfo', name: 'CFO', email: 'cfo@apexos.ai', status: 'active', businessDescription: form.businessDesc },
        { id: 'demo-cso', type: 'cso', name: 'CSO', email: 'cso@apexos.ai', status: 'active', businessDescription: form.businessDesc },
        { id: 'demo-cmo', type: 'cmo', name: 'CMO', email: 'cmo@apexos.ai', status: 'active', businessDescription: form.businessDesc },
        { id: 'demo-cto', type: 'cto', name: 'CTO', email: 'cto@apexos.ai', status: 'active', businessDescription: form.businessDesc },
      ];
      localStorage.setItem('demo-agents', JSON.stringify(demoAgents));
      
      for (let i = 0; i < launchSteps.length; i++) {
        setLaunchPhase(i);
        await new Promise(r => setTimeout(r, 700));
      }
      setTimeout(() => navigate('/select-agents'), 600);
      return;
    }

    /* Get auth token */
    const token = localStorage.getItem('token');
    if (!token) {
      setLaunchError('Please login first');
      setLaunching(false);
      navigate('/login');
      return;
    }

    /* Save BusinessProfile first */
    try {
      await fetch(`${API}/api/business`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          description:    form.businessDesc,
          websiteUrl:     form.website,
          goals:          form.goals,
          audience:       form.audience,
          competitorUrls: form.competitors.filter(c => c.trim()),
          addonData:      Object.keys(addons).length ? addons : null,
        })
      });
    } catch { /* non-fatal */ }

    /* Create agents via API */
    try {
      const response = await fetch(`${API}/api/agents/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          selectedAgents: ['ceo', 'cfo', 'cso', 'cmo', 'cto'],
          businessDescription: form.businessDesc,
          websiteUrl: form.website,
          competitorUrls: form.competitors.filter(c => c.trim()),
          goals: form.goals,
          audience: form.audience,
        })
      });

      if (!response.ok) {
        throw new Error('Failed to create agents');
      }

      const data = await response.json();

      /* Kick off background audit (fire-and-forget) */
      fetch(`${API}/api/audit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({
          description:    form.businessDesc,
          websiteUrl:     form.website,
          businessName:   data.businessName || '',
          competitorUrls: form.competitors.filter(c => c.trim()),
          goals:          form.goals,
          audience:       form.audience,
          addonData:      Object.keys(addons).length ? addons : null,
        })
      }).catch(() => {});

      /* Animate through launch steps */
      for (let i = 0; i < launchSteps.length; i++) {
        setLaunchPhase(i);
        await new Promise(r => setTimeout(r, 800));
      }

      /* Navigate to Netflix-style agent selection */
      setTimeout(() => navigate('/select-agents'), 800);
    } catch (error) {
      console.error('Error creating agents:', error);
      setLaunchError(error.message);
      setLaunching(false);
    }
  }

  const canNext = [
    form.businessDesc.trim().length > 10,
    form.website.trim().length > 3,
    form.goals.length > 0,
    form.audience.length > 0,
    true, // addons step — always skippable
  ];

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '40px 24px', background: 'var(--bg-color)'
    }}>
      {/* Progress bar */}
      <div style={{ width: '100%', maxWidth: 680, marginBottom: 40 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
          {steps.slice(0, 5).map((s, i) => (
            <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%', display: 'grid', placeItems: 'center',
                background: i < step ? 'var(--accent-blue)' : i === step ? 'rgba(59,130,246,0.2)' : 'var(--surface-2)',
                border: i === step ? '2px solid var(--accent-blue)' : '2px solid transparent',
                color: i < step ? '#fff' : i === step ? 'var(--accent-blue)' : 'var(--text-muted)',
                fontSize: '0.75rem', fontWeight: 700, flexShrink: 0,
                transition: 'all 0.3s'
              }}>
                {i < step ? <Check size={13} /> : i + 1}
              </div>
              {i < 3 && (
                <div style={{
                  flex: 1, height: 2, background: i < step ? 'var(--accent-blue)' : 'var(--surface-3)',
                  minWidth: 60, transition: 'background 0.3s'
                }} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step card */}
      <div style={{ width: '100%', maxWidth: 680 }}>
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div key="step0" {...pv}>
              <StepHeader step={steps[0]} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <textarea
                  className="input-field"
                  style={{ minHeight: 140, fontSize: '1rem' }}
                  placeholder="e.g. We're a B2B SaaS company that helps HR teams automate employee onboarding. We've been operating for 2 years, have 50 customers, and want to grow to 500 in the next 12 months..."
                  value={form.businessDesc}
                  onChange={e => setForm(f => ({ ...f, businessDesc: e.target.value }))}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <button
                    className={`mic-btn${recording ? ' recording' : ''}`}
                    onClick={toggleMic}
                    title={recording ? 'Stop recording' : 'Start voice input'}
                  >
                    {recording ? <MicOff size={22} color="#fff" /> : <Mic size={22} color="#fff" />}
                  </button>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {recording
                      ? <>{partialText ? <span style={{ color: 'var(--text-primary)' }}>{partialText}</span> : 'Listening… speak naturally.'} <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>Click to stop.</span></>
                      : 'Or click the mic to describe your business by voice (Speechmatics)'}
                  </span>
                </div>
                {transcript && (
                  <div style={{
                    padding: '12px 16px', background: 'var(--surface-2)',
                    border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)',
                    fontSize: '0.85rem', color: 'var(--text-secondary)'
                  }}>
                    <strong style={{ color: 'var(--accent-blue)' }}>Transcript: </strong>{transcript}
                  </div>
                )}
              </div>
              <StepNav step={step} setStep={setStep} canNext={canNext[0]} total={4} />
            </motion.div>
          )}

          {step === 1 && (
            <motion.div key="step1" {...pv}>
              <StepHeader step={steps[1]} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>
                    Your Website URL
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--surface-2)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '11px 16px' }}>
                    <Globe size={16} color="var(--text-muted)" />
                    <input
                      style={{ background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-primary)', fontSize: '0.9rem', width: '100%' }}
                      placeholder="https://yourcompany.com"
                      value={form.website}
                      onChange={e => setForm(f => ({ ...f, website: e.target.value }))}
                    />
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>
                    Top Competitors (optional — we can find them automatically)
                  </label>
                  {form.competitors.map((c, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--surface-2)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '11px 16px', marginBottom: 8 }}>
                      <Target size={15} color="var(--text-muted)" />
                      <input
                        style={{ background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-primary)', fontSize: '0.9rem', width: '100%' }}
                        placeholder={`Competitor ${i + 1} URL (optional)`}
                        value={c}
                        onChange={e => updateComp(i, e.target.value)}
                      />
                    </div>
                  ))}
                </div>
              </div>
              <StepNav step={step} setStep={setStep} canNext={canNext[1]} total={4} />
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" {...pv}>
              <StepHeader step={steps[2]} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
                {goalOptions.map(g => (
                  <button
                    key={g}
                    onClick={() => toggleGoal(g)}
                    style={{
                      padding: '12px 16px', borderRadius: 'var(--radius-md)', textAlign: 'left',
                      background: form.goals.includes(g) ? 'rgba(59,130,246,0.15)' : 'var(--surface-2)',
                      border: `1px solid ${form.goals.includes(g) ? 'rgba(59,130,246,0.4)' : 'var(--border-color)'}`,
                      color: form.goals.includes(g) ? 'var(--accent-blue)' : 'var(--text-secondary)',
                      fontSize: '0.85rem', fontWeight: 600, transition: 'all 0.15s',
                      cursor: 'pointer'
                    }}
                  >
                    {form.goals.includes(g) && <Check size={12} style={{ display: 'inline', marginRight: 6 }} />}
                    {g}
                  </button>
                ))}
              </div>
              <StepNav step={step} setStep={setStep} canNext={canNext[2]} total={4} />
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step3" {...pv}>
              <StepHeader step={steps[3]} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
                {audienceOptions.map(a => (
                  <button
                    key={a}
                    onClick={() => toggleAudience(a)}
                    style={{
                      padding: '12px 16px', borderRadius: 'var(--radius-md)', textAlign: 'left',
                      background: form.audience.includes(a) ? 'rgba(139,92,246,0.15)' : 'var(--surface-2)',
                      border: `1px solid ${form.audience.includes(a) ? 'rgba(139,92,246,0.4)' : 'var(--border-color)'}`,
                      color: form.audience.includes(a) ? '#c4b5fd' : 'var(--text-secondary)',
                      fontSize: '0.85rem', fontWeight: 600, transition: 'all 0.15s',
                      cursor: 'pointer'
                    }}
                  >
                    {form.audience.includes(a) && <Check size={12} style={{ display: 'inline', marginRight: 6 }} />}
                    {a}
                  </button>
                ))}
              </div>
              <StepNav step={step} setStep={setStep} canNext={canNext[3]} total={5} />
            </motion.div>
          )}

          {step === 4 && (
            <motion.div key="step4" {...pv}>
              <StepHeader step={steps[4]} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14 }}>
                {addonSources.map(src => {
                  const Icon = src.icon;
                  const connected = !!addons[src.id];
                  return (
                    <button
                      key={src.id}
                      onClick={() => setAddons(a => {
                        if (connected) { const n = { ...a }; delete n[src.id]; return n; }
                        return { ...a, [src.id]: { connected: true, connectedAt: new Date().toISOString() } };
                      })}
                      style={{
                        padding: '18px 16px', borderRadius: 'var(--radius-md)', textAlign: 'left',
                        background: connected ? `${src.color}18` : 'var(--surface-2)',
                        border: `1.5px solid ${connected ? src.color + '66' : 'var(--border-color)'}`,
                        cursor: 'pointer', transition: 'all 0.2s',
                        display: 'flex', flexDirection: 'column', gap: 8,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ width: 36, height: 36, borderRadius: 8, background: `${src.color}22`, display: 'grid', placeItems: 'center' }}>
                          <Icon size={18} color={src.color} />
                        </div>
                        {connected && <Check size={14} color="var(--accent-emerald)" />}
                      </div>
                      <div>
                        <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 3 }}>{src.label}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{src.desc}</div>
                      </div>
                      <div style={{ fontSize: '0.72rem', fontWeight: 600, color: connected ? 'var(--accent-emerald)' : 'var(--text-muted)' }}>
                        {connected ? '✓ Connected' : 'Click to connect'}
                      </div>
                    </button>
                  );
                })}
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 14, textAlign: 'center' }}>
                All integrations are optional — your AI C-Suite will still work without them.
              </p>
              <div style={{ marginTop: 24 }}>
                <button
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%', justifyContent: 'center', gap: 10 }}
                  onClick={handleLaunch}
                >
                  <Zap size={18} /> Launch My AI C-Suite <ArrowRight size={16} />
                </button>
              </div>
              <div style={{ textAlign: 'center', marginTop: 12 }}>
                <button
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.8rem', cursor: 'pointer' }}
                  onClick={handleLaunch}
                >
                  Skip for now
                </button>
              </div>
            </motion.div>
          )}

          {step === 5 && (
            <motion.div key="step5" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
              <div style={{ textAlign: 'center', marginBottom: 40 }}>
                <div style={{
                  width: 72, height: 72, borderRadius: '50%',
                  background: 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(139,92,246,0.2))',
                  border: '2px solid rgba(59,130,246,0.3)',
                  display: 'grid', placeItems: 'center', margin: '0 auto 24px'
                }}>
                  <BrainCircuit size={32} color="var(--accent-blue)" />
                </div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', letterSpacing: '-0.03em', color: 'var(--text-primary)', marginBottom: 8 }}>
                  Creating Your AI C-Suite
                </h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                  CEO · CFO · CSO · CMO · CTO — Powered by Vultr Serverless Inference
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {launchSteps.map((ls, i) => {
                  const Icon = ls.icon;
                  const done = i < launchPhase;
                  const active = i === launchPhase;
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: done || active ? 1 : 0.35, x: 0, transition: { delay: i * 0.1 } }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 14,
                        padding: '14px 18px', borderRadius: 'var(--radius-md)',
                        background: active ? 'rgba(59,130,246,0.1)' : done ? 'rgba(16,185,129,0.06)' : 'var(--surface-2)',
                        border: `1px solid ${active ? 'rgba(59,130,246,0.3)' : done ? 'rgba(16,185,129,0.2)' : 'var(--border-color)'}`,
                      }}
                    >
                      <div style={{
                        width: 32, height: 32, borderRadius: '50%',
                        background: done ? 'rgba(16,185,129,0.15)' : active ? 'rgba(59,130,246,0.15)' : 'var(--surface-3)',
                        display: 'grid', placeItems: 'center', flexShrink: 0
                      }}>
                        {done
                          ? <Check size={14} color="var(--accent-emerald)" />
                          : active
                            ? <Loader2 size={14} color="var(--accent-blue)" style={{ animation: 'spin 1s linear infinite' }} />
                            : <Icon size={14} color="var(--text-muted)" />
                        }
                      </div>
                      <span style={{
                        fontSize: '0.88rem', fontWeight: 600,
                        color: done ? 'var(--accent-emerald)' : active ? 'var(--text-primary)' : 'var(--text-muted)'
                      }}>
                        {ls.label}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function StepHeader({ step }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.5rem, 3vw, 2.2rem)', letterSpacing: '-0.03em', color: 'var(--text-primary)', marginBottom: 8 }}>
        {step.title}
      </h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{step.sub}</p>
    </div>
  );
}

function StepNav({ step, setStep, canNext, total }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 32, gap: 12 }}>
      {step > 0 ? (
        <button className="btn btn-secondary" onClick={() => setStep(s => s - 1)} style={{ gap: 8 }}>
          <ArrowLeft size={15} /> Back
        </button>
      ) : <div />}
      {step < total - 1 && (
        <button
          className="btn btn-primary"
          disabled={!canNext}
          onClick={() => setStep(s => s + 1)}
          style={{ gap: 8, opacity: canNext ? 1 : 0.4 }}
        >
          Continue <ArrowRight size={15} />
        </button>
      )}
    </div>
  );
}
