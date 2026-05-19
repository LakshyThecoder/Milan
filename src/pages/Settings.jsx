import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, Globe, Key, Bell, Shield, Zap, Save, BrainCircuit } from 'lucide-react';

const pv = { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0, transition: { duration: 0.4 } }, exit: { opacity: 0 } };

export default function SettingsPage() {
  const [tab, setTab] = useState('business');
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  }

  return (
    <motion.div {...pv} className="page-shell">
      <div className="page-header">
        <div className="page-title">
          <p className="eyebrow">Platform Settings</p>
          <h1 className="heading-display">Settings</h1>
          <p className="lead-copy">Configure your AI C-Suite, API keys, notification preferences, and brand voice.</p>
        </div>
        <button className="btn btn-primary" onClick={handleSave} style={{ gap: 6 }}>
          {saved ? '✓ Saved!' : <><Save size={14} /> Save Changes</>}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: 24 }}>
        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {[
            { id: 'business', label: 'Business Profile', icon: Globe },
            { id: 'ai',       label: 'AI Configuration', icon: BrainCircuit },
            { id: 'apis',     label: 'API Keys',          icon: Key },
            { id: 'brand',    label: 'Brand Voice',       icon: Zap },
            { id: 'notifs',   label: 'Notifications',     icon: Bell },
          ].map(s => {
            const Icon = s.icon;
            return (
              <button
                key={s.id}
                onClick={() => setTab(s.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
                  borderRadius: 'var(--radius-md)', background: tab === s.id ? 'rgba(59,130,246,0.1)' : 'transparent',
                  border: `1px solid ${tab === s.id ? 'rgba(59,130,246,0.3)' : 'transparent'}`,
                  color: tab === s.id ? 'var(--accent-blue)' : 'var(--text-secondary)',
                  fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', transition: 'all 0.15s', textAlign: 'left'
                }}
              >
                <Icon size={15} /> {s.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="section-card" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {tab === 'business' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <h2>Business Profile</h2>
              {[
                { label: 'Company Name',    placeholder: 'CMO.AI Inc.',                  type: 'text' },
                { label: 'Website URL',     placeholder: 'https://yourcompany.com',       type: 'text' },
                { label: 'Industry',        placeholder: 'B2B SaaS',                      type: 'text' },
                { label: 'Target Market',   placeholder: 'SMB and Mid-Market companies',  type: 'text' },
              ].map(f => (
                <div key={f.label}>
                  <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>{f.label}</label>
                  <input className="input-field" type={f.type} placeholder={f.placeholder} />
                </div>
              ))}
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>Business Description</label>
                <textarea className="input-field" style={{ minHeight: 100 }} placeholder="Describe what your company does, who you serve, and what makes you different..." />
              </div>
            </motion.div>
          )}

          {tab === 'apis' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <h2>API Keys</h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Configure your API credentials. All keys are stored encrypted and never exposed in logs.
              </p>
              {[
                { label: 'Google Gemini API Key',     name: 'GEMINI_API_KEY',        placeholder: 'AIzaSy...', desc: 'Used for content generation, competitor analysis, and SEO insights' },
                { label: 'Speechmatics API Key',      name: 'SPEECHMATICS_API_KEY',  placeholder: 'sm_...', desc: 'Powers voice command transcription in real-time' },
                { label: 'Vultr API Key',             name: 'VULTR_API_KEY',         placeholder: 'VTLR...', desc: 'Serverless inference and deployment infrastructure' },
              ].map(f => (
                <div key={f.name} style={{ padding: '20px', background: 'var(--surface-2)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <div>
                      <label style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', display: 'block', marginBottom: 2 }}>{f.label}</label>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{f.desc}</span>
                    </div>
                    <span className="badge success" style={{ fontSize: '0.65rem' }}>Connected</span>
                  </div>
                  <input className="input-field" type="password" placeholder={f.placeholder} style={{ marginTop: 8 }} />
                </div>
              ))}
            </motion.div>
          )}

          {tab === 'ai' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <h2>AI Configuration</h2>
              {[
                { label: 'Primary AI Model', options: ['Gemini 2.0 Flash (Recommended)', 'Gemini 2.0 Pro', 'Gemini 1.5 Flash', 'Vultr Llama 3.1 (Fallback)'] },
              ].map(f => (
                <div key={f.label}>
                  <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>{f.label}</label>
                  <select className="input-field">
                    {f.options.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              ))}
              {[
                { label: 'Auto-analyze new competitors', desc: 'Automatically scan competitor sites when new ones are added' },
                { label: 'Weekly content generation',   desc: 'Generate a batch of content every Monday morning' },
                { label: 'Real-time SEO monitoring',    desc: 'Alert when keyword positions change significantly' },
                { label: 'Campaign auto-optimization',  desc: 'Let AI adjust ad spend allocation based on performance' },
              ].map(s => (
                <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: 'var(--surface-2)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-primary)' }}>{s.label}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>{s.desc}</div>
                  </div>
                  <div style={{ width: 44, height: 24, borderRadius: 999, background: 'var(--accent-blue)', position: 'relative', cursor: 'pointer', flexShrink: 0 }}>
                    <div style={{ position: 'absolute', right: 3, top: 3, width: 18, height: 18, borderRadius: '50%', background: '#fff' }} />
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {tab === 'brand' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <h2>Brand Voice</h2>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>Primary Tone</label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {['Professional', 'Conversational', 'Bold', 'Empathetic', 'Technical', 'Inspiring'].map(t => (
                    <button key={t} style={{ padding: '7px 16px', borderRadius: 999, background: t === 'Bold' ? 'var(--accent-blue)' : 'var(--surface-2)', border: `1px solid ${t === 'Bold' ? 'var(--accent-blue)' : 'var(--border-color)'}`, color: t === 'Bold' ? '#fff' : 'var(--text-secondary)', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' }}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>Brand Voice Examples</label>
                <textarea className="input-field" style={{ minHeight: 120 }} placeholder="Paste 2-3 examples of your best existing content so the AI can learn your voice..." />
              </div>
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>Words to Avoid</label>
                <input className="input-field" placeholder="e.g. synergy, leverage, paradigm shift..." />
              </div>
            </motion.div>
          )}

          {tab === 'notifs' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h2>Notifications</h2>
              {[
                'Weekly AI marketing report (Monday 9am)',
                'Competitor published new content',
                'Keyword ranking dropped below page 1',
                'Campaign performance alert (CTR drop >20%)',
                'New SEO opportunities identified',
                'Content calendar reminder (3 days before)',
              ].map((n, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'var(--surface-2)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Bell size={14} color="var(--text-muted)" />
                    <span style={{ fontSize: '0.87rem', color: 'var(--text-primary)' }}>{n}</span>
                  </div>
                  <div style={{ width: 40, height: 22, borderRadius: 999, background: i % 2 === 0 ? 'var(--accent-blue)' : 'var(--surface-3)', position: 'relative', cursor: 'pointer', flexShrink: 0 }}>
                    <div style={{ position: 'absolute', right: i % 2 === 0 ? 3 : undefined, left: i % 2 !== 0 ? 3 : undefined, top: 3, width: 16, height: 16, borderRadius: '50%', background: '#fff' }} />
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
