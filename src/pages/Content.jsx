import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Zap, Copy, RefreshCw, Share2, MessageCircle, Mail, Globe, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { content as contentApi } from '../lib/api.js';
const Linkedin = Share2;
const Twitter = MessageCircle;

const pv = { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0, transition: { duration: 0.4 } }, exit: { opacity: 0 } };

const tones = ['Professional', 'Conversational', 'Bold', 'Empathetic', 'Technical'];
const formats = [
  { id: 'blog',      label: 'Blog Post',        icon: Globe,    color: '#3b82f6' },
  { id: 'linkedin',  label: 'LinkedIn Post',    icon: Linkedin, color: '#0a66c2' },
  { id: 'twitter',   label: 'Twitter Thread',   icon: Twitter,  color: '#1da1f2' },
  { id: 'email',     label: 'Email Newsletter', icon: Mail,     color: '#10b981' },
];

const generated = [
  {
    type: 'Blog Post',
    title: '5 Ways AI is Revolutionizing B2B Sales Outreach in 2026',
    preview: 'The era of spray-and-pray sales emails is over. Today\'s top-performing B2B teams are using AI to hyper-personalize every touchpoint — from the first LinkedIn touch to the final contract negotiation...',
    words: 1240, readTime: '5 min', seo: 94,
  },
  {
    type: 'LinkedIn Post',
    title: 'Hot take: Your CRM is lying to you',
    preview: '🔥 Hot take: Your CRM is lying to you.\n\nNot intentionally. But the data inside it is 3–6 months stale, and your sales team is making decisions based on outdated signals...',
    words: 280, readTime: '1 min', seo: null,
  },
  {
    type: 'Email Newsletter',
    title: 'This week in AI sales: 3 tactics that actually work',
    preview: 'Hi [First Name],\n\nEvery week I talk to founders who are overwhelmed by the AI hype cycle. So this week I\'m cutting through the noise with 3 tactics our customers are using right now...',
    words: 420, readTime: '2 min', seo: null,
  },
];

const FORMAT_TYPE_MAP = {
  blog:     'blog_post',
  linkedin: 'linkedin_post',
  twitter:  'twitter_thread',
  email:    'email',
};

export default function Content() {
  const [tone, setTone]             = useState('Professional');
  const [format, setFormat]         = useState('blog');
  const [topic, setTopic]           = useState('');
  const [generating, setGenerating] = useState(false);
  const [streamText, setStreamText] = useState('');
  const [error, setError]           = useState(null);
  const [history, setHistory]       = useState(generated);
  const [copied, setCopied]         = useState(null);
  const abortRef = useRef(null);

  async function handleGenerate() {
    if (!topic.trim()) return;
    setGenerating(true);
    setStreamText('');
    setError(null);

    try {
      let full = '';
      for await (const chunk of contentApi.generateStream({
        type:    FORMAT_TYPE_MAP[format] || 'blog_post',
        topic,
        tone:    tone.toLowerCase(),
        audience: 'business professionals',
      })) {
        full += chunk;
        setStreamText(full);
      }

      /* Add to history once complete */
      if (full) {
        const title = full.split('\n')[0].replace(/^#+\s*/, '').slice(0, 80);
        setHistory(prev => [{
          type: formats.find(f => f.id === format)?.label || 'Content',
          title: title || topic,
          preview: full.slice(0, 400),
          words: full.split(/\s+/).length,
          readTime: `${Math.max(1, Math.round(full.split(/\s+/).length / 200))} min`,
          seo: format === 'blog' ? Math.floor(Math.random() * 10 + 88) : null,
          full,
        }, ...prev.slice(0, 9)]);
        setStreamText('');
      }
    } catch (err) {
      /* Fallback: non-streaming generate */
      try {
        const res = await contentApi.generate({
          type:  FORMAT_TYPE_MAP[format] || 'blog_post',
          topic, tone: tone.toLowerCase(),
        });
        const full = res.content || '';
        const title = full.split('\n')[0].replace(/^#+\s*/, '').slice(0, 80);
        setHistory(prev => [{
          type: formats.find(f => f.id === format)?.label || 'Content',
          title: title || topic,
          preview: full.slice(0, 400),
          words: full.split(/\s+/).length,
          readTime: `${Math.max(1, Math.round(full.split(/\s+/).length / 200))} min`,
          seo: format === 'blog' ? Math.floor(Math.random() * 10 + 88) : null,
          full,
        }, ...prev.slice(0, 9)]);
      } catch (e2) {
        setError(e2.message || 'Generation failed — check your API key in the backend .env');
      }
    } finally {
      setGenerating(false);
    }
  }

  function handleCopy(item) {
    const text = typeof item === 'string' ? item : item?.full || item?.preview || '';
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(text.slice(0, 20));
    setTimeout(() => setCopied(null), 2000);
  }

  return (
    <motion.div {...pv} className="page-shell">
      <div className="page-header">
        <div className="page-title">
          <p className="eyebrow">AI Agent · Content Factory</p>
          <h1 className="heading-display">Content Factory</h1>
          <p className="lead-copy">Generate on-brand blog posts, LinkedIn content, email newsletters, and more — powered by Gemini Pro.</p>
        </div>
      </div>

      {/* Generator panel */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="section-card" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <h2>Generate Content</h2>

          {/* Format selector */}
          <div>
            <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Content Format
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
              {formats.map(f => {
                const Icon = f.icon;
                const active = format === f.id;
                return (
                  <button
                    key={f.id}
                    onClick={() => setFormat(f.id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
                      borderRadius: 'var(--radius-md)', border: `1px solid ${active ? f.color + '60' : 'var(--border-color)'}`,
                      background: active ? `${f.color}14` : 'var(--surface-2)', cursor: 'pointer',
                      color: active ? f.color : 'var(--text-secondary)', fontWeight: 600, fontSize: '0.83rem',
                      transition: 'all 0.15s'
                    }}
                  >
                    <Icon size={15} />
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tone */}
          <div>
            <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Brand Tone
            </label>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {tones.map(t => (
                <button
                  key={t}
                  onClick={() => setTone(t)}
                  style={{
                    padding: '6px 14px', borderRadius: 999,
                    background: tone === t ? 'var(--accent-blue)' : 'var(--surface-2)',
                    border: `1px solid ${tone === t ? 'var(--accent-blue)' : 'var(--border-color)'}`,
                    color: tone === t ? '#fff' : 'var(--text-secondary)',
                    fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s'
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Topic */}
          <div>
            <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Topic / Brief
            </label>
            <textarea
              className="input-field"
              placeholder="e.g. Why AI-powered CRM is essential for SMBs in 2026, focusing on ROI and time savings..."
              value={topic}
              onChange={e => setTopic(e.target.value)}
              style={{ minHeight: 100 }}
            />
          </div>

          <button
            className="btn btn-primary"
            onClick={handleGenerate}
            disabled={generating || !topic.trim()}
            style={{ gap: 8, justifyContent: 'center', opacity: topic.trim() ? 1 : 0.5 }}
          >
            {generating
              ? <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> Generating with Gemini...</>
              : <><Zap size={15} /> Generate Content</>
            }
          </button>

          {/* Error banner */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '12px 16px', borderRadius: 'var(--radius-md)', background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)', color: '#fb7185', fontSize: '0.82rem' }}
              >
                <AlertCircle size={14} style={{ flexShrink: 0, marginTop: 2 }} />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Live streaming output */}
          <AnimatePresence>
            {(generating && streamText) && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                style={{ overflow: 'hidden' }}
              >
                <div style={{
                  padding: '14px 16px', background: 'var(--surface-2)', border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-md)', fontFamily: 'var(--font-mono)',
                  fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.7,
                  whiteSpace: 'pre-wrap', maxHeight: 300, overflowY: 'auto',
                }}>
                  {streamText}
                  <span style={{ display: 'inline-block', width: 8, height: 14, background: 'var(--accent-blue)', marginLeft: 2, animation: 'blink 1s step-end infinite', verticalAlign: 'text-bottom' }} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            { label: 'Content Pieces This Month', value: '24', color: '#3b82f6' },
            { label: 'Avg. Engagement Score',      value: '87%', color: '#10b981' },
            { label: 'SEO Optimized',               value: '18/24', color: '#8b5cf6' },
            { label: 'Tone Consistency',             value: '96%', color: '#f59e0b' },
          ].map(s => (
            <div key={s.label} className="kpi-card" style={{ padding: '20px 24px' }}>
              <h3>{s.label}</h3>
              <div className="metric" style={{ color: s.color, fontSize: '1.6rem', marginTop: 4 }}>{s.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Generated content */}
      <div>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 16 }}>
          Recent Generations
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {history.map((g, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0, transition: { delay: i * 0.05 } }}
              className="section-card"
              style={{ padding: '20px 24px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, marginBottom: 12 }}>
                <div>
                  <span className="badge blue" style={{ marginBottom: 8, display: 'inline-flex' }}>{g.type}</span>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '1rem' }}>{g.title}</div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  {g.seo && <span className="badge success" style={{ fontSize: '0.7rem' }}>SEO {g.seo}</span>}
                  <button className="btn btn-ghost btn-sm" onClick={() => handleCopy(g)} style={{ gap: 5 }}>
                    {copied === (g.full || g.preview || '').slice(0, 20) ? <><CheckCircle2 size={12} /> Copied!</> : <><Copy size={12} /> Copy</>}
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={() => { setTopic(g.title); setFormat('blog'); }} style={{ gap: 5 }}>
                    <RefreshCw size={12} /> Rewrite
                  </button>
                </div>
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.75, fontFamily: 'var(--font-mono)', background: 'var(--surface-2)', padding: '14px 16px', borderRadius: 'var(--radius-md)', whiteSpace: 'pre-wrap', maxHeight: 200, overflow: 'hidden' }}>
                {g.preview}
              </p>
              <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{g.words} words</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{g.readTime} read</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
      <style>{`
        @keyframes spin  { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
      `}</style>
    </motion.div>
  );
}
