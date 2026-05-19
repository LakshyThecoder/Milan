import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Zap, Users, MousePointerClick, TrendingUp, Play, Pause, Loader2, X, Copy } from 'lucide-react';
import { email as emailApi } from '../lib/api.js';

const pv = { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0, transition: { duration: 0.4 } }, exit: { opacity: 0 } };

const sequences = [
  { name: 'New Lead Welcome',        emails: 5, openRate: '62%', clickRate: '18%', convRate: '8.4%',  status: 'active',  subscribers: 284 },
  { name: 'Trial → Paid Nurture',    emails: 7, openRate: '54%', clickRate: '24%', convRate: '14.2%', status: 'active',  subscribers: 142 },
  { name: 'Churn Prevention',        emails: 4, openRate: '71%', clickRate: '31%', convRate: '22.1%', status: 'active',  subscribers: 58 },
  { name: 'Re-engagement Campaign',  emails: 3, openRate: '28%', clickRate: '9%',  convRate: '2.1%',  status: 'paused',  subscribers: 890 },
];

const emailSteps = [
  { num: 1, subject: 'Welcome to CMO.AI — your first win is 10 minutes away', delay: 'Immediately', opens: '74%' },
  { num: 2, subject: 'Here\'s exactly what your AI CMO did last night',        delay: 'Day 2',        opens: '61%' },
  { num: 3, subject: 'Your competitor just published 4 new blog posts',        delay: 'Day 4',        opens: '58%' },
  { num: 4, subject: '[First name], your 7-day growth report is ready',        delay: 'Day 7',        opens: '67%' },
  { num: 5, subject: 'One question before your trial ends',                    delay: 'Day 13',       opens: '52%' },
];

export default function Email() {
  const [tab, setTab] = useState('sequences');
  const [selected, setSelected] = useState(sequences[0]);
  const [aiLoading, setAiLoading] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [copied, setCopied] = useState(false);

  async function generateSequence() {
    setAiLoading('new');
    setAiResult(null);
    try {
      const stored = JSON.parse(localStorage.getItem('cmo-strategy') || '{}');
      const res = await emailApi.sequence({
        type: 'welcome',
        product: stored.businessName || 'our product',
        audience: stored.industry || 'B2B SaaS users',
        goal: 'trial-to-paid conversion',
        length: 5,
      });
      setAiResult(res.sequence || res.content || JSON.stringify(res, null, 2));
    } catch (err) {
      setAiResult('Error: ' + err.message);
    } finally {
      setAiLoading(null);
    }
  }

  async function editWithAI() {
    setAiLoading('edit');
    setAiResult(null);
    try {
      const stored = JSON.parse(localStorage.getItem('cmo-strategy') || '{}');
      const res = await emailApi.sequence({
        type: selected.name,
        product: stored.businessName || 'our product',
        audience: stored.industry || 'B2B SaaS users',
        goal: `improve open (currently ${selected.openRate}) and conversion rates (currently ${selected.convRate})`,
        length: selected.emails,
      });
      setAiResult(res.sequence || res.content || JSON.stringify(res, null, 2));
    } catch (err) {
      setAiResult('Error: ' + err.message);
    } finally {
      setAiLoading(null);
    }
  }

  function copyResult() {
    if (!aiResult) return;
    navigator.clipboard.writeText(typeof aiResult === 'string' ? aiResult : JSON.stringify(aiResult));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <motion.div {...pv} className="page-shell">
      <div className="page-header">
        <div className="page-title">
          <p className="eyebrow">AI Agent · Email Sequences</p>
          <h1 className="heading-display">Email Sequences</h1>
          <p className="lead-copy">AI-generated drip campaigns, nurture sequences, and re-engagement flows.</p>
        </div>
        <button className="btn btn-primary" style={{ gap: 6 }} onClick={generateSequence} disabled={aiLoading === 'new'}>
          {aiLoading === 'new' ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Zap size={14} />}
          {aiLoading === 'new' ? 'Generating…' : 'New Sequence'}
        </button>
      </div>

      <div className="stats-grid">
        {[
          { label: 'Active Sequences', value: '3',    color: '#3b82f6', icon: Mail },
          { label: 'Avg. Open Rate',   value: '62%',  color: '#10b981', icon: TrendingUp },
          { label: 'Click Rate',       value: '24%',  color: '#8b5cf6', icon: MousePointerClick },
          { label: 'Subscribers',      value: '1.4K', color: '#f59e0b', icon: Users },
        ].map(k => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="kpi-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3>{k.label}</h3>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: `${k.color}18`, display: 'grid', placeItems: 'center' }}>
                  <Icon size={15} color={k.color} />
                </div>
              </div>
              <div className="metric" style={{ color: k.color, marginTop: 4, fontSize: '1.8rem' }}>{k.value}</div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 20 }}>
        {/* Sequence list */}
        <div className="section-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)' }}>
            <h2>Sequences</h2>
          </div>
          {sequences.map(s => (
            <div
              key={s.name}
              onClick={() => setSelected(s)}
              style={{
                padding: '16px 20px', cursor: 'pointer', borderBottom: '1px solid var(--border-color)',
                background: selected.name === s.name ? 'rgba(59,130,246,0.08)' : 'transparent',
                transition: 'background 0.15s'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
                <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-primary)' }}>{s.name}</span>
                <span className={`badge ${s.status === 'active' ? 'success' : 'neutral'}`} style={{ fontSize: '0.65rem' }}>{s.status}</span>
              </div>
              <div style={{ display: 'flex', gap: 12, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <span>{s.emails} emails</span>
                <span>·</span>
                <span>{s.subscribers} subs</span>
                <span>·</span>
                <span style={{ color: 'var(--accent-emerald)' }}>{s.openRate} open</span>
              </div>
            </div>
          ))}
        </div>

        {/* Sequence detail */}
        <div className="section-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <h2>{selected.name}</h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                {selected.emails} emails · {selected.subscribers} active subscribers
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {selected.status === 'active'
                ? <button className="btn btn-secondary btn-sm" style={{ gap: 5 }}><Pause size={12} /> Pause</button>
                : <button className="btn btn-primary btn-sm" style={{ gap: 5 }}><Play size={12} /> Activate</button>
              }
              <button className="btn btn-primary btn-sm" style={{ gap: 5 }} onClick={editWithAI} disabled={aiLoading === 'edit'}>
                {aiLoading === 'edit' ? <Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} /> : <Zap size={12} />}
                {aiLoading === 'edit' ? 'Editing…' : 'Edit with AI'}
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {emailSteps.map((e, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', background: 'var(--surface-2)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(59,130,246,0.15)', display: 'grid', placeItems: 'center', flexShrink: 0, fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-blue)' }}>
                  {e.num}
                </div>
                {i < emailSteps.length - 1 && (
                  <div style={{ position: 'absolute', left: 49, height: 8, width: 1, background: 'var(--border-color)' }} />
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{e.subject}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>Send: {e.delay}</div>
                </div>
                <span className="badge success" style={{ fontSize: '0.7rem', flexShrink: 0 }}>{e.opens} open</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* AI Result Panel */}
      {aiResult && (
        <div style={{ position: 'fixed', bottom: 24, right: 24, width: 520, maxHeight: 460, background: 'var(--surface-1)', border: '1px solid rgba(59,130,246,0.35)', borderRadius: 16, boxShadow: '0 20px 60px rgba(0,0,0,0.4)', overflow: 'hidden', zIndex: 999, display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(59,130,246,0.08)' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#3b82f6' }}>AI Email Sequence</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={copyResult} style={{ background: 'none', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 6, padding: '2px 8px', fontSize: '0.72rem', color: '#3b82f6', cursor: 'pointer' }}>
                {copied ? '✓ Copied' : <><Copy size={11} style={{ display: 'inline', marginRight: 3 }} />Copy</>}
              </button>
              <button onClick={() => setAiResult(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={14} /></button>
            </div>
          </div>
          <div style={{ padding: '14px 16px', overflowY: 'auto', flex: 1 }}>
            <pre style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', lineHeight: 1.65, margin: 0 }}>
              {typeof aiResult === 'string' ? aiResult : JSON.stringify(aiResult, null, 2)}
            </pre>
          </div>
        </div>
      )}
      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </motion.div>
  );
}
