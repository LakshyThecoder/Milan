import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe, TrendingUp, TrendingDown, Search, Zap, Target, BarChart3,
  ArrowUpRight, ArrowDownRight, AlertTriangle, CheckCircle2, Sparkles,
  RefreshCw, ExternalLink, Shield, Eye, Clock, Users, Star, FileText
} from 'lucide-react';
import { agents as agentsApi } from '../lib/api.js';
import AIResponsePanel from '../components/AIResponsePanel';

/* ── Demo data ─────────────────────────────────────────────── */
const DEMO_COMPETITORS = [
  {
    name: 'HubSpot', url: 'hubspot.com', logo: '🟠',
    trafficM: 12.4, trafficChange: +8.2, daScore: 92, keywords: 847000,
    monthlyVisits: '12.4M', topChannel: 'Organic (54%)',
    strengths: ['Massive SEO moat', 'Free tier viral loop', 'App marketplace'],
    weaknesses: ['Expensive at scale', 'Complex UI', 'No AI-native features'],
    recentContent: ['HubSpot AI Assistant Launch', 'State of Marketing 2026 Report', '5 CRM Trends Guide'],
    techStack: ['React', 'Ruby on Rails', 'PostgreSQL', 'AWS'],
    adSpend: '$2.1M/mo', backlinks: '4.2M',
    threat: 'high', score: 34,
  },
  {
    name: 'Salesforce', url: 'salesforce.com', logo: '🔵',
    trafficM: 8.7, trafficChange: +3.1, daScore: 95, keywords: 620000,
    monthlyVisits: '8.7M', topChannel: 'Direct (41%)',
    strengths: ['Enterprise brand', 'Einstein AI', 'Partner ecosystem'],
    weaknesses: ['High cost', 'Long implementation', 'Overkill for SMBs'],
    recentContent: ['Salesforce Einstein GPT', 'Trailhead Updates', 'Dreamforce 2026 Recap'],
    techStack: ['Java', 'Apex', 'PostgreSQL', 'Heroku'],
    adSpend: '$4.8M/mo', backlinks: '9.1M',
    threat: 'medium', score: 28,
  },
  {
    name: 'Pipedrive', url: 'pipedrive.com', logo: '🟢',
    trafficM: 2.1, trafficChange: -1.4, daScore: 78, keywords: 185000,
    monthlyVisits: '2.1M', topChannel: 'Organic (61%)',
    strengths: ['Simple pipeline UX', 'SMB-focused', 'Good mobile app'],
    weaknesses: ['Limited AI', 'Weak marketing tools', 'No C-Suite view'],
    recentContent: ['Sales Pipeline Best Practices', 'CRM for Startups Guide'],
    techStack: ['React', 'Ruby', 'MySQL', 'GCP'],
    adSpend: '$320K/mo', backlinks: '680K',
    threat: 'low', score: 62,
  },
  {
    name: 'Monday.com', url: 'monday.com', logo: '🟡',
    trafficM: 3.8, trafficChange: +12.3, daScore: 82, keywords: 220000,
    monthlyVisits: '3.8M', topChannel: 'Paid (38%)',
    strengths: ['Visual dashboards', 'No-code workflows', 'Fast growth'],
    weaknesses: ['Not AI-native', 'No sales AI', 'Limited analytics depth'],
    recentContent: ['Monday AI Launch', 'Project Management 2026', 'Team Productivity Guide'],
    techStack: ['React', 'Node.js', 'MongoDB', 'AWS'],
    adSpend: '$1.2M/mo', backlinks: '1.1M',
    threat: 'medium', score: 51,
  },
];

const DEMO_GAPS = [
  { category: 'AI-Native UX', us: 94, avg: 31, opportunity: 'None of them have AI-first dashboards. This is your unfair advantage.' },
  { category: 'SMB Pricing', us: 88, avg: 42, opportunity: 'HubSpot & Salesforce price out SMBs. Target the $99-299/mo sweet spot.' },
  { category: 'C-Suite Intelligence', us: 96, avg: 8, opportunity: 'Zero competitors offer a unified AI C-Suite. This is your moat.' },
  { category: 'Content Automation', us: 85, avg: 55, opportunity: '47 high-intent keywords competitors ignore. Capture them in 60 days.' },
  { category: 'Setup Speed', us: 92, avg: 24, opportunity: '5-minute onboarding vs 3-week HubSpot implementation. Promote this.' },
];

const THREAT_COLORS = { high: '#ef4444', medium: '#f59e0b', low: '#10b981' };
const THREAT_BG = { high: 'rgba(239,68,68,0.08)', medium: 'rgba(245,158,11,0.08)', low: 'rgba(16,185,129,0.08)' };

export default function CompetitorAnalysis() {
  const [selected, setSelected] = useState(DEMO_COMPETITORS[0]);
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [analysisLoaded, setAnalysisLoaded] = useState(true);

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

  const color = '#8b5cf6';

  return (
    <div style={{ display: 'grid', gap: 24, padding: '0 0 40px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: `${color}18`, display: 'grid', placeItems: 'center' }}>
              <Target size={16} color={color} />
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Competitor Intelligence</span>
          </div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 6 }}>Competitor Analysis</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Real-time competitive intelligence — traffic, gaps, and AI-powered counter-strategies.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-primary" style={{ background: color, borderColor: color }}
            onClick={() => runAI(`I'm launching Cortex, an AI C-Suite platform for startups. My main competitors are HubSpot, Salesforce, Pipedrive, and Monday.com. Analyze the biggest gaps in their offerings and give me a specific go-to-market strategy to attack those gaps and steal their customers. Be specific with messaging, channels, and pricing.`)}>
            {aiLoading ? <><RefreshCw size={14} className="spin" /> Analyzing...</> : <><Sparkles size={14} /> AI Gap Strategy</>}
          </button>
          <button className="btn btn-secondary">
            <ExternalLink size={14} /> Export Report
          </button>
        </div>
      </div>

      {aiResult && (
        <AIResponsePanel result={aiResult} agentName="CMO Intelligence" agentColor={color} onClose={() => setAiResult(null)} />
      )}

      {/* Competitor Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
        {DEMO_COMPETITORS.map((c) => (
          <motion.div key={c.name} whileHover={{ y: -3, transition: { duration: 0.15 } }}
            onClick={() => setSelected(c)}
            style={{
              padding: 20, borderRadius: 16, cursor: 'pointer',
              background: selected.name === c.name ? `${color}10` : 'var(--surface-1)',
              border: `1px solid ${selected.name === c.name ? color + '40' : 'var(--border-color)'}`,
              transition: 'all 0.2s',
            }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: '1.4rem', marginBottom: 4 }}>{c.logo}</div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{c.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{c.url}</div>
              </div>
              <span style={{
                padding: '3px 9px', borderRadius: 20, fontSize: '0.68rem', fontWeight: 700,
                background: THREAT_BG[c.threat], color: THREAT_COLORS[c.threat], textTransform: 'uppercase',
              }}>{c.threat}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
              <div style={{ background: 'var(--surface-2)', borderRadius: 8, padding: '6px 10px' }}>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: 2 }}>Traffic/mo</div>
                <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-primary)' }}>{c.monthlyVisits}</div>
              </div>
              <div style={{ background: 'var(--surface-2)', borderRadius: 8, padding: '6px 10px' }}>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: 2 }}>DA Score</div>
                <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-primary)' }}>{c.daScore}</div>
              </div>
            </div>
            {/* Opportunity score bar */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Our Advantage</span>
                <span style={{ fontSize: '0.68rem', fontWeight: 700, color: c.score > 50 ? '#10b981' : color }}>{c.score}%</span>
              </div>
              <div style={{ height: 5, borderRadius: 3, background: 'var(--border-color)', overflow: 'hidden' }}>
                <motion.div initial={{ width: 0 }} animate={{ width: `${c.score}%` }} transition={{ duration: 0.8, delay: 0.2 }}
                  style={{ height: '100%', borderRadius: 3, background: c.score > 50 ? '#10b981' : color }} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Detail Panel */}
      <AnimatePresence mode="wait">
        <motion.div key={selected.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
          style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

          {/* Left: Profile */}
          <div style={{ background: 'var(--surface-1)', border: '1px solid var(--border-color)', borderRadius: 18, padding: 24, display: 'grid', gap: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ fontSize: '2.5rem' }}>{selected.logo}</div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '1.2rem' }}>{selected.name}</div>
                <a href={`https://${selected.url}`} target="_blank" rel="noreferrer"
                  style={{ color: color, fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                  {selected.url} <ExternalLink size={11} />
                </a>
              </div>
              <div style={{ marginLeft: 'auto', padding: '6px 14px', borderRadius: 20, background: THREAT_BG[selected.threat], color: THREAT_COLORS[selected.threat], fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase' }}>
                {selected.threat} threat
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              {[
                { label: 'Monthly Visits', value: selected.monthlyVisits, icon: Eye },
                { label: 'Keywords', value: (selected.keywords / 1000).toFixed(0) + 'K', icon: Search },
                { label: 'DA Score', value: selected.daScore, icon: Shield },
                { label: 'Ad Spend', value: selected.adSpend, icon: Target },
                { label: 'Backlinks', value: selected.backlinks, icon: Globe },
                { label: 'Top Channel', value: selected.topChannel.split(' ')[0], icon: BarChart3 },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} style={{ background: 'var(--surface-2)', borderRadius: 12, padding: '10px 12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                    <Icon size={11} color="var(--text-muted)" />
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</span>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{value}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#10b981', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <CheckCircle2 size={13} /> Strengths
                </div>
                {selected.strengths.map((s, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 6, marginBottom: 5 }}>
                    <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#10b981', marginTop: 6, flexShrink: 0 }} />
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{s}</span>
                  </div>
                ))}
              </div>
              <div>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#ef4444', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 5 }}>
                  <AlertTriangle size={13} /> Weaknesses
                </div>
                {selected.weaknesses.map((w, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 6, marginBottom: 5 }}>
                    <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#ef4444', marginTop: 6, flexShrink: 0 }} />
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{w}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Recent Content</div>
              {selected.recentContent.map((c, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 0', borderBottom: i < selected.recentContent.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                  <FileText size={13} color="var(--text-muted)" />
                  <span style={{ fontSize: '0.83rem', color: 'var(--text-secondary)' }}>{c}</span>
                </div>
              ))}
            </div>

            <button className="btn btn-primary" style={{ background: color, borderColor: color, width: '100%' }}
              onClick={() => runAI(`Analyze ${selected.name}'s weaknesses: ${selected.weaknesses.join(', ')}. Write a specific attack strategy for Cortex to steal their customers: what messaging to use, which pain points to target, what ads to run, and what content to create to position us as the better alternative. Make it aggressive and tactical.`)}>
              <Zap size={14} /> Generate Counter-Strategy vs {selected.name}
            </button>
          </div>

          {/* Right: Gap Analysis */}
          <div style={{ display: 'grid', gap: 16 }}>
            <div style={{ background: 'var(--surface-1)', border: '1px solid var(--border-color)', borderRadius: 18, padding: 24 }}>
              <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 16 }}>Our Competitive Advantages</h3>
              <div style={{ display: 'grid', gap: 14 }}>
                {DEMO_GAPS.map((gap, i) => (
                  <div key={i}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontSize: '0.83rem', fontWeight: 600 }}>{gap.category}</span>
                      <div style={{ display: 'flex', gap: 12 }}>
                        <span style={{ fontSize: '0.75rem', color, fontWeight: 700 }}>Us: {gap.us}%</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Avg: {gap.avg}%</span>
                      </div>
                    </div>
                    <div style={{ height: 8, borderRadius: 4, background: 'var(--border-color)', position: 'relative', overflow: 'visible', marginBottom: 4 }}>
                      <motion.div initial={{ width: 0 }} animate={{ width: `${gap.avg}%` }} transition={{ duration: 0.7, delay: i * 0.1 }}
                        style={{ height: '100%', borderRadius: 4, background: 'var(--text-muted)', position: 'absolute', opacity: 0.4 }} />
                      <motion.div initial={{ width: 0 }} animate={{ width: `${gap.us}%` }} transition={{ duration: 0.7, delay: i * 0.1 + 0.2 }}
                        style={{ height: '100%', borderRadius: 4, background: `linear-gradient(90deg, ${color}, #06b6d4)`, position: 'absolute' }} />
                    </div>
                    <p style={{ fontSize: '0.75rem', color: '#10b981', margin: 0 }}>{gap.opportunity}</p>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ background: `linear-gradient(135deg, ${color}12, rgba(6,182,212,0.08))`, border: `1px solid ${color}25`, borderRadius: 18, padding: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <Sparkles size={16} color={color} />
                <span style={{ fontWeight: 700, fontSize: '0.88rem', color }}>AI Quick Strikes</span>
              </div>
              <div style={{ display: 'grid', gap: 8 }}>
                {[
                  { label: 'Attack HubSpot pricing', prompt: `Write a battle card comparing Cortex vs HubSpot on pricing and AI features. Target: startup founders paying over $400/mo for HubSpot. Make the case crystal clear.`, icon: '💸' },
                  { label: 'Counter Salesforce', prompt: `Write messaging for startups who are considering Salesforce but it's overkill. Position Cortex as the AI-native alternative that gets them to first $1M without enterprise complexity.`, icon: '⚡' },
                  { label: 'Steal Pipedrive users', prompt: `Pipedrive users want simplicity but feel left behind by AI. Write a migration pitch for Cortex targeting Pipedrive customers: landing page headline, email subject line, and a 3-tweet thread.`, icon: '🎯' },
                  { label: 'Content gap keywords', prompt: `Based on competitor weaknesses in AI-native marketing tools, give me the top 10 SEO keywords none of HubSpot, Salesforce, or Pipedrive are targeting well in 2026. Include search volume estimates and content angle.`, icon: '🔍' },
                ].map(({ label, prompt, icon }) => (
                  <button key={label} onClick={() => runAI(prompt)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
                      background: 'var(--surface-1)', border: '1px solid var(--border-color)', borderRadius: 10,
                      cursor: 'pointer', textAlign: 'left', transition: 'all 0.15s', fontSize: '0.83rem', color: 'var(--text-primary)',
                    }}>
                    <span style={{ fontSize: '1rem' }}>{icon}</span>
                    {label}
                    <ArrowUpRight size={12} color={color} style={{ marginLeft: 'auto' }} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

