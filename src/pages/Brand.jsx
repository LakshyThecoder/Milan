import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, TrendingUp, AlertTriangle, CheckCircle2, ArrowRight, RefreshCw, Zap, Loader2, AlertCircle, X } from 'lucide-react';
import { brand as brandApi, analytics as analyticsApi } from '../lib/api.js';

const pv = { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0, transition: { duration: 0.4 } }, exit: { opacity: 0 } };

const competitors = [
  { name: 'HubSpot',    url: 'hubspot.com',    score: 92, traffic: '8.4M/mo', content: 'Daily',  seo: 'Excellent', ads: 'Heavy',    gap: 'Pricing page weak' },
  { name: 'Salesforce', url: 'salesforce.com', score: 88, traffic: '12M/mo',  content: 'Daily',  seo: 'Strong',    ads: 'Heavy',    gap: 'SMB messaging thin' },
  { name: 'Pipedrive',  url: 'pipedrive.com',  score: 74, traffic: '2.1M/mo', content: '3x/wk',  seo: 'Good',      ads: 'Moderate', gap: 'No video content' },
];

const swot = {
  strengths:     ['Faster onboarding than HubSpot', 'Better SMB pricing', 'Superior mobile UX', 'AI-native architecture'],
  weaknesses:    ['Lower brand awareness', 'Smaller content library', 'Fewer integrations', 'No enterprise tier yet'],
  opportunities: ['SMB market underserved', 'AI-first messaging gap', 'Video content untapped', 'Partnership channel open'],
  threats:       ['HubSpot price cuts', 'Salesforce AI expansion', 'New VC-funded entrants', 'Economic downturn risk'],
};

const gaps = [
  { label: 'Pricing comparison page', priority: 'High',   effort: 'Low',    impact: 'Direct conversion lift' },
  { label: 'Video testimonials',       priority: 'High',   effort: 'Medium', impact: 'Trust + SEO boost' },
  { label: 'SMB success stories',      priority: 'Medium', effort: 'Low',    impact: 'Better lead quality' },
  { label: 'AI features explainer',    priority: 'High',   effort: 'Low',    impact: 'Differentiation' },
  { label: 'ROI calculator tool',      priority: 'Medium', effort: 'High',   impact: 'Pipeline acceleration' },
];

export default function Brand() {
  const [tab, setTab]         = useState('matrix');
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState(null);
  const [liveSwot, setLiveSwot]   = useState(null);
  const [liveGaps, setLiveGaps]   = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportResult, setReportResult]   = useState(null);
  const [fixLoading, setFixLoading]       = useState(null);
  const [fixResults, setFixResults]       = useState({});

  /* Pull stored strategy from onboarding if available */
  const stored = (() => {
    try { return JSON.parse(localStorage.getItem('cmo-strategy') || '{}'); } catch { return {}; }
  })();

  async function generateReport() {
    setReportLoading(true);
    setReportResult(null);
    try {
      const res = await analyticsApi.report({
        business: stored.businessName || 'our business',
        period: 'last 30 days',
        metrics: {
          competitors: competitors.map(c => c.name),
          swotStrengths: (liveSwot || swot).strengths,
          contentGaps: (liveGaps || gaps).map(g => g.label),
          topOpportunities: (liveSwot || swot).opportunities,
        },
      });
      setReportResult(res.report || res);
    } catch (err) {
      setReportResult({ error: err.message });
    } finally {
      setReportLoading(false);
    }
  }

  async function fixGap(gap, idx) {
    setFixLoading(idx);
    try {
      const res = await brandApi.voice({
        description: `${stored.businessName || 'our business'} — content gap: ${gap.label}. Priority: ${gap.priority}, Effort: ${gap.effort}, Impact: ${gap.impact}. Provide a concrete action plan with specific steps to fill this gap.`,
        audience: stored.industry || 'B2B SaaS decision makers',
        competitors: (stored.strategy?.competitors || ['HubSpot', 'Salesforce']).join(', '),
        tone: stored.strategy?.brandVoice?.tone || 'professional and direct',
      });
      setFixResults(prev => ({ ...prev, [idx]: res.voice || res.content || JSON.stringify(res, null, 2) }));
    } catch (err) {
      setFixResults(prev => ({ ...prev, [idx]: 'Error: ' + err.message }));
    } finally {
      setFixLoading(null);
    }
  }

  async function handleRescan() {
    setScanning(true);
    setScanError(null);
    try {
      const result = await brandApi.analyze({
        businessName:   stored.businessName || 'our business',
        description:    stored.strategy?.brandVoice?.tone || 'B2B SaaS marketing platform',
        websiteUrl:     stored.websiteUrl,
        competitorUrls: stored.strategy?.competitors?.map(c => `https://${c}`) || [],
      });
      if (result.swot) {
        setLiveSwot(result.swot);
        if (result.swot.contentGaps) {
          setLiveGaps(result.swot.contentGaps.map((g, i) => ({
            label: g,
            priority: i < 2 ? 'High' : 'Medium',
            effort: 'Medium',
            impact: 'TBD',
          })));
        }
      }
    } catch (err) {
      setScanError(err.message);
    } finally {
      setScanning(false);
    }
  }

  const displaySwot = liveSwot || swot;
  const displayGaps = liveGaps || gaps;

  return (
    <motion.div {...pv} className="page-shell">
      <div className="page-header">
        <div className="page-title">
          <p className="eyebrow">AI Agent · Brand Intelligence</p>
          <h1 className="heading-display">Brand Intelligence</h1>
          <p className="lead-copy">Competitor positioning matrix, SWOT analysis, and content gaps — all scraped and analyzed by Gemini.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary" style={{ gap: 6 }} onClick={handleRescan} disabled={scanning}>
            {scanning ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <RefreshCw size={14} />}
            {scanning ? 'Scanning...' : 'Re-scan'}
          </button>
          <button className="btn btn-primary" style={{ gap: 6 }} onClick={generateReport} disabled={reportLoading}>
            {reportLoading ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Zap size={14} />}
            {reportLoading ? 'Generating…' : 'Generate Report'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs" style={{ width: 'fit-content' }}>
        {['matrix', 'swot', 'gaps'].map(t => (
          <button key={t} className={`tab-btn${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>
            {t === 'matrix' ? 'Competitor Matrix' : t === 'swot' ? 'SWOT Analysis' : 'Content Gaps'}
          </button>
        ))}
      </div>

      {/* Error banner */}
      <AnimatePresence>
        {scanError && (
          <motion.div
            initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '12px 16px', borderRadius: 'var(--radius-md)', background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)', color: '#fb7185', fontSize: '0.82rem', marginBottom: 0 }}
          >
            <AlertCircle size={14} />
            Backend unavailable — showing demo data. {scanError}
          </motion.div>
        )}
      </AnimatePresence>

      {tab === 'matrix' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="section-card">
          <h2 style={{ marginBottom: 4 }}>Competitor Positioning Matrix</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 20 }}>
            Scraped via Gemini URL Context · Last updated 2h ago
          </p>
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Competitor</th><th>Domain Authority</th><th>Traffic</th>
                  <th>Content Freq.</th><th>SEO Strength</th><th>Ad Spend</th><th>Key Gap</th>
                </tr>
              </thead>
              <tbody>
                {competitors.map(c => (
                  <tr key={c.name}>
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{c.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{c.url}</div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ flex: 1, height: 6, background: 'var(--surface-3)', borderRadius: 999, maxWidth: 80 }}>
                          <div style={{ width: `${c.score}%`, height: '100%', background: 'var(--accent-blue)', borderRadius: 999 }} />
                        </div>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-primary)', fontWeight: 700 }}>{c.score}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{c.traffic}</td>
                    <td><span className="badge neutral">{c.content}</span></td>
                    <td><span className={`badge ${c.seo === 'Excellent' ? 'success' : c.seo === 'Strong' ? 'blue' : 'warning'}`}>{c.seo}</span></td>
                    <td><span className={`badge ${c.ads === 'Heavy' ? 'danger' : 'warning'}`}>{c.ads}</span></td>
                    <td style={{ color: 'var(--accent-emerald)', fontSize: '0.82rem', fontWeight: 600 }}>{c.gap}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {tab === 'swot' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
            {[
              { key: 'strengths',     label: 'Strengths',     color: '#10b981', bg: 'rgba(16,185,129,0.08)',  border: 'rgba(16,185,129,0.2)' },
              { key: 'weaknesses',    label: 'Weaknesses',    color: '#f43f5e', bg: 'rgba(244,63,94,0.08)',   border: 'rgba(244,63,94,0.2)' },
              { key: 'opportunities', label: 'Opportunities', color: '#3b82f6', bg: 'rgba(59,130,246,0.08)',  border: 'rgba(59,130,246,0.2)' },
              { key: 'threats',       label: 'Threats',       color: '#f59e0b', bg: 'rgba(245,158,11,0.08)',  border: 'rgba(245,158,11,0.2)' },
            ].map(s => (
              <div key={s.key} style={{ padding: 24, borderRadius: 'var(--radius-xl)', background: s.bg, border: `1px solid ${s.border}` }}>
                <div style={{ fontWeight: 700, color: s.color, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 16 }}>
                  {s.label}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {(displaySwot[s.key] || []).map(item => (
                    <div key={item} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: s.color, marginTop: 6, flexShrink: 0 }} />
                      <span style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {tab === 'gaps' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="section-card">
          <h2 style={{ marginBottom: 4 }}>Content & Positioning Gaps</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: 20 }}>
            AI-identified opportunities your competitors are missing
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {displayGaps.map((g, i) => (
              <div key={i} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', background: 'var(--surface-2)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ width: 32, height: 32, borderRadius: 10, background: 'rgba(59,130,246,0.1)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                  <CheckCircle2 size={15} color="var(--accent-blue)" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9rem' }}>{g.label}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>{g.impact}</div>
                </div>
                <span className={`badge ${g.priority === 'High' ? 'danger' : 'warning'}`}>Priority: {g.priority}</span>
                <span className="badge neutral">Effort: {g.effort}</span>
                <button className="btn btn-ghost btn-sm" style={{ gap: 5 }} onClick={() => fixGap(g, i)} disabled={fixLoading === i}>
                  {fixLoading === i ? <Loader2 size={11} style={{ animation: 'spin 1s linear infinite' }} /> : null}
                  {fixLoading === i ? 'Working…' : <>{`Fix it`} <ArrowRight size={12} /></>}
                </button>
                {fixResults[i] && (
                  <div style={{ position: 'absolute', right: 0, top: '110%', width: 380, background: 'var(--surface-1)', border: '1px solid var(--border-color)', borderRadius: 10, padding: 14, boxShadow: '0 12px 40px rgba(0,0,0,0.3)', zIndex: 50, fontSize: '0.82rem', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                    <button onClick={() => setFixResults(p => ({ ...p, [i]: undefined }))} style={{ float: 'right', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={12} /></button>
                    {fixResults[i]}
                  </div>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}
      {/* Report Result Panel */}
      {reportResult && (
        <div style={{ position: 'fixed', bottom: 24, right: 24, width: 520, maxHeight: 460, background: 'var(--surface-1)', border: '1px solid rgba(59,130,246,0.35)', borderRadius: 16, boxShadow: '0 20px 60px rgba(0,0,0,0.4)', overflow: 'hidden', zIndex: 999, display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(59,130,246,0.08)' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#3b82f6' }}>Brand Intelligence Report</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => navigator.clipboard.writeText(JSON.stringify(reportResult, null, 2))} style={{ background: 'none', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 6, padding: '2px 8px', fontSize: '0.72rem', color: '#3b82f6', cursor: 'pointer' }}>Copy</button>
              <button onClick={() => setReportResult(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={14} /></button>
            </div>
          </div>
          <div style={{ padding: '14px 16px', overflowY: 'auto', flex: 1 }}>
            {reportResult.error ? (
              <p style={{ color: '#ef4444', fontSize: '0.85rem' }}>{reportResult.error}</p>
            ) : (
              <>
                {reportResult.executiveSummary && <p style={{ fontSize: '0.88rem', color: 'var(--text-primary)', marginBottom: 12 }}>{reportResult.executiveSummary}</p>}
                {reportResult.recommendations?.length > 0 && (
                  <div>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: '#3b82f6', marginBottom: 8 }}>Recommendations</div>
                    {reportResult.recommendations.map((r, i) => (
                      <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 6, fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                        <span style={{ color: r.priority === 'high' ? '#ef4444' : '#f59e0b', fontWeight: 700, flexShrink: 0 }}>[{r.priority}]</span>
                        <span>{r.action} — {r.expectedImpact}</span>
                      </div>
                    ))}
                  </div>
                )}
                {!reportResult.executiveSummary && <pre style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap' }}>{JSON.stringify(reportResult, null, 2)}</pre>}
              </>
            )}
          </div>
        </div>
      )}
      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </motion.div>
  );
}
