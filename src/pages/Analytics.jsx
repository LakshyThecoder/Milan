import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, ArrowUpRight, Zap, Loader2, X } from 'lucide-react';
import { analytics as analyticsApi } from '../lib/api.js';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const pv = { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0, transition: { duration: 0.4 } }, exit: { opacity: 0 } };

const monthlyData = [
  { month: 'Jan', traffic: 3200,  leads: 84,  revenue: 24000 },
  { month: 'Feb', traffic: 4100,  leads: 112, revenue: 31000 },
  { month: 'Mar', traffic: 5800,  leads: 148, revenue: 38000 },
  { month: 'Apr', traffic: 7200,  leads: 194, revenue: 46000 },
  { month: 'May', traffic: 8400,  leads: 284, revenue: 58000 },
  { month: 'Jun', traffic: 11200, leads: 342, revenue: 72000 },
];

const channelBreakdown = [
  { channel: 'Organic Search', traffic: 4200, leads: 142, color: '#3b82f6' },
  { channel: 'Social Media',   traffic: 2800, leads: 84,  color: '#8b5cf6' },
  { channel: 'Email',          traffic: 1400, leads: 56,  color: '#10b981' },
  { channel: 'Paid Ads',       traffic: 1800, leads: 42,  color: '#f59e0b' },
  { channel: 'Direct',         traffic: 1000, leads: 28,  color: '#06b6d4' },
];

export default function Analytics() {
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState(null);

  async function getInsights() {
    setLoading(true);
    setInsight(null);
    try {
      const res = await analyticsApi.insights({
        data: {
          traffic: 11200, leads: 342, revenue: 72000, convRate: '3.1%',
          growth: { traffic: '+34%', leads: '+21%', revenue: '+24%' },
          channels: [
            { name: 'Organic Search', traffic: 4200, leads: 142 },
            { name: 'Social Media',   traffic: 2800, leads: 84 },
            { name: 'Email',          traffic: 1400, leads: 56 },
            { name: 'Paid Ads',       traffic: 1800, leads: 42 },
          ],
          period: 'Jun 2026',
        },
        question: 'What are the top 3 actionable insights from this data? Which channel should I double down on and why? What is holding back conversions?',
      });
      setInsight(res.insight || JSON.stringify(res, null, 2));
    } catch (err) {
      setInsight('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div {...pv} className="page-shell">
      <div className="page-header">
        <div className="page-title">
          <p className="eyebrow">AI Agent · Growth Analytics</p>
          <h1 className="heading-display">Growth Analytics</h1>
          <p className="lead-copy">Unified marketing performance dashboard across all channels and AI agents.</p>
        </div>
        <button className="btn btn-primary" style={{ gap: 6 }} onClick={getInsights} disabled={loading}>
          {loading ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Zap size={14} />}
          {loading ? 'Analyzing…' : 'AI Insights'}
        </button>
      </div>

      <div className="stats-grid">
        {[
          { label: 'Total Traffic',   value: '11.2K', sub: '+34% vs last month', color: '#3b82f6' },
          { label: 'Total Leads',     value: '342',   sub: '+21% vs last month', color: '#10b981' },
          { label: 'Revenue Attributed', value: '$72K', sub: '+24% vs last month', color: '#f59e0b' },
          { label: 'Conversion Rate', value: '3.1%',  sub: 'Up from 2.4%',       color: '#8b5cf6' },
        ].map(k => (
          <div key={k.label} className="kpi-card">
            <h3>{k.label}</h3>
            <div className="metric" style={{ color: k.color, marginTop: 4 }}>{k.value}</div>
            <div className="metric-change up" style={{ marginTop: 8 }}><ArrowUpRight size={12} style={{ display: 'inline', marginRight: 3 }} />{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Main chart */}
      <div className="chart-panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <div>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>Full-Funnel Performance</h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Traffic → Leads → Revenue · Jan–Jun 2026</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={monthlyData}>
            <defs>
              {[['b','#3b82f6'],['g','#10b981'],['y','#f59e0b']].map(([id, color]) => (
                <linearGradient key={id} id={`g${id}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.25}/>
                  <stop offset="95%" stopColor={color} stopOpacity={0}/>
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="left" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="right" orientation="right" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: 'var(--surface-3)', border: '1px solid var(--border-color)', borderRadius: 10, color: 'var(--text-primary)', fontSize: 12 }} />
            <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text-secondary)' }} />
            <Area yAxisId="left"  type="monotone" dataKey="traffic" stroke="#3b82f6" fill="url(#gb)" strokeWidth={2} name="Traffic" />
            <Area yAxisId="left"  type="monotone" dataKey="leads"   stroke="#10b981" fill="url(#gg)" strokeWidth={2} name="Leads" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Channel breakdown */}
      <div className="section-card">
        <h2 style={{ marginBottom: 20 }}>Channel Breakdown</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {channelBreakdown.map(c => (
            <div key={c.channel} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 140, fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', flexShrink: 0 }}>{c.channel}</div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                  <span>{c.traffic.toLocaleString()} visits</span>
                  <span>{c.leads} leads</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${(c.traffic / 11200) * 100}%`, background: c.color }} />
                </div>
              </div>
              <div style={{ width: 52, textAlign: 'right', fontSize: '0.82rem', fontWeight: 700, color: c.color, flexShrink: 0 }}>
                {Math.round((c.leads / c.traffic) * 100 * 10) / 10}%
              </div>
            </div>
          ))}
        </div>
      </div>
      {insight && (
        <div style={{ position: 'fixed', bottom: 24, right: 24, width: 500, maxHeight: 440, background: 'var(--surface-1)', border: '1px solid rgba(59,130,246,0.35)', borderRadius: 16, boxShadow: '0 20px 60px rgba(0,0,0,0.4)', overflow: 'hidden', zIndex: 999, display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(59,130,246,0.08)' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#3b82f6' }}>AI Analytics Insights</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => navigator.clipboard.writeText(typeof insight === 'string' ? insight : JSON.stringify(insight))} style={{ background: 'none', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 6, padding: '2px 8px', fontSize: '0.72rem', color: '#3b82f6', cursor: 'pointer' }}>Copy</button>
              <button onClick={() => setInsight(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={14} /></button>
            </div>
          </div>
          <div style={{ padding: '14px 16px', overflowY: 'auto', flex: 1 }}>
            <pre style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', lineHeight: 1.65, margin: 0 }}>
              {typeof insight === 'string' ? insight : JSON.stringify(insight, null, 2)}
            </pre>
          </div>
        </div>
      )}
      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </motion.div>
  );
}
