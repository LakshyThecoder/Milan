import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, TrendingUp, ArrowUpRight, AlertTriangle, CheckCircle2, Zap, Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { seo as seoApi } from '../lib/api.js';

const pv = { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0, transition: { duration: 0.4 } }, exit: { opacity: 0 } };

const keywords = [
  { kw: 'ai crm software',           vol: 8100,  diff: 62, pos: 14, opp: 'High' },
  { kw: 'best crm for small business',vol: 12400, diff: 71, pos: 22, opp: 'High' },
  { kw: 'ai sales automation',        vol: 5400,  diff: 55, pos: 8,  opp: 'Medium' },
  { kw: 'crm with ai features',       vol: 3200,  diff: 48, pos: 5,  opp: 'High' },
  { kw: 'automated lead generation',  vol: 6700,  diff: 65, pos: 19, opp: 'Medium' },
  { kw: 'sales pipeline software',    vol: 9900,  diff: 68, pos: 31, opp: 'Low' },
  { kw: 'hubspot alternative',        vol: 4500,  diff: 44, pos: 3,  opp: 'High' },
  { kw: 'crm software 2026',          vol: 2800,  diff: 38, pos: 7,  opp: 'High' },
];

const rankData = [
  { month: 'Jan', pos: 28 }, { month: 'Feb', pos: 24 }, { month: 'Mar', pos: 19 },
  { month: 'Apr', pos: 15 }, { month: 'May', pos: 10 }, { month: 'Jun', pos: 7 },
];

const fixes = [
  { issue: 'Missing H1 on /pricing page',     impact: 'High',   type: 'On-page' },
  { issue: 'Page speed 4.2s (target <2s)',    impact: 'High',   type: 'Technical' },
  { issue: '14 pages with thin content',       impact: 'Medium', type: 'Content' },
  { issue: 'No schema markup on blog posts',   impact: 'Medium', type: 'Technical' },
  { issue: 'Missing alt tags on 38 images',   impact: 'Low',    type: 'On-page' },
  { issue: 'Internal linking gaps in /docs',   impact: 'Medium', type: 'On-page' },
];

export default function SEO() {
  const [tab, setTab] = useState('keywords');
  const [auditing, setAuditing] = useState(false);
  const [auditResult, setAuditResult] = useState(null);
  const [fixLoading, setFixLoading] = useState(null);
  const [fixResults, setFixResults] = useState({});

  async function runAudit() {
    setAuditing(true);
    setAuditResult(null);
    try {
      const stored = JSON.parse(localStorage.getItem('cmo-strategy') || '{}');
      const websiteUrl = stored.websiteUrl;
      let res;
      if (websiteUrl) {
        res = await seoApi.audit({ websiteUrl });
        setAuditResult(JSON.stringify(res.audit || res, null, 2));
      } else {
        res = await seoApi.keywords({
          industry: stored.industry || 'SaaS',
          audience: 'B2B decision makers',
          seedKeywords: ['AI CRM', 'sales automation', stored.industry || 'SaaS'].filter(Boolean),
        });
        setAuditResult(JSON.stringify(res.keywords || res, null, 2));
      }
      setTab('keywords');
    } catch (err) {
      setAuditResult('Error: ' + err.message);
    } finally {
      setAuditing(false);
    }
  }

  async function fixIssue(issue, idx) {
    setFixLoading(idx);
    try {
      /* Use keywords endpoint to generate fix recommendations since audit needs a URL */
      const res = await seoApi.keywords({
        industry: 'SaaS',
        audience: 'B2B',
        seedKeywords: [issue.issue],
      });
      const text = `Fix: ${issue.issue}\n\nType: ${issue.type} | Impact: ${issue.impact}\n\n` +
        `Recommendations:\n${JSON.stringify(res.keywords?.quickWins || [], null, 2)}`;
      setFixResults(prev => ({ ...prev, [idx]: text }));
    } catch (err) {
      setFixResults(prev => ({ ...prev, [idx]: 'Error: ' + err.message }));
    } finally {
      setFixLoading(null);
    }
  }

  return (
    <motion.div {...pv} className="page-shell">
      <div className="page-header">
        <div className="page-title">
          <p className="eyebrow">AI Agent · SEO Command</p>
          <h1 className="heading-display">SEO Command</h1>
          <p className="lead-copy">Keyword strategy, ranking tracker, technical audit, and gap analysis — powered by Gemini.</p>
        </div>
        <button className="btn btn-primary" style={{ gap: 6 }} onClick={runAudit} disabled={auditing}>
          {auditing ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Zap size={14} />}
          {auditing ? 'Auditing…' : 'Run Full Audit'}
        </button>
      </div>

      {/* KPIs */}
      <div className="stats-grid">
        {[
          { label: 'Organic Keywords',   value: '284',  sub: '+47 this month',  color: '#3b82f6' },
          { label: 'Avg. Position',      value: '12.4', sub: '↑ from 18.7',      color: '#10b981' },
          { label: 'Domain Authority',   value: '41',   sub: '+3 pts this month', color: '#8b5cf6' },
          { label: 'Organic Traffic',    value: '8.4K', sub: '+34% MoM',          color: '#f59e0b' },
        ].map((k, i) => (
          <div key={k.label} className="kpi-card">
            <h3>{k.label}</h3>
            <div className="metric" style={{ color: k.color, marginTop: 4 }}>{k.value}</div>
            <div className="metric-change up" style={{ marginTop: 8 }}><ArrowUpRight size={12} style={{ display: 'inline', marginRight: 3 }} />{k.sub}</div>
          </div>
        ))}
      </div>

      <div className="tabs" style={{ width: 'fit-content' }}>
        {['keywords', 'rankings', 'fixes'].map(t => (
          <button key={t} className={`tab-btn${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>
            {t === 'keywords' ? 'Keyword Clusters' : t === 'rankings' ? 'Rank Tracker' : 'Technical Fixes'}
          </button>
        ))}
      </div>

      {tab === 'keywords' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="section-card">
          <h2 style={{ marginBottom: 4 }}>High-Opportunity Keywords</h2>
          <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginBottom: 20 }}>Ranked by opportunity score · Gemini analysis</p>
          <table>
            <thead>
              <tr>
                <th>Keyword</th><th>Monthly Volume</th><th>Difficulty</th><th>Current Pos.</th><th>Opportunity</th>
              </tr>
            </thead>
            <tbody>
              {keywords.map((k, i) => (
                <tr key={i}>
                  <td style={{ color: 'var(--text-primary)', fontWeight: 600, fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>{k.kw}</td>
                  <td style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{k.vol.toLocaleString()}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 48, height: 5, background: 'var(--surface-3)', borderRadius: 999 }}>
                        <div style={{ width: `${k.diff}%`, height: '100%', background: k.diff > 65 ? 'var(--accent-rose)' : k.diff > 50 ? 'var(--accent-amber)' : 'var(--accent-emerald)', borderRadius: 999 }} />
                      </div>
                      <span style={{ fontSize: '0.8rem' }}>{k.diff}</span>
                    </div>
                  </td>
                  <td style={{ fontWeight: 700, color: k.pos <= 10 ? 'var(--accent-emerald)' : 'var(--text-secondary)' }}>#{k.pos}</td>
                  <td><span className={`badge ${k.opp === 'High' ? 'success' : k.opp === 'Medium' ? 'warning' : 'neutral'}`}>{k.opp}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}

      {tab === 'rankings' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="chart-panel" style={{ minHeight: 320 }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Average Position Trend</h2>
          <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>Lower is better</p>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={rankData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis reversed tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} domain={[1, 35]} />
              <Tooltip contentStyle={{ background: 'var(--surface-3)', border: '1px solid var(--border-color)', borderRadius: 10, color: 'var(--text-primary)', fontSize: 12 }} formatter={(v) => [`Position #${v}`, 'Avg Rank']} />
              <Bar dataKey="pos" fill="#3b82f6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {tab === 'fixes' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="section-card">
          <h2 style={{ marginBottom: 4 }}>Technical SEO Fixes</h2>
          <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', marginBottom: 20 }}>Prioritized issues from site crawl</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {fixes.map((f, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', background: 'var(--surface-2)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <AlertTriangle size={15} color={f.impact === 'High' ? 'var(--accent-rose)' : f.impact === 'Medium' ? 'var(--accent-amber)' : 'var(--text-muted)'} />
                <span style={{ flex: 1, fontSize: '0.88rem', color: 'var(--text-primary)', fontWeight: 500 }}>{f.issue}</span>
                <span className="badge neutral" style={{ fontSize: '0.7rem' }}>{f.type}</span>
                <span className={`badge ${f.impact === 'High' ? 'danger' : f.impact === 'Medium' ? 'warning' : 'neutral'}`}>{f.impact}</span>
                <button className="btn btn-primary btn-sm" style={{ gap: 5 }} onClick={() => fixIssue(f, i)} disabled={fixLoading === i}>
                  {fixLoading === i ? <Loader2 size={11} style={{ animation: 'spin 1s linear infinite' }} /> : <Zap size={11} />} Fix
                </button>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      <AnimatePresence>
        {auditResult && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            style={{ padding: '20px 24px', background: 'var(--surface-2)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', marginTop: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--accent-blue)' }}>🔍 SEO Strategy Report</span>
              <button onClick={() => setAuditResult(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>✕</button>
            </div>
            <pre style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', lineHeight: 1.7, maxHeight: 400, overflowY: 'auto', margin: 0 }}>{auditResult}</pre>
            <button onClick={() => navigator.clipboard.writeText(auditResult)} style={{ marginTop: 10, background: 'none', border: '1px solid var(--border-color)', borderRadius: 8, padding: '4px 12px', fontSize: '0.78rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>Copy</button>
          </motion.div>
        )}
        {Object.entries(fixResults).map(([idx, text]) => (
          <motion.div key={idx} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            style={{ padding: '16px 20px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 'var(--radius-md)', marginTop: 8 }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#10b981', marginBottom: 8 }}>✓ Fix Recommendations — Issue #{parseInt(idx)+1}</div>
            <pre style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', lineHeight: 1.65, margin: 0 }}>{text}</pre>
          </motion.div>
        ))}
      </AnimatePresence>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </motion.div>
  );
}
