import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe, Search, Zap, Shield, TrendingUp, AlertTriangle,
  CheckCircle2, XCircle, Clock, ArrowUpRight, Sparkles,
  RefreshCw, BarChart3, Target, Eye, Link2, FileText,
  ChevronRight
} from 'lucide-react';
import { agents as agentsApi } from '../lib/api.js';
import AIResponsePanel from '../components/AIResponsePanel';

/* ── Demo SEO / Audit data ──────────────────────────────────── */
const DEMO_SITE = { name: 'NovaSpark AI', url: 'https://novaspark.ai', score: 67 };

const DEMO_ISSUES = [
  { type: 'critical', category: 'SEO', title: 'Missing meta descriptions', detail: '12 pages have no meta description — missing ~340 clicks/month in CTR.', fix: 'Add 150-160 char meta descriptions with primary keyword in each.', impact: '+18% CTR' },
  { type: 'critical', category: 'Performance', title: 'Page speed: 67/100', detail: 'LCP is 4.2s (target <2.5s). Main culprits: uncompressed images + render-blocking JS.', fix: 'Compress images to WebP, defer non-critical scripts. Est. LCP: 1.8s.', impact: '+23 points' },
  { type: 'critical', category: 'SEO', title: 'No schema markup', detail: 'Missing JSON-LD for Organization, Product, and FAQ schemas.', fix: 'Add structured data — can unlock rich snippets and boost CTR by up to 30%.', impact: '+30% CTR' },
  { type: 'warning', category: 'SEO', title: 'Thin content on 8 pages', detail: 'Feature pages average 180 words — Google prefers >600 for ranking.', fix: 'Expand with use cases, FAQs, and social proof. Target 800-1200 words.', impact: '+15% rank' },
  { type: 'warning', category: 'Technical', title: '3 broken internal links', detail: '404 errors on /pricing-old, /team-2025, /features/legacy.', fix: 'Set up 301 redirects to correct pages.', impact: 'Fix UX + crawl' },
  { type: 'warning', category: 'Performance', title: 'No image lazy loading', detail: '23 images load eagerly on homepage — wasting 1.4MB initial load.', fix: 'Add loading="lazy" to below-fold images.', impact: '-1.4MB load' },
  { type: 'opportunity', category: 'SEO', title: 'Zero backlinks from industry pubs', detail: 'Domain authority 22 — competitors average DA 78. Critical gap.', fix: 'Target TechCrunch, ProductHunt, G2, IndieHackers. Aim for 50 quality backlinks in 90 days.', impact: 'DA 22→40' },
  { type: 'opportunity', category: 'Content', title: '47 untargeted high-intent keywords', detail: 'No content for "AI CMO software", "AI marketing agent", "automated C-Suite".', fix: 'Create 5 pillar pages + 15 supporting blogs targeting these terms.', impact: '+3,200 visits/mo' },
  { type: 'opportunity', category: 'Conversion', title: 'No exit-intent strategy', detail: 'Bounce rate 71% — losing 3,000 potential leads/month with no exit capture.', fix: 'Add exit-intent popup with ROI calculator offer. Target: 8% capture rate.', impact: '+240 leads/mo' },
];

const DEMO_KEYWORDS = [
  { keyword: 'AI marketing automation', volume: 2400, kd: 38, position: null, opportunity: 'high', intent: 'Commercial' },
  { keyword: 'automated CMO software', volume: 880, kd: 24, position: null, opportunity: 'high', intent: 'Commercial' },
  { keyword: 'AI sales pipeline tool', volume: 1200, kd: 31, position: null, opportunity: 'high', intent: 'Commercial' },
  { keyword: 'AI C-Suite platform', volume: 590, kd: 18, position: null, opportunity: 'high', intent: 'Navigational' },
  { keyword: 'startup AI assistant 2026', volume: 1100, kd: 29, position: null, opportunity: 'high', intent: 'Informational' },
  { keyword: 'HubSpot alternative AI', volume: 3200, kd: 44, position: null, opportunity: 'medium', intent: 'Commercial' },
  { keyword: 'best CRM for startups', volume: 5800, kd: 62, position: null, opportunity: 'medium', intent: 'Commercial' },
  { keyword: 'marketing automation SMB', volume: 4100, kd: 57, position: null, opportunity: 'medium', intent: 'Commercial' },
];

const DEMO_SPEED = [
  { metric: 'First Contentful Paint', value: '1.2s', score: 88, status: 'good' },
  { metric: 'Largest Contentful Paint', value: '4.2s', score: 42, status: 'poor' },
  { metric: 'Total Blocking Time', value: '340ms', score: 61, status: 'needs-improvement' },
  { metric: 'Cumulative Layout Shift', value: '0.08', score: 92, status: 'good' },
  { metric: 'Speed Index', value: '3.1s', score: 67, status: 'needs-improvement' },
  { metric: 'Time to Interactive', value: '5.4s', score: 38, status: 'poor' },
];

const TYPE_CONFIG = {
  critical: { color: '#ef4444', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.2)', icon: XCircle, label: 'Critical' },
  warning:  { color: '#f59e0b', bg: 'rgba(245,158,11,0.08)',  border: 'rgba(245,158,11,0.2)',  icon: AlertTriangle, label: 'Warning' },
  opportunity: { color: '#10b981', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.2)', icon: TrendingUp, label: 'Opportunity' },
};

const SCORE_COLOR = (s) => s >= 80 ? '#10b981' : s >= 60 ? '#f59e0b' : '#ef4444';

export default function WebsiteAudit() {
  const [activeTab, setActiveTab] = useState('issues');
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [filter, setFilter] = useState('all');

  const color = '#06b6d4';

  async function runAI(prompt) {
    setAiLoading(true);
    setAiResult(null);
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const data = await agentsApi.chat('cmo', {
        message: prompt,
        sessionId: user.id || 'default',
        userEmail: user.email,
      });
      setAiResult({ text: data.response, provider: data.provider });
    } catch (e) {
      setAiResult({ text: 'Error: ' + e.message, error: true });
    } finally {
      setAiLoading(false);
    }
  }

  const filtered = filter === 'all' ? DEMO_ISSUES : DEMO_ISSUES.filter(i => i.type === filter);
  const critical = DEMO_ISSUES.filter(i => i.type === 'critical').length;
  const warnings = DEMO_ISSUES.filter(i => i.type === 'warning').length;
  const opps = DEMO_ISSUES.filter(i => i.type === 'opportunity').length;

  return (
    <div style={{ display: 'grid', gap: 24, padding: '0 0 40px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: `${color}18`, display: 'grid', placeItems: 'center' }}>
              <Globe size={16} color={color} />
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Website Intelligence</span>
          </div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 6 }}>Website Audit & SEO</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Full-site technical audit, SEO opportunities, keyword research, and speed analysis.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-primary" style={{ background: color, borderColor: color }}
            onClick={() => runAI('I need a comprehensive SEO action plan for a B2B SaaS startup with these issues: missing meta descriptions on 12 pages, page speed 67/100, no schema markup, thin content on 8 pages, DA score 22. Give me a prioritized 90-day SEO sprint with specific tasks, expected impact per task, and tools to use. Make it actionable and specific.')}>
            {aiLoading ? <><RefreshCw size={14} className="spin" /> Generating Plan...</> : <><Sparkles size={14} /> AI Fix-It Plan</>}
          </button>
        </div>
      </div>

      {aiResult && (
        <AIResponsePanel result={aiResult} agentName="SEO Intelligence" agentColor={color} onClose={() => setAiResult(null)} />
      )}

      {/* Score Hero */}
      <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 24, background: 'var(--surface-1)', border: '1px solid var(--border-color)', borderRadius: 20, padding: 24, alignItems: 'center' }}>
        <div style={{ textAlign: 'center', minWidth: 140 }}>
          <div style={{
            width: 120, height: 120, borderRadius: '50%', margin: '0 auto 12px',
            background: `conic-gradient(${SCORE_COLOR(DEMO_SITE.score)} 0% ${DEMO_SITE.score}%, var(--border-color) ${DEMO_SITE.score}% 100%)`,
            display: 'grid', placeItems: 'center', position: 'relative',
          }}>
            <div style={{ width: 92, height: 92, borderRadius: '50%', background: 'var(--surface-1)', display: 'grid', placeItems: 'center' }}>
              <div>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: SCORE_COLOR(DEMO_SITE.score), lineHeight: 1 }}>{DEMO_SITE.score}</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textAlign: 'center' }}>/ 100</div>
              </div>
            </div>
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.85rem', color: SCORE_COLOR(DEMO_SITE.score) }}>
            {DEMO_SITE.score >= 80 ? 'Excellent' : DEMO_SITE.score >= 60 ? 'Needs Work' : 'Critical'}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Overall Score</div>
        </div>

        <div>
          <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: 4 }}>{DEMO_SITE.name}</div>
          <a href={DEMO_SITE.url} target="_blank" rel="noreferrer" style={{ color, fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 16 }}>
            {DEMO_SITE.url} <ArrowUpRight size={11} />
          </a>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            {[
              { label: 'Critical Issues', value: critical, color: '#ef4444', bg: 'rgba(239,68,68,0.08)' },
              { label: 'Warnings', value: warnings, color: '#f59e0b', bg: 'rgba(245,158,11,0.08)' },
              { label: 'Opportunities', value: opps, color: '#10b981', bg: 'rgba(16,185,129,0.08)' },
            ].map(({ label, value, color: c, bg }) => (
              <div key={label} style={{ background: bg, borderRadius: 12, padding: '12px 16px', textAlign: 'center' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: c }}>{value}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {[
          { id: 'issues', label: 'All Issues', icon: AlertTriangle },
          { id: 'keywords', label: 'Keywords', icon: Search },
          { id: 'speed', label: 'Speed', icon: Zap },
        ].map(({ id, label, icon: Icon }) => (
          <button key={id} className={`tab-btn ${activeTab === id ? 'active' : ''}`} onClick={() => setActiveTab(id)}>
            <Icon size={14} style={{ marginRight: 6 }} />{label}
          </button>
        ))}
      </div>

      {/* Issues Tab */}
      {activeTab === 'issues' && (
        <div style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            {['all', 'critical', 'warning', 'opportunity'].map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{
                padding: '5px 14px', borderRadius: 20, fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', border: '1px solid',
                background: filter === f ? (f === 'all' ? color : TYPE_CONFIG[f]?.color || color) : 'transparent',
                borderColor: filter === f ? 'transparent' : 'var(--border-color)',
                color: filter === f ? 'white' : 'var(--text-muted)',
                transition: 'all 0.15s',
              }}>{f === 'all' ? `All (${DEMO_ISSUES.length})` : `${TYPE_CONFIG[f]?.label} (${DEMO_ISSUES.filter(i => i.type === f).length})`}</button>
            ))}
          </div>
          {filtered.map((issue, i) => {
            const cfg = TYPE_CONFIG[issue.type];
            const Icon = cfg.icon;
            return (
              <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                style={{ background: cfg.bg, border: `1px solid ${cfg.border}`, borderRadius: 16, padding: 20 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: `${cfg.color}15`, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <Icon size={16} color={cfg.color} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{issue.title}</span>
                      <span style={{ padding: '2px 8px', borderRadius: 8, fontSize: '0.68rem', fontWeight: 600, background: `${cfg.color}15`, color: cfg.color }}>{issue.category}</span>
                      <span style={{ marginLeft: 'auto', padding: '2px 10px', borderRadius: 20, background: `${cfg.color}10`, color: cfg.color, fontSize: '0.72rem', fontWeight: 700 }}>{issue.impact}</span>
                    </div>
                    <p style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', margin: '0 0 8px', lineHeight: 1.5 }}>{issue.detail}</p>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, padding: '8px 12px', background: 'rgba(255,255,255,0.04)', borderRadius: 8 }}>
                      <CheckCircle2 size={13} color="#10b981" style={{ marginTop: 2, flexShrink: 0 }} />
                      <span style={{ fontSize: '0.8rem', color: '#10b981' }}><strong>Fix:</strong> {issue.fix}</span>
                    </div>
                  </div>
                  <button onClick={() => runAI(`I have an SEO/website issue: "${issue.title}". Details: ${issue.detail}. Recommended fix: ${issue.fix}. Write me a step-by-step implementation guide with code examples where applicable. Make it ready to hand off to a developer or implement myself.`)}
                    style={{ background: 'none', border: `1px solid ${cfg.color}40`, borderRadius: 8, padding: '5px 12px', fontSize: '0.75rem', color: cfg.color, cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0 }}>
                    Fix with AI
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Keywords Tab */}
      {activeTab === 'keywords' && (
        <div style={{ display: 'grid', gap: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontWeight: 700, marginBottom: 4 }}>High-Opportunity Keywords</h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Untapped keywords your competitors aren't ranking for — immediate wins available.</p>
            </div>
            <button className="btn btn-primary" style={{ background: color, borderColor: color }}
              onClick={() => runAI('I need an SEO content strategy for a B2B SaaS AI platform. Top keyword opportunities: "AI marketing automation" (2400/mo, KD38), "automated CMO software" (880/mo, KD24), "AI C-Suite platform" (590/mo, KD18). For each keyword, write: (1) content angle that beats competitors, (2) target word count, (3) key sections to include, (4) internal link structure. Make it a complete content brief.')}>
              <Sparkles size={14} /> Content Strategy
            </button>
          </div>
          <div style={{ background: 'var(--surface-1)', border: '1px solid var(--border-color)', borderRadius: 18, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                  {['Keyword', 'Volume/mo', 'Difficulty', 'Intent', 'Opportunity', 'Action'].map(h => (
                    <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {DEMO_KEYWORDS.map((kw, i) => (
                  <motion.tr key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                    style={{ borderBottom: '1px solid var(--border-color)', transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '14px 20px', fontWeight: 600, fontSize: '0.88rem' }}>{kw.keyword}</td>
                    <td style={{ padding: '14px 20px', fontWeight: 700, color }}>{kw.volume.toLocaleString()}</td>
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div style={{ flex: 1, height: 5, borderRadius: 3, background: 'var(--border-color)', overflow: 'hidden', maxWidth: 60 }}>
                          <div style={{ width: `${kw.kd}%`, height: '100%', borderRadius: 3, background: kw.kd > 50 ? '#ef4444' : kw.kd > 30 ? '#f59e0b' : '#10b981' }} />
                        </div>
                        <span style={{ fontSize: '0.78rem', color: kw.kd > 50 ? '#ef4444' : kw.kd > 30 ? '#f59e0b' : '#10b981', fontWeight: 600 }}>{kw.kd}</span>
                      </div>
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: '0.72rem', fontWeight: 600, background: 'var(--surface-2)', color: 'var(--text-secondary)' }}>{kw.intent}</span>
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: '0.72rem', fontWeight: 700, background: kw.opportunity === 'high' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)', color: kw.opportunity === 'high' ? '#10b981' : '#f59e0b' }}>
                        {kw.opportunity === 'high' ? '🔥 High' : '⚡ Medium'}
                      </span>
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <button onClick={() => runAI(`Write a complete SEO-optimized blog post outline for the keyword "${kw.keyword}" (${kw.volume}/mo searches, KD ${kw.kd}). Include: title, meta description, H1-H3 structure, key points per section, word count target, CTA, and internal linking suggestions. Make it rank-worthy.`)}
                        style={{ background: 'none', border: `1px solid ${color}40`, borderRadius: 8, padding: '4px 12px', fontSize: '0.75rem', color, cursor: 'pointer' }}>
                        Write Content
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Speed Tab */}
      {activeTab === 'speed' && (
        <div style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
            {DEMO_SPEED.map((metric, i) => (
              <motion.div key={i} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.06 }}
                style={{ background: 'var(--surface-1)', border: '1px solid var(--border-color)', borderRadius: 16, padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>{metric.metric}</span>
                  <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 700,
                    background: metric.status === 'good' ? 'rgba(16,185,129,0.1)' : metric.status === 'poor' ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)',
                    color: metric.status === 'good' ? '#10b981' : metric.status === 'poor' ? '#ef4444' : '#f59e0b',
                  }}>{metric.status === 'good' ? 'Good' : metric.status === 'poor' ? 'Poor' : 'Improve'}</span>
                </div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: SCORE_COLOR(metric.score), marginBottom: 8 }}>{metric.value}</div>
                <div style={{ height: 6, borderRadius: 3, background: 'var(--border-color)', overflow: 'hidden' }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: `${metric.score}%` }} transition={{ duration: 0.8, delay: i * 0.1 }}
                    style={{ height: '100%', borderRadius: 3, background: SCORE_COLOR(metric.score) }} />
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 4, textAlign: 'right' }}>Score: {metric.score}/100</div>
              </motion.div>
            ))}
          </div>
          <div style={{ background: 'var(--surface-1)', border: '1px solid var(--border-color)', borderRadius: 16, padding: 20 }}>
            <button className="btn btn-primary" style={{ background: color, borderColor: color, width: '100%' }}
              onClick={() => runAI('My website has performance issues: LCP 4.2s (target <2.5s), TBT 340ms, Speed Index 3.1s, TTI 5.4s. It\'s a React/Vite SaaS website. Give me a specific performance optimization checklist with code examples: image optimization, code splitting, lazy loading, caching headers, and CDN configuration. Prioritize highest-impact changes first.')}>
              <Zap size={14} /> Generate Performance Fix Plan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
