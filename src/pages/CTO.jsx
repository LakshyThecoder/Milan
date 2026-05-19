import React, { useState } from 'react';
import AIResponsePanel from '../components/AIResponsePanel';
import { motion } from 'framer-motion';
import {
  Cpu, Code, Shield, Activity, Server, GitBranch,
  Zap, AlertTriangle, CheckCircle2, Clock, ArrowUpRight,
  ChevronRight, Sparkles, RefreshCw, Terminal, Layers,
  Database, Lock, Globe, TrendingUp, Package, Users,
  Plus, Play, Eye, MoreHorizontal, FileCode
} from 'lucide-react';
import { useAgentStore, AGENT_TYPES } from '../lib/agentStore';
import { agents as agentsApi } from '../lib/api.js';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, LineChart, Line
} from 'recharts';

const pv = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  exit: { opacity: 0, y: -10 },
};

const uptimeData = [
  { time: '00:00', uptime: 100, latency: 42 },
  { time: '04:00', uptime: 100, latency: 38 },
  { time: '08:00', uptime: 99.8, latency: 67 },
  { time: '12:00', uptime: 100, latency: 54 },
  { time: '16:00', uptime: 100, latency: 48 },
  { time: '20:00', uptime: 100, latency: 43 },
  { time: 'Now', uptime: 100, latency: 41 },
];

const deploymentHistory = [
  { version: 'v2.4.1', service: 'API Gateway', status: 'success', time: '2h ago', duration: '1m 24s', author: 'CI/CD Pipeline' },
  { version: 'v2.4.0', service: 'Auth Service', status: 'success', time: '6h ago', duration: '2m 12s', author: 'CI/CD Pipeline' },
  { version: 'v2.3.9', service: 'Agent Engine', status: 'success', time: '1d ago', duration: '3m 05s', author: 'CI/CD Pipeline' },
  { version: 'v2.3.8', service: 'Frontend', status: 'failed', time: '2d ago', duration: '0m 47s', author: 'Manual' },
  { version: 'v2.3.8', service: 'Frontend', status: 'success', time: '2d ago', duration: '1m 58s', author: 'CI/CD Pipeline' },
];

const services = [
  { name: 'API Gateway', status: 'healthy', uptime: '99.97%', latency: '41ms', requests: '12.4K/hr', icon: Server, color: '#10b981' },
  { name: 'Agent Engine', status: 'healthy', uptime: '99.95%', latency: '128ms', requests: '4.2K/hr', icon: Cpu, color: '#3b82f6' },
  { name: 'Auth Service', status: 'healthy', uptime: '100%', latency: '22ms', requests: '8.1K/hr', icon: Lock, color: '#8b5cf6' },
  { name: 'Database (Neon)', status: 'healthy', uptime: '99.99%', latency: '8ms', requests: '31K/hr', icon: Database, color: '#f59e0b' },
  { name: 'AI Inference (Vultr)', status: 'healthy', uptime: '99.91%', latency: '320ms', requests: '1.8K/hr', icon: Zap, color: '#ec4899' },
  { name: 'CDN / Frontend', status: 'healthy', uptime: '100%', latency: '14ms', requests: '28K/hr', icon: Globe, color: '#06b6d4' },
];

const techDebt = [
  { area: 'Authentication flow', severity: 'medium', effort: '2 days', description: 'Consolidate duplicate auth middleware in index.js and agents.js', status: 'open' },
  { area: 'Error handling standardization', severity: 'low', effort: '1 day', description: 'Unify error response format across all API routes', status: 'open' },
  { area: 'Database query optimization', severity: 'medium', effort: '3 days', description: 'Add indexes on frequently queried columns (userId, agentId)', status: 'in-progress' },
  { area: 'Rate limiting granularity', severity: 'high', effort: '1 day', description: 'Per-user rate limits instead of global IP-based limits', status: 'open' },
];

const securityChecks = [
  { check: 'JWT secret strength', status: 'pass', detail: 'Secret configured, 7-day expiry' },
  { check: 'SQL injection protection', status: 'pass', detail: 'Prisma ORM parameterized queries' },
  { check: 'CORS configuration', status: 'pass', detail: 'Whitelist-only origins' },
  { check: 'Rate limiting', status: 'pass', detail: '30 req/min per IP' },
  { check: 'HTTPS enforcement', status: 'pass', detail: 'SSL/TLS on all endpoints' },
  { check: 'Secrets in env', status: 'pass', detail: 'No hardcoded credentials' },
  { check: 'Input validation', status: 'warn', detail: 'Missing on 3 endpoints — fix recommended' },
  { check: 'VULTR_API_KEY configured', status: import.meta.env.VITE_VULTR_API_KEY ? 'pass' : 'warn', detail: 'Add VULTR_API_KEY for full inference stack' },
];

const engineeringKpis = [
  { label: 'Deploy Frequency', value: '4.2/day', change: '+18% vs last week', icon: GitBranch, color: '#10b981' },
  { label: 'Mean Time to Recovery', value: '4m 12s', change: '-32% vs last month', icon: Clock, color: '#3b82f6' },
  { label: 'Test Coverage', value: '74%', change: '+6% this sprint', icon: FileCode, color: '#8b5cf6' },
  { label: 'Open Issues', value: '12', change: '3 critical, 9 minor', icon: AlertTriangle, color: '#f59e0b' },
];

const severityColor = { high: '#ef4444', medium: '#f59e0b', low: '#94a3b8' };
const severityBg = { high: '#fee2e2', medium: '#fef3c7', low: '#f1f5f9' };

export default function CTO() {
  const { agents } = useAgentStore();
  const agentConfig = AGENT_TYPES.CTO;
  const agentData = agents.cto;

  const [activeTab, setActiveTab] = useState('overview');
  const [aiLoading, setAiLoading] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  const [chatInput, setChatInput] = useState('');

  async function askCTO(action, prompt) {
    setAiLoading(action);
    setAiResult(null);
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const data = await agentsApi.chat('cto', {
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

  return (
    <motion.div {...pv} className="page-shell">
      {/* Header */}
      <div className="page-header">
        <div className="page-title">
          <div className="eyebrow" style={{ color: agentConfig.color }}>
            <Cpu size={14} style={{ marginRight: 6, display: 'inline' }} />
            Chief Technology Officer
          </div>
          <h1 className="heading-display">CTO Command Center</h1>
          <p className="lead-copy">Infrastructure health, deployments, security posture, and engineering performance — all real-time.</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => askCTO('arch', 'Review our current tech stack and give me 3 architectural improvements for scale')} disabled={!!aiLoading} className="btn btn-secondary" style={{ gap: 6 }}>
            <Layers size={14} /> Architecture Review
          </button>
          <button onClick={() => setActiveTab('ask')} className="btn btn-primary" style={{ gap: 6, background: agentConfig.color, borderColor: agentConfig.color }}>
            <Sparkles size={14} /> Ask CTO
          </button>
        </div>
      </div>

      {/* Agent status bar */}
      <div style={{ display: 'flex', gap: 16, padding: 16, background: 'var(--surface-1)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-color)', alignItems: 'center' }}>
        <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-lg)', background: `linear-gradient(135deg, ${agentConfig.color}, ${agentConfig.color}80)`, display: 'grid', placeItems: 'center', color: 'white', flexShrink: 0 }}>
          <Cpu size={24} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>CTO Agent is monitoring</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>6 services healthy · 4 deployments today · Security grade: A+</div>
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
          { id: 'overview', label: 'Overview', icon: Activity },
          { id: 'services', label: 'Services', icon: Server },
          { id: 'deployments', label: 'Deployments', icon: GitBranch },
          { id: 'security', label: 'Security', icon: Shield },
          { id: 'debt', label: 'Tech Debt', icon: Code },
          { id: 'ask', label: 'Ask CTO', icon: Sparkles },
        ].map(({ id, label, icon: Icon }) => (
          <button key={id} className={`tab-btn ${activeTab === id ? 'active' : ''}`} onClick={() => setActiveTab(id)}>
            <Icon size={14} style={{ marginRight: 6 }} />
            {label}
          </button>
        ))}
      </div>

      {/* AI Result panel (shared across all tabs) */}
      {aiResult && activeTab !== 'ask' && (
        <AIResponsePanel
          result={aiResult}
          agentName="CTO Agent"
          agentColor={agentConfig.color}
          onClose={() => setAiResult(null)}
        />
      )}

      {/* ── OVERVIEW ── */}
      {activeTab === 'overview' && (
        <div style={{ display: 'grid', gap: 24 }}>
          {/* KPIs */}
          <div className="stats-grid">
            {engineeringKpis.map((kpi, i) => {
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

          {/* System health + uptime chart */}
          <div className="charts">
            <div className="chart-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>System Performance — 24h</h2>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Uptime & API Latency</p>
                </div>
                <span className="badge success">All Systems Operational</span>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={uptimeData}>
                  <defs>
                    <linearGradient id="ctog1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={agentConfig.color} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={agentConfig.color} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                  <XAxis dataKey="time" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} domain={[99, 100.1]} />
                  <Tooltip contentStyle={{ background: 'var(--surface-1)', border: '1px solid var(--border-color)', borderRadius: 10, fontSize: 12 }} />
                  <Area type="monotone" dataKey="uptime" stroke={agentConfig.color} fill="url(#ctog1)" strokeWidth={2} name="Uptime %" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="chart-panel">
              <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 4 }}>API Latency (ms)</h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: 16 }}>Last 24 hours</p>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={uptimeData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                  <XAxis dataKey="time" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: 'var(--surface-1)', border: '1px solid var(--border-color)', borderRadius: 10, fontSize: 12 }} />
                  <Bar dataKey="latency" fill="#10b981" radius={[4, 4, 0, 0]} name="Latency (ms)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Services quick view */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Infrastructure Status</h2>
              <button onClick={() => setActiveTab('services')} className="btn btn-ghost btn-sm" style={{ gap: 5 }}>
                View All <ChevronRight size={13} />
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              {services.map((svc, i) => {
                const Icon = svc.icon;
                return (
                  <div key={i} className="card" style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-md)', background: `${svc.color}18`, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                      <Icon size={18} color={svc.color} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{svc.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{svc.latency} · {svc.uptime}</div>
                    </div>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: svc.status === 'healthy' ? '#10b981' : '#ef4444', flexShrink: 0 }} />
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Insight */}
          <div className="insight-card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Sparkles size={18} color={agentConfig.color} />
            <div style={{ flex: 1, fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
              <strong style={{ color: agentConfig.color }}>Vultr AI Inference latency is 320ms</strong> — within acceptable range but can be improved. Consider switching to llama-3.1-8b for low-complexity tasks to reduce to ~80ms and cut inference costs by 60%.
            </div>
            <button onClick={() => askCTO('perf', 'Analyze our AI inference latency and give me 3 specific optimizations to reduce it below 150ms while maintaining quality')} disabled={!!aiLoading} className="btn btn-secondary btn-sm" style={{ flexShrink: 0 }}>
              {aiLoading ? <RefreshCw size={12} className="spin" /> : 'Optimize'} <ChevronRight size={12} />
            </button>
          </div>
        </div>
      )}

      {/* ── SERVICES ── */}
      {activeTab === 'services' && (
        <div style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>All Services</h2>
            <span className="badge success">6/6 Healthy</span>
          </div>
          {services.map((svc, i) => {
            const Icon = svc.icon;
            return (
              <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.05 } }} className="card" style={{ padding: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-lg)', background: `${svc.color}18`, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <Icon size={22} color={svc.color} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)' }}>{svc.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>{svc.requests} requests</div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, textAlign: 'right' }}>
                    {[
                      { label: 'Uptime', value: svc.uptime, color: '#10b981' },
                      { label: 'Latency', value: svc.latency, color: svc.color },
                      { label: 'Status', value: svc.status === 'healthy' ? '● Healthy' : '● Degraded', color: svc.status === 'healthy' ? '#10b981' : '#ef4444' },
                    ].map((m, j) => (
                      <div key={j}>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{m.label}</div>
                        <div style={{ fontWeight: 700, fontSize: '0.9rem', color: m.color }}>{m.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* ── DEPLOYMENTS ── */}
      {activeTab === 'deployments' && (
        <div style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Deployment History</h2>
            <button className="btn btn-primary" style={{ gap: 6, background: agentConfig.color, borderColor: agentConfig.color }}>
              <Play size={14} /> Deploy Now
            </button>
          </div>
          <div className="section-card" style={{ padding: 0, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--surface-2)' }}>
                  {['Version', 'Service', 'Status', 'Duration', 'Author', 'Time'].map(col => (
                    <th key={col} style={{ padding: '12px 20px', textAlign: 'left', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {deploymentHistory.map((dep, i) => (
                  <tr key={i} style={{ borderBottom: i < deploymentHistory.length - 1 ? '1px solid var(--border-color)' : 'none' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-hover)'}
                    onMouseLeave={e => e.currentTarget.style.background = ''}>
                    <td style={{ padding: '14px 20px' }}>
                      <code style={{ fontSize: '0.85rem', fontFamily: 'var(--font-mono)', color: agentConfig.color, background: `${agentConfig.color}12`, padding: '2px 8px', borderRadius: 6 }}>{dep.version}</code>
                    </td>
                    <td style={{ padding: '14px 20px', fontWeight: 500, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{dep.service}</td>
                    <td style={{ padding: '14px 20px' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 10px', borderRadius: 20, background: dep.status === 'success' ? '#dcfce7' : '#fee2e2', color: dep.status === 'success' ? '#15803d' : '#b91c1c', fontSize: '0.72rem', fontWeight: 600 }}>
                        {dep.status === 'success' ? <CheckCircle2 size={11} /> : <AlertTriangle size={11} />}
                        {dep.status}
                      </span>
                    </td>
                    <td style={{ padding: '14px 20px', fontSize: '0.85rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{dep.duration}</td>
                    <td style={{ padding: '14px 20px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{dep.author}</td>
                    <td style={{ padding: '14px 20px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{dep.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── SECURITY ── */}
      {activeTab === 'security' && (
        <div style={{ display: 'grid', gap: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Security Posture</h2>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 2 }}>Last scanned: 2 hours ago</p>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <div style={{ padding: '8px 16px', borderRadius: 'var(--radius-md)', background: '#dcfce7', border: '1px solid #86efac', textAlign: 'center' }}>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#15803d' }}>A+</div>
                <div style={{ fontSize: '0.7rem', color: '#15803d', fontWeight: 600 }}>SECURITY GRADE</div>
              </div>
              <button onClick={() => askCTO('security', 'Perform a comprehensive security audit of a Node.js/Express API with JWT auth, Prisma ORM, and Neon PostgreSQL. What are the top 5 vulnerabilities to address?')} disabled={!!aiLoading} className="btn btn-secondary" style={{ gap: 6 }}>
                {aiLoading === 'security' ? <RefreshCw size={14} className="spin" /> : <Shield size={14} />} Full Audit
              </button>
            </div>
          </div>
          <div style={{ display: 'grid', gap: 10 }}>
            {securityChecks.map((check, i) => (
              <div key={i} className="card" style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 14, borderLeft: `4px solid ${check.status === 'pass' ? '#10b981' : check.status === 'warn' ? '#f59e0b' : '#ef4444'}` }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: check.status === 'pass' ? '#dcfce7' : check.status === 'warn' ? '#fef3c7' : '#fee2e2', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                  {check.status === 'pass' ? <CheckCircle2 size={14} color="#15803d" /> : <AlertTriangle size={14} color={check.status === 'warn' ? '#b45309' : '#b91c1c'} />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>{check.check}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>{check.detail}</div>
                </div>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: check.status === 'pass' ? '#15803d' : check.status === 'warn' ? '#b45309' : '#b91c1c', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  {check.status === 'pass' ? 'Pass' : check.status === 'warn' ? 'Warning' : 'Fail'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TECH DEBT ── */}
      {activeTab === 'debt' && (
        <div style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>Tech Debt Register</h2>
            <button onClick={() => askCTO('debt', 'Analyze our tech debt priorities and give me a detailed remediation roadmap with estimated ROI for each fix')} disabled={!!aiLoading} className="btn btn-secondary" style={{ gap: 6 }}>
              {aiLoading === 'debt' ? <RefreshCw size={14} className="spin" /> : <Sparkles size={14} />} AI Triage
            </button>
          </div>
          {techDebt.map((item, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.07 } }} className="card" style={{ padding: 20, borderLeft: `4px solid ${severityColor[item.severity]}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <div>
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>{item.area}</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 4, lineHeight: 1.4 }}>{item.description}</p>
                </div>
                <div style={{ display: 'flex', gap: 8, flexShrink: 0, marginLeft: 16 }}>
                  <span style={{ padding: '3px 10px', borderRadius: 20, background: severityBg[item.severity], color: severityColor[item.severity], fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase' }}>{item.severity}</span>
                  <span className={`badge ${item.status === 'in-progress' ? 'blue' : 'neutral'}`} style={{ fontSize: '0.7rem' }}>{item.status}</span>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <span><Clock size={12} style={{ display: 'inline', marginRight: 4 }} />Effort: {item.effort}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* ── ASK CTO ── */}
      {activeTab === 'ask' && (
        <div style={{ display: 'grid', gap: 20 }}>
          <div className="section-card" style={{ background: `linear-gradient(135deg, ${agentConfig.color}06, transparent)` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <div style={{ width: 44, height: 44, borderRadius: 'var(--radius-lg)', background: agentConfig.color, display: 'grid', placeItems: 'center', color: 'white' }}>
                <Terminal size={22} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Ask Your CTO</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Technical architecture, engineering decisions, security reviews, and hiring strategy</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <input type="text" className="input-field" placeholder="e.g. How should I structure microservices for a 10x traffic scale?" value={chatInput}
                onChange={e => setChatInput(e.target.value)} onKeyPress={e => e.key === 'Enter' && chatInput.trim() && askCTO('chat', chatInput)} style={{ flex: 1 }} />
              <button className="btn btn-primary" onClick={() => chatInput.trim() && askCTO('chat', chatInput)}
                disabled={aiLoading === 'chat' || !chatInput.trim()} style={{ background: agentConfig.color, borderColor: agentConfig.color, minWidth: 120 }}>
                {aiLoading === 'chat' ? <><RefreshCw size={14} className="spin" /> Thinking...</> : <><Zap size={14} /> Ask</>}
              </button>
            </div>
          </div>

          {aiResult && (
            <AIResponsePanel
              result={aiResult}
              agentName="CTO Agent"
              agentColor={agentConfig.color}
              onClose={() => setAiResult(null)}
            />
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
            {[
              { label: 'Scale Architecture Review', prompt: 'We are at 1K users and growing 20% MoM. Analyze our Node.js/Express monolith and give me a 6-month roadmap to migrate to microservices without downtime.', icon: Layers },
              { label: 'Engineering Hiring Plan', prompt: 'Build a technical hiring plan for a Series A SaaS startup going from 3 to 12 engineers. Include roles, salaries, and interview process.', icon: Users },
              { label: 'Tech Stack Recommendation', prompt: 'We are building an AI-native B2B SaaS. Compare: React vs Next.js, PostgreSQL vs MongoDB, Kubernetes vs serverless. Give specific recommendations with trade-offs.', icon: Package },
              { label: 'Security Audit Checklist', prompt: 'Create a comprehensive security audit checklist for our Node.js/Express API with JWT auth, covering OWASP Top 10, API security, and compliance (GDPR/SOC2).', icon: Shield },
              { label: 'DevOps Pipeline Design', prompt: 'Design a world-class CI/CD pipeline for a startup deploying to Vultr. Include GitHub Actions, Docker, staging environments, automated testing, and rollback strategy.', icon: GitBranch },
              { label: 'Technical Roadmap Q3', prompt: 'Create a Q3 2026 technical roadmap for an AI platform startup. Include: performance milestones, feature infrastructure, security hardening, and team capacity planning.', icon: Activity },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.button key={i} whileHover={{ y: -2 }} onClick={() => askCTO('quick', item.prompt)} disabled={!!aiLoading}
                  className="card card-hover" style={{ padding: 20, cursor: 'pointer', border: 'none', textAlign: 'left', display: 'flex', gap: 14, alignItems: 'flex-start', background: 'var(--surface-1)' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 'var(--radius-md)', background: `${agentConfig.color}15`, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <Icon size={16} color={agentConfig.color} />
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
