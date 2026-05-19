import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Globe, FileText, Search, RefreshCw, Zap, ExternalLink } from 'lucide-react';

const pv = { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0, transition: { duration: 0.4 } }, exit: { opacity: 0 } };

const competitors = [
  {
    name: 'HubSpot', url: 'hubspot.com', da: 92, traffic: '8.4M',
    newContent: [
      { title: 'The Ultimate Guide to AI-Powered Sales in 2026',  type: 'Blog',     date: '2d ago' },
      { title: 'HubSpot AI Features: What\'s New This Quarter',    type: 'Product',  date: '3d ago' },
      { title: 'State of Inbound Marketing Report 2026',           type: 'Report',   date: '1w ago' },
    ],
    signals: ['Increased PPC spend by ~40%', 'New pricing page launched', 'Hiring 200 SDRs in EMEA'],
  },
  {
    name: 'Pipedrive', url: 'pipedrive.com', da: 74, traffic: '2.1M',
    newContent: [
      { title: 'How to Close More Deals with Less Effort',          type: 'Blog',    date: '4d ago' },
      { title: 'Pipedrive + AI: The Sales Workflow Revolution',     type: 'Blog',    date: '1w ago' },
    ],
    signals: ['Launched SMB trial push', 'New YouTube channel with 3 videos', 'Cut enterprise tier pricing'],
  },
  {
    name: 'Salesforce', url: 'salesforce.com', da: 94, traffic: '12.2M',
    newContent: [
      { title: 'Einstein AI 2026: Everything You Need to Know',     type: 'Product', date: '1d ago' },
      { title: 'Agentforce vs. Traditional CRM: The Numbers',       type: 'Report',  date: '5d ago' },
    ],
    signals: ['Major Einstein AI rebrand', 'Targeting SMB with lower entry price', 'New partner ecosystem push'],
  },
];

export default function Competitors() {
  const [active, setActive] = useState(competitors[0]);

  return (
    <motion.div {...pv} className="page-shell">
      <div className="page-header">
        <div className="page-title">
          <p className="eyebrow">AI Agent · Competitor Watch</p>
          <h1 className="heading-display">Competitor Watch</h1>
          <p className="lead-copy">Real-time monitoring of competitor content, messaging changes, and strategic signals — via Gemini URL scraping.</p>
        </div>
        <button className="btn btn-primary" style={{ gap: 6 }}><RefreshCw size={14} /> Refresh All</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 20 }}>
        {/* Competitor list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {competitors.map(c => (
            <div
              key={c.name}
              onClick={() => setActive(c)}
              className="kpi-card card-hover"
              style={{ cursor: 'pointer', border: active.name === c.name ? '1px solid rgba(59,130,246,0.4)' : '1px solid var(--border-color)', background: active.name === c.name ? 'rgba(59,130,246,0.08)' : 'var(--surface-2)' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '1rem' }}>{c.name}</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{c.url}</span>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: 2 }}>Domain Auth.</div>
                  <div style={{ fontWeight: 700, color: 'var(--accent-blue)', fontSize: '0.88rem' }}>{c.da}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: 2 }}>Monthly Traffic</div>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.88rem' }}>{c.traffic}</div>
                </div>
              </div>
            </div>
          ))}
          <button className="btn btn-secondary" style={{ gap: 6, justifyContent: 'center' }}><Zap size={13} /> Add Competitor</button>
        </div>

        {/* Detail panel */}
        <motion.div key={active.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Recent content */}
          <div className="section-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2>New Content from {active.name}</h2>
              <a href={`https://${active.url}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm" style={{ gap: 5 }}>
                Visit site <ExternalLink size={12} />
              </a>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {active.newContent.map((n, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', background: 'var(--surface-2)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <FileText size={15} color="var(--accent-blue)" style={{ flexShrink: 0 }} />
                  <span style={{ flex: 1, fontSize: '0.88rem', color: 'var(--text-primary)', fontWeight: 500 }}>{n.title}</span>
                  <span className="badge neutral" style={{ fontSize: '0.7rem', flexShrink: 0 }}>{n.type}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', flexShrink: 0 }}>{n.date}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Strategic signals */}
          <div className="section-card">
            <h2 style={{ marginBottom: 16 }}>Strategic Signals</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {active.signals.map((s, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 'var(--radius-md)' }}>
                  <TrendingUp size={14} color="var(--accent-amber)" style={{ flexShrink: 0 }} />
                  <span style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>{s}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
