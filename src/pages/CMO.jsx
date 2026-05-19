import React, { useState } from 'react';
import AIResponsePanel from '../components/AIResponsePanel';
import MarkdownResponse from '../components/MarkdownResponse';
import { motion } from 'framer-motion';
import {
  Megaphone, TrendingUp, FileText, Search, CalendarDays,
  Mail, BarChart3, Target, Sparkles, Globe, Zap,
  ArrowUpRight, ChevronRight, RefreshCw, Users, Eye,
  MousePointer, DollarSign, Hash, Image, Video,
  CheckCircle2, Clock, AlertCircle, Play, Plus
} from 'lucide-react';
import { useAgentStore, AGENT_TYPES } from '../lib/agentStore';
import { agents as agentsApi, content as contentApi, seo as seoApi, social as socialApi } from '../lib/api.js';
import { Link } from 'react-router-dom';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line
} from 'recharts';

const pv = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  exit: { opacity: 0, y: -10 },
};

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899'];

const trafficData = [
  { month: 'Dec', organic: 1100, paid: 380, social: 290 },
  { month: 'Jan', organic: 1450, paid: 420, social: 340 },
  { month: 'Feb', organic: 1820, paid: 390, social: 410 },
  { month: 'Mar', organic: 2240, paid: 510, social: 480 },
  { month: 'Apr', organic: 2790, paid: 640, social: 560 },
  { month: 'May', organic: 3410, paid: 790, social: 720 },
];

const channelData = [
  { name: 'Organic', value: 38, color: '#3b82f6' },
  { name: 'Paid', value: 22, color: '#8b5cf6' },
  { name: 'Social', value: 20, color: '#10b981' },
  { name: 'Email', value: 14, color: '#f59e0b' },
  { name: 'Direct', value: 6, color: '#ec4899' },
];

const contentPipeline = [
  { title: '5 Ways AI Is Replacing Traditional CMOs', type: 'Blog', status: 'published', channel: 'SEO', date: 'May 17', perf: '3.2K views' },
  { title: 'Q2 2026 Marketing Benchmark Report', type: 'Report', status: 'in-review', channel: 'LinkedIn', date: 'May 20', perf: null },
  { title: 'How to Build a $1M ARR Content Engine', type: 'Blog', status: 'generating', channel: 'SEO', date: 'May 22', perf: null },
  { title: 'Summer Campaign — Ad Creative Set', type: 'Ads', status: 'draft', channel: 'Google', date: 'May 25', perf: null },
  { title: 'Founder Story: AI CMO in 30 Days', type: 'Video', status: 'scheduled', channel: 'YouTube', date: 'May 28', perf: null },
];

const campaignMetrics = [
  { name: 'Summer Launch', status: 'active', spend: '$2,400', cpc: '$0.82', ctr: '4.3%', conversions: 124, roas: '4.1x', color: '#10b981' },
  { name: 'Brand Awareness', status: 'active', spend: '$1,800', cpc: '$1.10', ctr: '2.8%', conversions: 78, roas: '2.9x', color: '#3b82f6' },
  { name: 'Retargeting', status: 'paused', spend: '$900', cpc: '$0.64', ctr: '6.1%', conversions: 201, roas: '7.2x', color: '#f59e0b' },
];

const seoKeywords = [
  { keyword: 'AI marketing automation', volume: 2400, pos: 4, change: +2, difficulty: 38 },
  { keyword: 'automated CMO software', volume: 880, pos: 2, change: +5, difficulty: 24 },
  { keyword: 'AI sales pipeline tool', volume: 1200, pos: 7, change: -1, difficulty: 31 },
  { keyword: 'startup marketing AI', volume: 1900, pos: 11, change: +3, difficulty: 42 },
  { keyword: 'CMO AI assistant 2026', volume: 640, pos: 1, change: 0, difficulty: 18 },
];

const statusStyle = {
  published: { bg: '#dcfce7', color: '#15803d', label: 'Published' },
  scheduled: { bg: '#dbeafe', color: '#1d4ed8', label: 'Scheduled' },
  generating: { bg: '#f3e8ff', color: '#6d28d9', label: 'Generating' },
  'in-review': { bg: '#fef3c7', color: '#b45309', label: 'In Review' },
  draft: { bg: '#f1f5f9', color: '#475569', label: 'Draft' },
};

export default function CMO() {
  const { agents } = useAgentStore();
  const agentConfig = AGENT_TYPES.CMO;
  const agentData = agents.cmo;

  const [activeTab, setActiveTab] = useState('overview');
  const [aiLoading, setAiLoading] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [chatInput, setChatInput] = useState('');
  const [contentGenLoading, setContentGenLoading] = useState(false);
  const [contentResult, setContentResult] = useState(null);
  const [calendarLoading, setCalendarLoading] = useState(false);
  const [calendarResult, setCalendarResult] = useState(null);

  async function askCMO(action, prompt) {
    setAiLoading(action);
    setAiResult(null);
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const data = await agentsApi.chat('cmo', {
        message: prompt,
        sessionId: user.id || 'default',
        userEmail: user.email,
      });
      setAiResult({ action, text: data.response, provider: data.provider });
    } catch (err) {
      setAiResult({ action, text: 'Error: ' + err.message, error: true });
    } finally {
      setAiLoading(null);
    }
  }

  async function generateContent() {
    setContentGenLoading(true);
    setContentResult(null);
    try {
      const stored = (() => { try { return JSON.parse(localStorage.getItem('cmo-strategy') || '{}'); } catch { return {}; } })();
      const data = await contentApi.ideas({
        businessType: stored.businessType || 'SaaS startup',
        audience: stored.targetAudience || 'startup founders and marketing leaders',
        topic: 'AI marketing automation trends 2026',
        count: 5,
      });
      setContentResult(data.ideas || data);
    } catch (err) {
      setContentResult('Error: ' + err.message);
    } finally {
      setContentGenLoading(false);
    }
  }

  async function generateCalendar() {
    setCalendarLoading(true);
    setCalendarResult(null);
    try {
      const stored = (() => { try { return JSON.parse(localStorage.getItem('cmo-strategy') || '{}'); } catch { return {}; } })();
      const data = await socialApi.calendar({
        businessName: stored.businessName || 'Cortex',
        businessType: stored.businessType || 'SaaS',
        audience: 'startup founders',
        tone: 'thought leadership',
        days: 14,
      });
      setCalendarResult(data.calendar || data);
    } catch (err) {
      setCalendarResult('Error: ' + err.message);
    } finally {
      setCalendarLoading(false);
    }
  }

  const kpis = [
    { label: 'Monthly Organic Traffic', value: '3,410', change: '+34%', color: agentConfig.color, icon: TrendingUp },
    { label: 'Leads Generated', value: '284', change: '+18% MoM', color: '#10b981', icon: Target },
    { label: 'Content Published', value: '12', change: '3 queued', color: '#8b5cf6', icon: FileText },
    { label: 'Blended ROAS', value: '4.1x', change: 'Across 3 campaigns', color: '#f59e0b', icon: DollarSign },
  ];

  return (
    <motion.div {...pv} className="page-shell">
      {/* Header */}
      <div className="page-header">
        <div className="page-title">
          <div className="eyebrow" style={{ color: agentConfig.color }}>
            <Megaphone size={14} style={{ marginRight: 6, display: 'inline' }} />
            Chief Marketing Officer
          </div>
          <h1 className="heading-display">CMO Command Center</h1>
          <p className="lead-copy">Growth engine — brand, content, SEO, campaigns, and analytics under one AI-powered roof.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to="/cmo-intelligence" className="btn btn-secondary" style={{ gap: 6 }}>
            <Globe size={14} /> Intelligence Hub
          </Link>
          <Link to="/campaigns" className="btn btn-primary" style={{ gap: 6, background: agentConfig.color, borderColor: agentConfig.color }}>
            <Megaphone size={14} /> Launch Campaign
          </Link>
        </div>
      </div>

      {/* Agent status bar */}
      <div style={{ display: 'flex', gap: 16, padding: 16, background: 'var(--surface-1)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-color)', alignItems: 'center' }}>
        <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-lg)', background: `linear-gradient(135deg, ${agentConfig.color}, ${agentConfig.color}80)`, display: 'grid', placeItems: 'center', color: 'white', flexShrink: 0 }}>
          <Megaphone size={24} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>CMO Agent is ready</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Monitoring brand, content pipeline, SEO rankings, and 3 live campaigns</div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {agentConfig.capabilities.slice(0, 4).map(cap => (
            <span key={cap} className="badge neutral" style={{ fontSize: '0.7rem' }}>{cap}</span>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {[
          { id: 'overview', label: 'Overview', icon: BarChart3 },
          { id: 'content', label: 'Content Pipeline', icon: FileText },
          { id: 'campaigns', label: 'Campaigns', icon: Megaphone },
          { id: 'seo', label: 'SEO & Keywords', icon: Search },
          { id: 'ask', label: 'Ask CMO', icon: Sparkles },
        ].map(({ id, label, icon: Icon }) => (
          <button key={id} className={`tab-btn ${activeTab === id ? 'active' : ''}`} onClick={() => setActiveTab(id)}>
            <Icon size={14} style={{ marginRight: 6 }} />
            {label}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW TAB ── */}
      {activeTab === 'overview' && (
        <div style={{ display: 'grid', gap: 24 }}>
          {/* KPIs */}
          <div className="stats-grid">
            {kpis.map((kpi, i) => {
              const Icon = kpi.icon;
              return (
                <motion.div key={kpi.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.08 } }} className="kpi-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h3>{kpi.label}</h3>
                    <Icon size={16} color={kpi.color} />
                  </div>
                  <div className="metric" style={{ color: kpi.color }}>{kpi.value}</div>
                  <div className="metric-change up"><ArrowUpRight size={12} style={{ display: 'inline', marginRight: 3 }} />{kpi.change}</div>
                </motion.div>
              );
            })}
          </div>

          {/* Charts */}
          <div className="charts">
            <div className="chart-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Traffic by Channel</h2>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Last 6 months</p>
                </div>
                <span className="badge success">+34% MoM</span>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={trafficData}>
                  <defs>
                    {['#3b82f6', '#8b5cf6', '#10b981'].map((c, i) => (
                      <linearGradient key={i} id={`cg${i}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={c} stopOpacity={0.3} />
                        <stop offset="95%" stopColor={c} stopOpacity={0} />
                      </linearGradient>
                    ))}
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                  <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: 'var(--surface-1)', border: '1px solid var(--border-color)', borderRadius: 10, fontSize: 12 }} />
                  <Area type="monotone" dataKey="organic" stroke="#3b82f6" fill="url(#cg0)" strokeWidth={2} name="Organic" />
                  <Area type="monotone" dataKey="paid" stroke="#8b5cf6" fill="url(#cg1)" strokeWidth={2} name="Paid" />
                  <Area type="monotone" dataKey="social" stroke="#10b981" fill="url(#cg2)" strokeWidth={2} name="Social" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="chart-panel" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Traffic Mix</h2>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={channelData} cx="50%" cy="50%" innerRadius={44} outerRadius={70} dataKey="value" paddingAngle={3}>
                    {channelData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: 'var(--surface-1)', border: '1px solid var(--border-color)', borderRadius: 10, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {channelData.map(item => (
                  <div key={item.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 10, height: 10, borderRadius: '50%', background: item.color }} />
                      <span style={{ color: 'var(--text-secondary)' }}>{item.name}</span>
                    </div>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* AI Insight */}
          <div className="insight-card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: `${agentConfig.color}18`, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
              <Sparkles size={16} color={agentConfig.color} />
            </div>
            <div style={{ flex: 1 }}>
              <div className="insight-label">CMO AI Insight</div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
                Organic is outperforming paid by <strong style={{ color: agentConfig.color }}>2.8×</strong> on conversion rate. Recommend shifting 20% of paid budget to content acceleration — projected +$42K revenue/month.
              </div>
            </div>
            <button onClick={() => askCMO('insight', 'Give me 3 specific actions to grow organic traffic by 50% in 90 days')} className="btn btn-secondary btn-sm" style={{ flexShrink: 0 }} disabled={aiLoading === 'insight'}>
              {aiLoading === 'insight' ? <RefreshCw size={12} className="spin" /> : 'Deep Dive'} <ChevronRight size={12} />
            </button>
          </div>

          {/* Quick actions */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {[
              { label: 'Generate Content Ideas', icon: FileText, action: () => setActiveTab('content'), color: '#8b5cf6' },
              { label: 'Create Social Calendar', icon: CalendarDays, action: generateCalendar, color: '#10b981', loading: calendarLoading },
              { label: 'Run SEO Audit', icon: Search, action: () => setActiveTab('seo'), color: agentConfig.color },
              { label: 'Build Email Campaign', icon: Mail, action: () => setActiveTab('ask'), color: '#f59e0b' },
            ].map((qa, i) => {
              const Icon = qa.icon;
              return (
                <motion.button key={i} whileHover={{ y: -2 }} onClick={qa.action} className="card card-hover" disabled={qa.loading}
                  style={{ padding: 20, cursor: 'pointer', border: 'none', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 12, background: 'var(--surface-1)' }}>
                  <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: `${qa.color}18`, display: 'grid', placeItems: 'center' }}>
                    {qa.loading ? <RefreshCw size={18} color={qa.color} className="spin" /> : <Icon size={18} color={qa.color} />}
                  </div>
                  <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>{qa.label}</span>
                </motion.button>
              );
            })}
          </div>

          {/* Calendar result */}
          {calendarResult && (
            <div style={{ padding: '16px 20px', background: `${agentConfig.color}08`, border: `1px solid ${agentConfig.color}30`, borderRadius: 'var(--radius-lg)' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: agentConfig.color, marginBottom: 10 }}>📅 14-Day Social Calendar Generated</div>
              {Array.isArray(calendarResult) ? (
                <div style={{ display: 'grid', gap: 8 }}>
                  {calendarResult.slice(0, 5).map((item, i) => (
                    <div key={i} style={{ padding: '10px 14px', background: 'var(--surface-1)', borderRadius: 8, fontSize: '0.85rem', display: 'flex', gap: 12 }}>
                      <span style={{ fontWeight: 600, color: agentConfig.color, minWidth: 60 }}>Day {item.day}</span>
                      <span style={{ color: 'var(--text-secondary)' }}>{item.content}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <MarkdownResponse text={typeof calendarResult === 'string' ? calendarResult : JSON.stringify(calendarResult, null, 2)} color={agentConfig.color} />
              )}
              <Link to="/social" className="btn btn-secondary btn-sm" style={{ marginTop: 12, display: 'inline-flex', gap: 6 }}>
                View Full Calendar <ArrowUpRight size={12} />
              </Link>
            </div>
          )}
        </div>
      )}

      {/* ── CONTENT PIPELINE TAB ── */}
      {activeTab === 'content' && (
        <div style={{ display: 'grid', gap: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Content Pipeline</h2>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={generateContent} disabled={contentGenLoading} className="btn btn-primary" style={{ gap: 6, background: agentConfig.color, borderColor: agentConfig.color }}>
                {contentGenLoading ? <><RefreshCw size={14} className="spin" /> Generating...</> : <><Sparkles size={14} /> Generate Ideas</>}
              </button>
              <Link to="/content" className="btn btn-secondary" style={{ gap: 6 }}>
                <FileText size={14} /> Content Factory
              </Link>
            </div>
          </div>

          {contentResult && (
            <AIResponsePanel
              result={{ text: typeof contentResult === 'string' ? contentResult : JSON.stringify(contentResult, null, 2), provider: 'gemini' }}
              agentName="CMO Agent"
              agentColor={agentConfig.color}
              onClose={() => setContentResult(null)}
            />
          )}

          <div className="section-card" style={{ padding: 0, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                  {['Title', 'Type', 'Channel', 'Date', 'Status', 'Performance'].map(col => (
                    <th key={col} style={{ padding: '14px 20px', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {contentPipeline.map((item, i) => {
                  const s = statusStyle[item.status];
                  return (
                    <tr key={i} style={{ borderBottom: i < contentPipeline.length - 1 ? '1px solid var(--border-color)' : 'none' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-hover)'}
                      onMouseLeave={e => e.currentTarget.style.background = ''}>
                      <td style={{ padding: '14px 20px', fontWeight: 500, fontSize: '0.875rem', color: 'var(--text-primary)', maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.title}</td>
                      <td style={{ padding: '14px 20px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{item.type}</td>
                      <td style={{ padding: '14px 20px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{item.channel}</td>
                      <td style={{ padding: '14px 20px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{item.date}</td>
                      <td style={{ padding: '14px 20px' }}>
                        <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: 20, background: s.bg, color: s.color, fontSize: '0.72rem', fontWeight: 600 }}>{s.label}</span>
                      </td>
                      <td style={{ padding: '14px 20px', fontSize: '0.8rem', color: item.perf ? '#10b981' : 'var(--text-muted)' }}>{item.perf || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
            {[
              { label: 'Blog Posts', count: 8, icon: FileText, color: '#8b5cf6' },
              { label: 'Social Posts', count: 24, icon: Hash, color: '#10b981' },
              { label: 'Video Scripts', count: 3, icon: Video, color: '#f59e0b' },
              { label: 'Ad Creatives', count: 12, icon: Image, color: agentConfig.color },
              { label: 'Email Sequences', count: 4, icon: Mail, color: '#ec4899' },
              { label: 'Landing Pages', count: 2, icon: Globe, color: '#06b6d4' },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} className="kpi-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '0.85rem' }}>{item.label}</h3>
                    <Icon size={16} color={item.color} />
                  </div>
                  <div className="metric" style={{ fontSize: '1.8rem', color: item.color }}>{item.count}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>This month</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── CAMPAIGNS TAB ── */}
      {activeTab === 'campaigns' && (
        <div style={{ display: 'grid', gap: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Active Campaigns</h2>
            <Link to="/campaigns" className="btn btn-primary" style={{ gap: 6, background: agentConfig.color, borderColor: agentConfig.color }}>
              <Plus size={14} /> New Campaign
            </Link>
          </div>

          {campaignMetrics.map((camp, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.07 } }} className="card" style={{ padding: 24, borderLeft: `4px solid ${camp.color}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>{camp.name}</h3>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Google Ads · Meta Ads</span>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <span className={`badge ${camp.status === 'active' ? 'success' : 'warning'}`}>{camp.status === 'active' ? '● Active' : '⏸ Paused'}</span>
                  <button className="btn btn-ghost btn-sm">Edit</button>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16 }}>
                {[
                  { label: 'Spend', value: camp.spend },
                  { label: 'CPC', value: camp.cpc },
                  { label: 'CTR', value: camp.ctr },
                  { label: 'Conversions', value: camp.conversions },
                  { label: 'ROAS', value: camp.roas, highlight: true },
                ].map((m, j) => (
                  <div key={j}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{m.label}</div>
                    <div style={{ fontWeight: 700, fontSize: '1rem', color: m.highlight ? camp.color : 'var(--text-primary)' }}>{m.value}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}

          <div className="insight-card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Sparkles size={18} color={agentConfig.color} />
            <div style={{ flex: 1, fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
              <strong style={{ color: agentConfig.color }}>Retargeting campaign</strong> shows 7.2× ROAS — 2.4× higher than brand awareness. Recommend increasing daily budget from $30 to $80 for projected +$14K/mo revenue.
            </div>
            <button onClick={() => askCMO('campaign', 'Analyze my campaign performance and give me a detailed optimization plan with specific budget allocations')} disabled={aiLoading === 'campaign'} className="btn btn-secondary btn-sm" style={{ flexShrink: 0 }}>
              {aiLoading === 'campaign' ? <RefreshCw size={12} className="spin" /> : 'Optimize'} <ChevronRight size={12} />
            </button>
          </div>
        </div>
      )}

      {/* ── SEO TAB ── */}
      {activeTab === 'seo' && (
        <div style={{ display: 'grid', gap: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>SEO Command</h2>
            <Link to="/seo" className="btn btn-primary" style={{ gap: 6, background: agentConfig.color, borderColor: agentConfig.color }}>
              <Search size={14} /> Full SEO Audit
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
            {[
              { label: 'Domain Authority', value: '38', change: '+4 this month', color: agentConfig.color },
              { label: 'Keywords Ranked', value: '247', change: '+31 new', color: '#10b981' },
              { label: 'Top 3 Positions', value: '18', change: '+5 vs last month', color: '#8b5cf6' },
              { label: 'Backlinks', value: '1,240', change: '+89 this month', color: '#f59e0b' },
            ].map((stat, i) => (
              <div key={i} className="kpi-card">
                <h3 style={{ fontSize: '0.85rem' }}>{stat.label}</h3>
                <div className="metric" style={{ color: stat.color, fontSize: '1.8rem' }}>{stat.value}</div>
                <div className="metric-change up"><ArrowUpRight size={11} style={{ display: 'inline', marginRight: 2 }} />{stat.change}</div>
              </div>
            ))}
          </div>

          <div className="section-card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-color)' }}>
              <h3 style={{ fontWeight: 700, fontSize: '0.95rem' }}>Top Keyword Opportunities</h3>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--surface-2)' }}>
                  {['Keyword', 'Monthly Volume', 'Position', 'Change', 'Difficulty'].map(col => (
                    <th key={col} style={{ padding: '12px 20px', textAlign: 'left', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {seoKeywords.map((kw, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border-color)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-hover)'}
                    onMouseLeave={e => e.currentTarget.style.background = ''}>
                    <td style={{ padding: '14px 20px', fontWeight: 500, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{kw.keyword}</td>
                    <td style={{ padding: '14px 20px', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{kw.volume.toLocaleString()}</td>
                    <td style={{ padding: '14px 20px' }}>
                      <span style={{ fontWeight: 700, color: kw.pos <= 3 ? '#10b981' : kw.pos <= 10 ? agentConfig.color : 'var(--text-muted)', fontSize: '0.9rem' }}>#{kw.pos}</span>
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <span style={{ color: kw.change > 0 ? '#10b981' : kw.change < 0 ? '#ef4444' : 'var(--text-muted)', fontWeight: 600, fontSize: '0.85rem' }}>
                        {kw.change > 0 ? `▲ +${kw.change}` : kw.change < 0 ? `▼ ${kw.change}` : '—'}
                      </span>
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ flex: 1, height: 6, background: 'var(--surface-3)', borderRadius: 3 }}>
                          <div style={{ width: `${kw.difficulty}%`, height: '100%', background: kw.difficulty < 30 ? '#10b981' : kw.difficulty < 50 ? '#f59e0b' : '#ef4444', borderRadius: 3 }} />
                        </div>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', minWidth: 24 }}>{kw.difficulty}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── ASK CMO TAB ── */}
      {activeTab === 'ask' && (
        <div style={{ display: 'grid', gap: 20 }}>
          <div className="section-card" style={{ background: `linear-gradient(135deg, ${agentConfig.color}06, transparent)` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-lg)', background: agentConfig.color, display: 'grid', placeItems: 'center', color: 'white' }}>
                <Sparkles size={22} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Ask Your CMO</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Real-time marketing intelligence from your AI Chief Marketing Officer</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <input type="text" className="input-field" placeholder="e.g. Write a product launch email for our new AI feature..." value={chatInput}
                onChange={e => setChatInput(e.target.value)} onKeyPress={e => e.key === 'Enter' && chatInput.trim() && askCMO('chat', chatInput)} style={{ flex: 1 }} />
              <button className="btn btn-primary" onClick={() => chatInput.trim() && askCMO('chat', chatInput)}
                disabled={aiLoading === 'chat' || !chatInput.trim()} style={{ background: agentConfig.color, borderColor: agentConfig.color, minWidth: 120 }}>
                {aiLoading === 'chat' ? <><RefreshCw size={14} className="spin" /> Thinking...</> : <><Zap size={14} /> Ask</>}
              </button>
            </div>
          </div>

          {aiResult && (
            <AIResponsePanel
              result={aiResult}
              agentName="CMO Agent"
              agentColor={agentConfig.color}
              onClose={() => setAiResult(null)}
            />
          )}

          {/* Quick Prompt Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
            {[
              { label: '30-Day Social Calendar', prompt: 'Generate a detailed 30-day social media calendar for a B2B SaaS startup targeting startup founders. Include post types, copy hooks, hashtags, and best posting times.', icon: CalendarDays },
              { label: 'Email Welcome Sequence', prompt: 'Write a 5-email onboarding sequence for new SaaS users. Make it value-driven with specific tips. Tone: helpful and expert.', icon: Mail },
              { label: 'Competitor Gap Analysis', prompt: 'Analyze the marketing gaps between our AI platform and HubSpot/Salesforce. What content and messaging are they missing? Where can we win?', icon: Target },
              { label: 'SEO Content Brief', prompt: 'Create a detailed SEO content brief for the keyword "AI marketing automation 2026". Include target angle, headings, word count, internal links, and competitor differentiation.', icon: Search },
              { label: 'Ad Copy — 3 Variants', prompt: 'Write 3 high-converting Google ad copy variants for an AI C-Suite platform targeting startup founders. Each: headline, description, CTA. Include urgency and benefit-focused messaging.', icon: Megaphone },
              { label: 'Q2 Marketing Report', prompt: 'Generate a comprehensive Q2 2026 marketing performance report including traffic analysis, lead attribution, campaign ROAS, content ROI, and Q3 recommendations.', icon: BarChart3 },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.button key={i} whileHover={{ y: -2 }} onClick={() => askCMO('quick', item.prompt)} disabled={!!aiLoading}
                  className="card card-hover" style={{ padding: 20, cursor: 'pointer', border: 'none', textAlign: 'left', display: 'flex', gap: 14, alignItems: 'flex-start', background: 'var(--surface-1)' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-md)', background: `${agentConfig.color}15`, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    {aiLoading === 'quick' ? <RefreshCw size={16} color={agentConfig.color} className="spin" /> : <Icon size={16} color={agentConfig.color} />}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: 4 }}>{item.label}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{item.prompt.slice(0, 90)}...</div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
}
