import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, Zap, Copy, BarChart3, DollarSign, MousePointerClick, TrendingUp, Loader2, CheckCircle2 } from 'lucide-react';
import { campaign as campaignApi } from '../lib/api.js';

const pv = { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0, transition: { duration: 0.4 } }, exit: { opacity: 0 } };

const campaigns = [
  { name: 'AI CRM Launch — Google Ads', platform: 'Google', spend: '$4,200', clicks: '3,840', ctr: '4.8%', conv: '112', cpa: '$37.50', status: 'Active', roi: '4.2x' },
  { name: 'SMB Retargeting — Meta',     platform: 'Meta',   spend: '$1,800', clicks: '8,200', ctr: '2.1%', conv: '64',  cpa: '$28.12', status: 'Active', roi: '3.8x' },
  { name: 'LinkedIn ABM Campaign',      platform: 'LinkedIn',spend: '$3,100',clicks: '1,240', ctr: '1.4%', conv: '38',  cpa: '$81.57', status: 'Paused', roi: '5.1x' },
];

const variants = [
  { label: 'Variant A', headline: 'Stop Losing Deals to Bad Data', ctr: '4.8%', badge: 'winner' },
  { label: 'Variant B', headline: 'Your CRM is 6 Months Behind', ctr: '3.2%', badge: null },
  { label: 'Variant C', headline: 'AI-Powered CRM for Modern Sales Teams', ctr: '2.9%', badge: null },
];

export default function Campaigns() {
  const [tab, setTab] = useState('active');
  const [genLoading, setGenLoading] = useState(false);
  const [genVariants, setGenVariants] = useState(null);
  const [copied, setCopied] = useState(null);
  const formRef = useRef({});

  async function generateVariants() {
    const product  = formRef.current.product?.value  || 'AI-powered CRM software';
    const audience = formRef.current.audience?.value || 'B2B sales teams at SMBs';
    const benefit  = formRef.current.benefit?.value  || 'Save 10hrs/week on manual data entry';
    const cta      = formRef.current.cta?.value      || 'Start free trial';
    setGenLoading(true);
    setGenVariants(null);
    try {
      const res = await campaignApi.adCopy({
        product, audience, benefit, cta,
        count: 5, platforms: ['google', 'meta', 'linkedin'],
      });
      setGenVariants(res.variants || res.ads || []);
    } catch (err) {
      setGenVariants([{ headline: 'Error: ' + err.message }]);
    } finally {
      setGenLoading(false);
    }
  }

  function copyVariant(text) {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(text.slice(0, 20));
    setTimeout(() => setCopied(null), 2000);
  }

  return (
    <motion.div {...pv} className="page-shell">
      <div className="page-header">
        <div className="page-title">
          <p className="eyebrow">AI Agent · Campaign Builder</p>
          <h1 className="heading-display">Campaign Builder</h1>
          <p className="lead-copy">AI-generated ad copy, A/B test variants, and cross-channel campaign management.</p>
        </div>
        <button className="btn btn-primary" style={{ gap: 6 }} onClick={() => setTab('generator')}><Zap size={14} /> New Campaign</button>
      </div>

      <div className="stats-grid">
        {[
          { label: 'Total Ad Spend',   value: '$9.1K',  sub: 'This month',        color: '#f59e0b', icon: DollarSign },
          { label: 'Total Clicks',     value: '13.2K',  sub: '+28% vs last month', color: '#3b82f6', icon: MousePointerClick },
          { label: 'Conversions',      value: '214',    sub: 'Avg CPA $42.56',     color: '#10b981', icon: Target },
          { label: 'Blended ROI',      value: '4.2x',   sub: 'Across all channels', color: '#8b5cf6', icon: TrendingUp },
        ].map((k, i) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="kpi-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3>{k.label}</h3>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: `${k.color}18`, display: 'grid', placeItems: 'center' }}>
                  <Icon size={16} color={k.color} />
                </div>
              </div>
              <div className="metric" style={{ color: k.color, marginTop: 4 }}>{k.value}</div>
              <div className="metric-change up" style={{ marginTop: 8 }}>{k.sub}</div>
            </div>
          );
        })}
      </div>

      <div className="tabs" style={{ width: 'fit-content' }}>
        {['active', 'abtests', 'generator'].map(t => (
          <button key={t} className={`tab-btn${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>
            {t === 'active' ? 'Active Campaigns' : t === 'abtests' ? 'A/B Tests' : 'AI Generator'}
          </button>
        ))}
      </div>

      {tab === 'active' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="section-card">
          <h2 style={{ marginBottom: 16 }}>Running Campaigns</h2>
          <table>
            <thead>
              <tr><th>Campaign</th><th>Platform</th><th>Spend</th><th>Clicks</th><th>CTR</th><th>Conversions</th><th>CPA</th><th>ROI</th><th>Status</th></tr>
            </thead>
            <tbody>
              {campaigns.map((c, i) => (
                <tr key={i}>
                  <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{c.name}</td>
                  <td><span className="badge neutral">{c.platform}</span></td>
                  <td style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{c.spend}</td>
                  <td>{c.clicks}</td>
                  <td style={{ color: 'var(--accent-blue)', fontWeight: 700 }}>{c.ctr}</td>
                  <td style={{ color: 'var(--accent-emerald)', fontWeight: 700 }}>{c.conv}</td>
                  <td>{c.cpa}</td>
                  <td style={{ color: 'var(--accent-amber)', fontWeight: 700 }}>{c.roi}</td>
                  <td><span className={`badge ${c.status === 'Active' ? 'success' : 'neutral'}`}>{c.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}

      {tab === 'abtests' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="section-card">
          <h2 style={{ marginBottom: 4 }}>A/B Test: Google Ads Headlines</h2>
          <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginBottom: 20 }}>Statistical significance: 94% · Sample: 3,840 clicks</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {variants.map((v, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '18px 20px', background: v.badge ? 'rgba(59,130,246,0.08)' : 'var(--surface-2)', border: `1px solid ${v.badge ? 'rgba(59,130,246,0.3)' : 'var(--border-color)'}`, borderRadius: 'var(--radius-md)' }}>
                <div style={{ width: 48, fontWeight: 700, fontSize: '0.8rem', color: 'var(--text-secondary)', flexShrink: 0 }}>{v.label}</div>
                <div style={{ flex: 1, fontWeight: 600, color: 'var(--text-primary)' }}>"{v.headline}"</div>
                <div style={{ width: 120 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>CTR</span>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: v.badge ? 'var(--accent-blue)' : 'var(--text-primary)' }}>{v.ctr}</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: v.ctr }} />
                  </div>
                </div>
                {v.badge && <span className="badge success">Winner 🏆</span>}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {tab === 'generator' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div className="section-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <h2>Generate Ad Copy</h2>
            {[
              { label: 'Product/Service', placeholder: 'AI-powered CRM software',         key: 'product'  },
              { label: 'Target Audience', placeholder: 'B2B sales teams at SMBs',          key: 'audience' },
              { label: 'Key Benefit',     placeholder: 'Save 10hrs/week on manual data entry', key: 'benefit'  },
              { label: 'CTA',             placeholder: 'Start free trial',                 key: 'cta'      },
            ].map(f => (
              <div key={f.label}>
                <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: 6 }}>{f.label}</label>
                <input className="input-field" placeholder={f.placeholder} ref={el => { if (el) formRef.current[f.key] = el; }} />
              </div>
            ))}
            <button className="btn btn-primary" style={{ gap: 6, justifyContent: 'center' }} onClick={generateVariants} disabled={genLoading}>
              {genLoading ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Zap size={14} />}
              {genLoading ? 'Generating…' : 'Generate 5 Variants'}
            </button>
          </div>
          <div className="section-card">
            <h2 style={{ marginBottom: 16 }}>Generated Variants</h2>
            {(genVariants || [
              { headline: 'Stop Wasting 10hrs/Week on CRM Data Entry' },
              { headline: 'The AI CRM That Closes Deals Faster' },
              { headline: 'Your Sales Team Deserves Better Than Spreadsheets' },
              { headline: 'AI-Powered CRM: 10x Your Pipeline in 90 Days' },
              { headline: "The CRM That Actually Learns Your Customers' Patterns" },
            ]).map((v, i) => {
              const text = typeof v === 'string' ? v : (v.headline || v.copy || JSON.stringify(v));
              return (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: i < 4 ? '1px solid var(--border-color)' : 'none' }}>
                  <span style={{ fontSize: '0.87rem', color: 'var(--text-primary)', fontWeight: 500 }}>"{text}"</span>
                  <button className="btn btn-ghost btn-sm" onClick={() => copyVariant(text)}>
                    {copied === text.slice(0, 20) ? <CheckCircle2 size={12} color="#10b981" /> : <Copy size={12} />}
                  </button>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </motion.div>
  );
}
