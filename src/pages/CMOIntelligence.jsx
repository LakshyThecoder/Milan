import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe, Search, Newspaper, MessageSquare, MapPin, Zap,
  TrendingUp, Target, Users, BarChart2, Calendar, Mail,
  Award, AlertCircle, CheckCircle, Loader2, RefreshCw,
  ChevronDown, ChevronRight, ExternalLink,
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const PHASES = [
  { id: 'scraping',     label: 'Scanning website',           icon: Globe },
  { id: 'pricing',      label: 'Competitor pricing',          icon: Target },
  { id: 'serp',         label: 'SERP analysis',               icon: Search },
  { id: 'intelligence', label: 'News & Reddit signals',       icon: Newspaper },
  { id: 'places',       label: 'Local business intel',        icon: MapPin },
  { id: 'strategy',     label: 'Gemini CMO synthesis',        icon: Zap },
  { id: 'complete',     label: 'Intelligence complete',       icon: CheckCircle },
];

export default function CMOIntelligence() {
  const [audit, setAudit]       = useState(null);
  const [loading, setLoading]   = useState(true);
  const [running, setRunning]   = useState(false);
  const [phases, setPhases]     = useState({});
  const [tab, setTab]           = useState('strategy');
  const [expanded, setExpanded] = useState({});
  const esRef = useRef(null);

  const token = localStorage.getItem('token');

  /* ── Load latest audit on mount ── */
  useEffect(() => {
    loadLatest();
  }, []);

  async function loadLatest() {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/audit/latest`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.audit?.status === 'complete') setAudit(data.audit);
    } catch {}
    setLoading(false);
  }

  /* ── Trigger new audit via SSE ── */
  async function runAudit() {
    /* Fetch business profile first */
    let profile = null;
    try {
      const r = await fetch(`${API}/api/business`, { headers: { Authorization: `Bearer ${token}` } });
      const d = await r.json();
      profile = d.profile;
    } catch {}

    if (!profile) {
      alert('No business profile found. Please complete onboarding first.');
      return;
    }

    setRunning(true);
    setPhases({});
    setAudit(null);

    const body = JSON.stringify({
      description:    profile.description,
      websiteUrl:     profile.websiteUrl,
      businessName:   profile.businessName,
      competitorUrls: profile.competitorUrls || [],
      goals:          profile.goals || [],
      audience:       profile.audience || [],
      industry:       profile.industry || '',
    });

    if (esRef.current) esRef.current.close();

    /* Use fetch + ReadableStream for SSE with auth header */
    const res = await fetch(`${API}/api/audit`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body,
    });

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buf = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const lines = buf.split('\n');
      buf = lines.pop();
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const raw = line.slice(6).trim();
        if (raw === '[DONE]') { setRunning(false); continue; }
        try {
          const msg = JSON.parse(raw);
          if (msg.phase === 'result') {
            setAudit(msg.payload);
          } else {
            setPhases(p => ({ ...p, [msg.phase]: msg.message }));
          }
        } catch {}
      }
    }
    setRunning(false);
  }

  const toggle = (key) => setExpanded(e => ({ ...e, [key]: !e[key] }));

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <Loader2 size={28} color="var(--accent-blue)" style={{ animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1100, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.9rem', letterSpacing: '-0.03em', color: 'var(--text-primary)', marginBottom: 6 }}>
            CMO Intelligence
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Live market intelligence · website scrape · competitor analysis · Gemini strategy synthesis
          </p>
        </div>
        <button
          className="btn btn-primary"
          style={{ gap: 8, opacity: running ? 0.6 : 1 }}
          disabled={running}
          onClick={runAudit}
        >
          {running ? <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> : <RefreshCw size={15} />}
          {running ? 'Running…' : audit ? 'Re-run Audit' : 'Run Intelligence Audit'}
        </button>
      </div>

      {/* Live pipeline progress */}
      <AnimatePresence>
        {running && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            style={{
              background: 'var(--surface-2)', border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-lg)', padding: '20px 24px', marginBottom: 28,
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              {PHASES.map(ph => {
                const Icon = ph.icon;
                const done  = !!phases[ph.id] && ph.id !== 'strategy' && ph.id !== 'complete';
                const active = Object.keys(phases).at(-1) === ph.id;
                return (
                  <div key={ph.id} style={{
                    display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px',
                    borderRadius: 'var(--radius-md)', fontSize: '0.8rem', fontWeight: 600,
                    background: active ? 'rgba(59,130,246,0.12)' : done ? 'rgba(16,185,129,0.08)' : 'var(--surface-3)',
                    border: `1px solid ${active ? 'rgba(59,130,246,0.3)' : done ? 'rgba(16,185,129,0.2)' : 'transparent'}`,
                    color: active ? 'var(--accent-blue)' : done ? 'var(--accent-emerald)' : 'var(--text-muted)',
                  }}>
                    {active
                      ? <Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} />
                      : done ? <CheckCircle size={12} /> : <Icon size={12} />
                    }
                    {ph.label}
                  </div>
                );
              })}
            </div>
            {phases.strategy && (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 12, marginBottom: 0 }}>
                {phases.strategy}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* No audit yet */}
      {!audit && !running && (
        <div style={{
          textAlign: 'center', padding: '80px 40px',
          background: 'var(--surface-2)', borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-color)',
        }}>
          <Zap size={40} color="var(--accent-blue)" style={{ marginBottom: 16 }} />
          <h2 style={{ fontSize: '1.3rem', color: 'var(--text-primary)', marginBottom: 10 }}>No intelligence report yet</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 24 }}>
            Run the full audit to get live website analysis, competitor intelligence, SERP data, Reddit signals and a Gemini-synthesised CMO strategy.
          </p>
          <button className="btn btn-primary btn-lg" style={{ gap: 10 }} onClick={runAudit}>
            <Zap size={16} /> Run Intelligence Audit
          </button>
        </div>
      )}

      {/* Results */}
      {audit && (
        <>
          {/* Tab bar */}
          <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '1px solid var(--border-color)', paddingBottom: 0 }}>
            {[
              { id: 'strategy',    label: 'CMO Strategy',       icon: Zap },
              { id: 'website',     label: 'Website',             icon: Globe },
              { id: 'competitors', label: 'Competitors',         icon: Target },
              { id: 'serp',        label: 'SERP / Keywords',     icon: Search },
              { id: 'signals',     label: 'News & Reddit',       icon: Newspaper },
              { id: 'calendar',    label: 'Content Calendar',    icon: Calendar },
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '10px 16px', fontSize: '0.83rem', fontWeight: 600,
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: tab === t.id ? 'var(--accent-blue)' : 'var(--text-muted)',
                  borderBottom: tab === t.id ? '2px solid var(--accent-blue)' : '2px solid transparent',
                  marginBottom: -1,
                }}
              >
                <t.icon size={13} /> {t.label}
              </button>
            ))}
          </div>

          {/* ── Strategy Tab ── */}
          {tab === 'strategy' && audit.strategy && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <StrategyCard title="Brand Voice" icon={Award}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <Row label="Tone"      value={audit.strategy.brandVoice?.tone} />
                  <Row label="Framework" value={audit.strategy.brandVoice?.messagingFramework} />
                  <TagRow label="Personality" tags={audit.strategy.brandVoice?.personality} color="#6366f1" />
                  <TagRow label="Avoid"       tags={audit.strategy.brandVoice?.avoid}       color="#ef4444" />
                </div>
              </StrategyCard>

              <StrategyCard title="Target Audience" icon={Users}>
                <Row label="Primary"   value={audit.strategy.targetAudience?.primary} />
                <Row label="Secondary" value={audit.strategy.targetAudience?.secondary} />
                <TagRow label="Pain points"    tags={audit.strategy.targetAudience?.painPoints}      color="#f59e0b" />
                <TagRow label="Where to reach" tags={audit.strategy.targetAudience?.watering_holes}  color="#10b981" />
              </StrategyCard>

              <StrategyCard title="30-Day Plan" icon={Calendar} fullWidth>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
                  {['week1','week2','week3','week4'].map(w => (
                    <div key={w}>
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-blue)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                        {w.replace('week','Week ')}
                      </div>
                      {(audit.strategy['30dayPlan']?.[w] || []).map((item, i) => (
                        <div key={i} style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 5, display: 'flex', gap: 6 }}>
                          <span style={{ color: 'var(--accent-blue)', flexShrink: 0 }}>›</span>{item}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </StrategyCard>

              <StrategyCard title="Channel Priority" icon={BarChart2}>
                {(audit.strategy.channelPriority || []).map((c, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10, paddingBottom: 10, borderBottom: i < audit.strategy.channelPriority.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-primary)' }}>{c.channel}</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 2 }}>{c.rationale}</div>
                    </div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-emerald)', whiteSpace: 'nowrap', marginLeft: 10 }}>{c.expectedROI}</span>
                  </div>
                ))}
              </StrategyCard>

              <StrategyCard title="SEO Keywords" icon={Search}>
                <TagRow label="Primary"     tags={audit.strategy.seoKeywords?.primary}     color="#6366f1" />
                <TagRow label="Long-tail"   tags={audit.strategy.seoKeywords?.longTail}     color="#8b5cf6" />
                <TagRow label="Content gap" tags={audit.strategy.seoKeywords?.contentGap}   color="#ec4899" />
              </StrategyCard>

              <StrategyCard title="Quick Wins" icon={Zap}>
                {(audit.strategy.quickWins || []).map((w, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
                    <CheckCircle size={13} color="var(--accent-emerald)" style={{ flexShrink: 0, marginTop: 2 }} />{w}
                  </div>
                ))}
              </StrategyCard>

              <StrategyCard title="North Star" icon={TrendingUp} fullWidth>
                <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-blue)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>North Star Metric</div>
                    <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{audit.strategy.northStarMetric}</div>
                  </div>
                  <div style={{ flex: 2, minWidth: 200 }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-blue)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Unfair Advantage</div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{audit.strategy.unfairAdvantage}</div>
                  </div>
                  <div style={{ flex: 1, minWidth: 120 }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent-blue)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Monthly Goals</div>
                    {Object.entries(audit.strategy.monthlyGoals || {}).map(([k,v]) => (
                      <div key={k} style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 3 }}>
                        <span style={{ textTransform: 'capitalize', fontWeight: 600 }}>{k}:</span> {v}
                      </div>
                    ))}
                  </div>
                </div>
              </StrategyCard>
            </div>
          )}

          {/* ── Website Tab ── */}
          {tab === 'website' && (
            <div style={{ display: 'grid', gap: 16 }}>
              {audit.websiteAnalysis ? (
                <StrategyCard title={`Website: ${audit.websiteAnalysis.title || audit.websiteUrl}`} icon={Globe} fullWidth>
                  <Row label="Description"  value={audit.websiteAnalysis.description} />
                  <Row label="Method"       value={audit.websiteAnalysis.method} />
                  <Row label="Word count"   value={audit.websiteAnalysis.wordCount} />
                  <TagRow label="H1s" tags={audit.websiteAnalysis.h1s} color="#6366f1" />
                  <TagRow label="H2s" tags={audit.websiteAnalysis.h2s?.slice(0,6)} color="#8b5cf6" />
                  <TagRow label="CTAs" tags={audit.websiteAnalysis.ctaButtons} color="#10b981" />
                </StrategyCard>
              ) : (
                <Empty text="No website data — add your website URL in onboarding." />
              )}
            </div>
          )}

          {/* ── Competitors Tab ── */}
          {tab === 'competitors' && (
            <div style={{ display: 'grid', gap: 14 }}>
              {(audit.competitorData || []).length > 0 ? audit.competitorData.map((c, i) => (
                <StrategyCard key={i} title={c.url} icon={Target} fullWidth collapsible expanded={!!expanded[`comp_${i}`]} onToggle={() => toggle(`comp_${i}`)}>
                  <Row label="Title" value={c.title} />
                  <Row label="Description" value={c.description} />
                  <TagRow label="CTAs" tags={c.ctaButtons} color="#10b981" />
                  {c.pricing?.found && <TagRow label="Pricing found" tags={c.pricing.prices} color="#f59e0b" />}
                  {audit.strategy?.competitorWeaknesses?.[c.url] && (
                    <Row label="Weakness (Gemini)" value={audit.strategy.competitorWeaknesses[c.url]} />
                  )}
                </StrategyCard>
              )) : <Empty text="No competitor data. Add competitor URLs in your business profile." />}
            </div>
          )}

          {/* ── SERP Tab ── */}
          {tab === 'serp' && (
            <div style={{ display: 'grid', gap: 16 }}>
              <StrategyCard title="SERP Results" icon={Search} fullWidth>
                {(audit.serpData?.organic || []).slice(0, 8).map((r, i) => (
                  <div key={i} style={{ display: 'flex', gap: 12, marginBottom: 12, paddingBottom: 12, borderBottom: i < 7 ? '1px solid var(--border-color)' : 'none' }}>
                    <span style={{ minWidth: 24, fontWeight: 800, fontSize: '0.85rem', color: 'var(--accent-blue)' }}>#{r.position}</span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)' }}>{r.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--accent-blue)', marginBottom: 2 }}>{r.domain}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{r.snippet}</div>
                    </div>
                  </div>
                ))}
              </StrategyCard>
              {audit.keywordRankings?.length > 0 && (
                <StrategyCard title="Keyword Rankings (your domain)" icon={TrendingUp} fullWidth>
                  {audit.keywordRankings.map((k, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.85rem' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>{k.keyword}</span>
                      <span style={{ fontWeight: 700, color: k.rank === 'Not in top 20' ? 'var(--text-muted)' : 'var(--accent-emerald)' }}>
                        {k.rank === 'Not in top 20' ? '—' : `#${k.rank}`}
                      </span>
                    </div>
                  ))}
                </StrategyCard>
              )}
            </div>
          )}

          {/* ── Signals Tab ── */}
          {tab === 'signals' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <StrategyCard title="News Signals" icon={Newspaper}>
                {(audit.newsSignals || []).map((n, i) => (
                  <div key={i} style={{ marginBottom: 10, paddingBottom: 10, borderBottom: i < audit.newsSignals.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-primary)', lineHeight: 1.4 }}>{n.title}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 3 }}>{n.source} · {n.publishedAt?.slice(0,10)}</div>
                  </div>
                ))}
              </StrategyCard>
              <StrategyCard title="Reddit Signals" icon={MessageSquare}>
                {(audit.redditInsights || []).map((r, i) => (
                  <div key={i} style={{ marginBottom: 10, paddingBottom: 10, borderBottom: i < audit.redditInsights.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.82rem', color: 'var(--text-primary)', lineHeight: 1.4 }}>{r.title}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 3 }}>r/{r.subreddit} · {r.score}↑ · {r.comments} comments</div>
                  </div>
                ))}
              </StrategyCard>
            </div>
          )}

          {/* ── Content Calendar Tab ── */}
          {tab === 'calendar' && (
            <div style={{ display: 'grid', gap: 16 }}>
              <StrategyCard title="Content Calendar Themes" icon={Calendar} fullWidth>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  {(audit.strategy?.contentCalendarThemes || []).map((t, i) => (
                    <span key={i} style={{ padding: '6px 14px', borderRadius: 20, background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)', fontSize: '0.82rem', fontWeight: 600, color: '#a5b4fc' }}>
                      {t}
                    </span>
                  ))}
                </div>
              </StrategyCard>
              <StrategyCard title="Email Sequence Outline" icon={Mail} fullWidth>
                {(audit.strategy?.emailSequenceOutline || []).map((e, i) => (
                  <div key={i} style={{ display: 'flex', gap: 14, marginBottom: 12, alignItems: 'flex-start' }}>
                    <span style={{ minWidth: 24, height: 24, borderRadius: '50%', background: 'rgba(59,130,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem', fontWeight: 800, color: 'var(--accent-blue)', flexShrink: 0 }}>{i+1}</span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-primary)' }}>{e.subject}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>{e.goal}</div>
                    </div>
                  </div>
                ))}
              </StrategyCard>
              <StrategyCard title="Content Pillars" icon={Target} fullWidth>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  {(audit.strategy?.contentPillars || []).map((p, i) => (
                    <span key={i} style={{ padding: '6px 14px', borderRadius: 20, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)', fontSize: '0.82rem', fontWeight: 600, color: '#6ee7b7' }}>
                      {p}
                    </span>
                  ))}
                </div>
              </StrategyCard>
            </div>
          )}

          <div style={{ marginTop: 20, fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'right' }}>
            Report generated: {new Date(audit.generatedAt || audit.completedAt).toLocaleString()}
          </div>
        </>
      )}

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

/* ── Sub-components ── */
function StrategyCard({ title, icon: Icon, children, fullWidth, collapsible, expanded, onToggle }) {
  return (
    <div style={{
      background: 'var(--surface-2)', border: '1px solid var(--border-color)',
      borderRadius: 'var(--radius-lg)', padding: '18px 20px',
      gridColumn: fullWidth ? 'span 2' : 'span 1',
    }}>
      <div
        style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: collapsible && !expanded ? 0 : 14, cursor: collapsible ? 'pointer' : 'default' }}
        onClick={collapsible ? onToggle : undefined}
      >
        {Icon && <Icon size={15} color="var(--accent-blue)" />}
        <span style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-primary)', flex: 1 }}>{title}</span>
        {collapsible && (expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />)}
      </div>
      {(!collapsible || expanded) && children}
    </div>
  );
}

function Row({ label, value }) {
  if (!value) return null;
  return (
    <div style={{ display: 'flex', gap: 8, marginBottom: 6, fontSize: '0.82rem' }}>
      <span style={{ color: 'var(--text-muted)', flexShrink: 0, minWidth: 90 }}>{label}:</span>
      <span style={{ color: 'var(--text-secondary)' }}>{value}</span>
    </div>
  );
}

function TagRow({ label, tags, color }) {
  if (!tags?.length) return null;
  return (
    <div style={{ marginBottom: 8 }}>
      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', marginBottom: 5 }}>{label}</span>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
        {tags.slice(0, 8).map((t, i) => (
          <span key={i} style={{ padding: '3px 10px', borderRadius: 12, background: `${color}18`, border: `1px solid ${color}30`, fontSize: '0.74rem', fontWeight: 600, color }}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

function Empty({ text }) {
  return (
    <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)', fontSize: '0.88rem' }}>
      <AlertCircle size={24} style={{ marginBottom: 10, opacity: 0.5 }} />
      <p>{text}</p>
    </div>
  );
}
