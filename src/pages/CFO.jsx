import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  TrendingUp, DollarSign, PieChart, Calculator, Wallet,
  AlertCircle, ArrowUpRight, ArrowDownRight, Target,
  FileText, Download, Share2, Building2, Users, Zap,
  LineChart, BarChart3, CreditCard, PiggyBank, Coins,
  ChevronRight, Sparkles, Brain, Lock, TrendingDown
} from 'lucide-react';
import { useAgentStore, AGENT_TYPES } from '../lib/agentStore';
import { agents as agentsApi } from '../lib/api.js';
import { Loader2 } from 'lucide-react';
import {
  LineChart as ReLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart as RePieChart,
  Pie, Cell, Legend
} from 'recharts';

const CFOAgent = () => {
  const navigate = useNavigate();
  const { agents, addAgentTask, addNotification, integrations } = useAgentStore();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedMetric, setSelectedMetric] = useState(null);
  
  const handleBackToCEO = () => {
    navigate('/ceo');
  };
  const [aiLoading, setAiLoading] = useState(null);
  const [aiResult, setAiResult] = useState(null);

  async function callCFO(action, prompt) {
    setAiLoading(action);
    setAiResult(null);
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const data = await agentsApi.chat('cfo', {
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

  const agentConfig = AGENT_TYPES.CFO;
  const agentData = agents.cfo;

  // Financial data
  const burnRateData = [
    { month: 'Jan', burn: 45000, runway: 18 },
    { month: 'Feb', burn: 52000, runway: 16 },
    { month: 'Mar', burn: 48000, runway: 15 },
    { month: 'Apr', burn: 55000, runway: 14 },
    { month: 'May', burn: 51000, runway: 13 },
    { month: 'Jun', burn: 58000, runway: 12 },
  ];

  const revenueData = [
    { month: 'Jan', mrr: 120000, target: 125000 },
    { month: 'Feb', mrr: 135000, target: 140000 },
    { month: 'Mar', mrr: 158000, target: 155000 },
    { month: 'Apr', mrr: 172000, target: 170000 },
    { month: 'May', mrr: 195000, target: 185000 },
    { month: 'Jun', mrr: 218000, target: 200000 },
  ];

  const expenseBreakdown = [
    { name: 'Engineering', value: 35, color: '#3b82f6' },
    { name: 'Sales & Marketing', value: 30, color: '#8b5cf6' },
    { name: 'Operations', value: 15, color: '#10b981' },
    { name: 'Admin & Legal', value: 12, color: '#f59e0b' },
    { name: 'Facilities', value: 8, color: '#ec4899' },
  ];

  const fundraisingStages = [
    {
      stage: 'Seed',
      raised: 500000,
      target: 500000,
      status: 'completed',
      date: 'Jan 2025',
      investors: ['Angel Syndicate', 'Founder Fund'],
    },
    {
      stage: 'Series A',
      raised: 3200000,
      target: 5000000,
      status: 'active',
      date: 'Targeting Q3 2026',
      investors: ['In discussions with 4 VCs'],
    },
  ];

  const unitEconomics = {
    cac: 450,
    ltv: 4500,
    ltvCacRatio: 10,
    paybackPeriod: 4.5,
    grossMargin: 78,
    netRevenueRetention: 118,
    magicNumber: 1.2,
  };

  const financialHealth = {
    runway: { value: 12, status: 'warning', message: '12 months runway - consider fundraising' },
    burn: { value: 58000, status: 'good', message: 'Burn rate stable vs last month' },
    growth: { value: 23, status: 'good', message: 'MRR growing 23% MoM' },
    runwayAtGrowth: { value: 16, status: 'good', message: '16 months at current growth' },
  };

  const capTable = [
    { stakeholder: 'Founders', ownership: 45, shares: '4,500,000', type: 'founder' },
    { stakeholder: 'Seed Investors', ownership: 15, shares: '1,500,000', type: 'investor' },
    { stakeholder: 'Option Pool', ownership: 12, shares: '1,200,000', type: 'pool' },
    { stakeholder: 'Series A (Reserved)', ownership: 20, shares: '2,000,000', type: 'reserved' },
    { stakeholder: 'ESOP (Active)', ownership: 8, shares: '800,000', type: 'esop' },
  ];

  const formatCurrency = (val) => {
    if (val >= 1000000) return `$${(val / 1000000).toFixed(2)}M`;
    if (val >= 1000) return `$${(val / 1000).toFixed(0)}K`;
    return `$${val}`;
  };

  return (
    <div className="page-shell">
      {/* Header */}
      <div className="page-header">
        <div className="page-title">
          <div className="eyebrow" style={{ color: agentConfig.color }}>
            <TrendingUp size={14} style={{ marginRight: 6, display: 'inline' }} />
            Finance Agent
          </div>
          <h1 className="heading-display">{agentConfig.fullName}</h1>
          <p className="lead-copy">{agentConfig.description}</p>
        </div>
        <div className="flex gap-3">
          <button className="btn btn-secondary" onClick={handleBackToCEO}>
            <ArrowLeft size={16} /> Back to CEO
          </button>
          <button className="btn btn-secondary">
            <Download size={16} />
            Export Reports
          </button>
          <button className="btn btn-primary" style={{ background: agentConfig.color, borderColor: agentConfig.color }}
            onClick={() => callCFO('forecast', 'Generate a 12-month financial forecast with MRR projections, burn rate scenarios, and runway analysis. Include best case, base case, and worst case scenarios with specific numbers.')}>
            {aiLoading === 'forecast' ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Sparkles size={16} />}
            {aiLoading === 'forecast' ? 'Forecasting…' : 'AI Forecast'}
          </button>
        </div>
      </div>

      {/* Agent Status */}
      <div className="agent-status-bar" style={{ 
        display: 'flex', 
        gap: 16, 
        padding: 16, 
        background: 'var(--surface-1)', 
        borderRadius: 'var(--radius-xl)',
        border: '1px solid var(--border-color)',
        alignItems: 'center'
      }}>
        <div className="agent-avatar" style={{
          width: 48,
          height: 48,
          borderRadius: 'var(--radius-lg)',
          background: `linear-gradient(135deg, ${agentConfig.color}, ${agentConfig.color}80)`,
          display: 'grid',
          placeItems: 'center',
          color: 'white',
        }}>
          <DollarSign size={24} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
            CFO Agent is monitoring {integrations.stripe.connected ? 'real-time' : 'manual'} financial data
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {agentData.tasks.length} financial models active · Last updated: 5 min ago
          </div>
        </div>
        <div className="flex gap-2">
          {integrations.stripe ? (
            <span className="badge success">Stripe Connected</span>
          ) : (
            <span className="badge warning">Stripe Disconnected</span>
          )}
          <span className="badge blue">12 months runway</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {[
          { id: 'overview', label: 'Financial Overview', icon: PieChart },
          { id: 'forecast', label: 'Forecasting', icon: LineChart },
          { id: 'fundraising', label: 'Fundraising', icon: Target },
          { id: 'unit-economics', label: 'Unit Economics', icon: Calculator },
          { id: 'captive', label: 'Cap Table', icon: Users },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`tab-btn ${activeTab === id ? 'active' : ''}`}
            onClick={() => setActiveTab(id)}
          >
            <Icon size={14} style={{ marginRight: 6 }} />
            {label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="grid gap-6">
          {/* Health Alerts */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            {Object.entries(financialHealth).map(([key, data]) => (
              <motion.div
                key={key}
                className="kpi-card"
                whileHover={{ y: -2 }}
                style={{
                  borderLeft: `3px solid ${data.status === 'good' ? '#10b981' : data.status === 'warning' ? '#f59e0b' : '#e11d48'}`,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <h3 style={{ textTransform: 'capitalize' }}>
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </h3>
                  {data.status === 'warning' && <AlertCircle size={16} color="#f59e0b" />}
                  {data.status === 'good' && <TrendingUp size={16} color="#10b981" />}
                </div>
                <div className="metric">
                  {key.includes('runway') || key === 'payback' ? data.value : key === 'growth' ? `${data.value}%` : formatCurrency(data.value * (key === 'burn' ? 1 : 1000))}
                </div>
                <div className="metric-change" style={{ color: data.status === 'good' ? '#10b981' : '#f59e0b' }}>
                  {data.message}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Charts Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>
            {/* Burn Rate & Runway */}
            <div className="section-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2>Burn Rate vs Runway</h2>
                <div className="flex gap-2">
                  <span className="badge neutral">Last 6 months</span>
                  <button className="btn btn-ghost btn-sm">
                    <Download size={14} />
                  </button>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={burnRateData}>
                  <defs>
                    <linearGradient id="burnGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="runwayGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                  <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
                  <YAxis yAxisId="left" stroke="var(--text-muted)" fontSize={12} tickFormatter={(val) => `$${val/1000}k`} />
                  <YAxis yAxisId="right" orientation="right" stroke="var(--text-muted)" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ background: 'var(--surface-1)', border: '1px solid var(--border-color)' }}
                    formatter={(value, name) => [name === 'burn' ? formatCurrency(value) : `${value} months`, name === 'burn' ? 'Monthly Burn' : 'Runway']}
                  />
                  <Area yAxisId="left" type="monotone" dataKey="burn" stroke="#ef4444" fill="url(#burnGradient)" name="Monthly Burn" />
                  <Area yAxisId="right" type="monotone" dataKey="runway" stroke="#10b981" fill="url(#runwayGradient)" name="Runway (months)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Expense Breakdown */}
            <div className="section-card">
              <h2 style={{ marginBottom: 20 }}>Expense Breakdown</h2>
              <ResponsiveContainer width="100%" height={220}>
                <RePieChart>
                  <Pie
                    data={expenseBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {expenseBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--surface-1)', border: '1px solid var(--border-color)' }} />
                </RePieChart>
              </ResponsiveContainer>
              <div style={{ display: 'grid', gap: 8, marginTop: 16 }}>
                {expenseBreakdown.map((item, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 12, height: 12, borderRadius: 3, background: item.color }} />
                    <span style={{ flex: 1, fontSize: '0.85rem' }}>{item.name}</span>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* MRR Growth */}
          <div className="section-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2>MRR Growth vs Target</h2>
              <div className="flex gap-2">
                <span className="badge success">+23% MoM</span>
                <button className="btn btn-ghost btn-sm">View Details</button>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickFormatter={(val) => `$${val/1000}k`} />
                <Tooltip 
                  contentStyle={{ background: 'var(--surface-1)', border: '1px solid var(--border-color)' }}
                  formatter={(value) => [formatCurrency(value), 'MRR']}
                />
                <Legend />
                <Bar dataKey="mrr" fill={agentConfig.color} name="Actual MRR" radius={[4, 4, 0, 0]} />
                <Bar dataKey="target" fill="#e2e8f0" name="Target" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Fundraising Tab */}
      {activeTab === 'fundraising' && (
        <div className="grid gap-6">
          {/* Fundraising Progress */}
          <div className="section-card" style={{ background: `linear-gradient(135deg, ${agentConfig.color}08, transparent)` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <div style={{
                width: 48,
                height: 48,
                borderRadius: 'var(--radius-lg)',
                background: agentConfig.color,
                display: 'grid',
                placeItems: 'center',
                color: 'white',
              }}>
                <Target size={24} />
              </div>
              <div>
                <h2 style={{ margin: 0 }}>Series A Fundraising</h2>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
                  Target: {formatCurrency(5000000)} · Currently at {formatCurrency(3200000)} raised
                </p>
              </div>
              <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                <div style={{ fontSize: '2rem', fontWeight: 700, color: agentConfig.color }}>64%</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Committed</div>
              </div>
            </div>

            <div className="progress-track" style={{ height: 12, marginBottom: 20 }}>
              <div className="progress-fill" style={{ width: '64%', background: agentConfig.color }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
              {[
                { label: 'Committed', value: formatCurrency(3200000), change: 'Lead: Acme Ventures' },
                { label: 'Target', value: formatCurrency(5000000), change: '$20M valuation cap' },
                { label: 'In Discussions', value: '4 VCs', change: '3 term sheets expected' },
                { label: 'Timeline', value: 'Q3 2026', change: 'Close by September' },
              ].map((stat, i) => (
                <div key={i} style={{ padding: 16, background: 'var(--surface-1)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>
                    {stat.label}
                  </div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>{stat.value}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 4 }}>{stat.change}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Fundraising Stages */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 20 }}>
            {fundraisingStages.map((stage, i) => (
              <div key={i} className="card" style={{ padding: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                  <div>
                    <span className={`badge ${stage.status === 'completed' ? 'success' : 'blue'}`} style={{ marginBottom: 8, display: 'inline-block' }}>
                      {stage.status === 'completed' ? 'Completed' : 'In Progress'}
                    </span>
                    <h3 style={{ fontSize: '1.2rem', margin: '8px 0 0 0' }}>{stage.stage}</h3>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: 700, color: agentConfig.color }}>
                      {formatCurrency(stage.raised)}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>of {formatCurrency(stage.target)}</div>
                  </div>
                </div>

                <div className="progress-track" style={{ marginBottom: 16 }}>
                  <div 
                    className="progress-fill" 
                    style={{ width: `${(stage.raised / stage.target) * 100}%`, background: stage.status === 'completed' ? '#10b981' : agentConfig.color }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <span>{stage.date}</span>
                  <span>{stage.investors.join(', ')}</span>
                </div>

                {stage.status === 'active' && (
                  <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
                    <button className="btn btn-primary" style={{ flex: 1, background: agentConfig.color, borderColor: agentConfig.color }}
                      onClick={() => callCFO('pitchdeck', 'Generate a comprehensive Series A pitch deck outline with: Executive Summary, Problem/Solution, Market Size ($TAM/$SAM/$SOM), Business Model, Traction metrics, Unit Economics (LTV/CAC), Team, Financials, and The Ask. Use our current metrics: MRR $218K, growing 23% MoM, LTV/CAC 10x, 12-month runway.')}>
                      {aiLoading === 'pitchdeck' ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <FileText size={16} />}
                      {aiLoading === 'pitchdeck' ? 'Generating…' : 'Generate Pitch Deck'}
                    </button>
                    <button className="btn btn-secondary" style={{ flex: 1 }}>
                      <Share2 size={16} />
                      Share Data Room
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* AI Fundraising Assistant */}
          <div className="section-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <Brain size={20} color={agentConfig.color} />
              <h2 style={{ margin: 0 }}>AI Fundraising Insights</h2>
            </div>
            <div style={{ display: 'grid', gap: 12 }}>
              {[
                { type: 'insight', message: 'Your LTV/CAC ratio of 10x is in the top 10% of SaaS companies at Series A', priority: 'high' },
                { type: 'action', message: 'Consider raising a small extension round now to extend runway to 18+ months', priority: 'medium' },
                { type: 'alert', message: '2 of your target VCs recently invested in competitors - pivot outreach strategy', priority: 'high' },
              ].map((item, i) => (
                <div key={i} style={{ 
                  padding: 16, 
                  background: item.priority === 'high' ? '#fef3c7' : 'var(--surface-2)', 
                  borderRadius: 'var(--radius-lg)',
                  border: `1px solid ${item.priority === 'high' ? '#fcd34d' : 'var(--border-color)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}>
                  {item.type === 'insight' && <Sparkles size={16} color={agentConfig.color} />}
                  {item.type === 'action' && <Zap size={16} color="#f59e0b" />}
                  {item.type === 'alert' && <AlertCircle size={16} color="#ef4444" />}
                  <span style={{ flex: 1, fontSize: '0.9rem' }}>{item.message}</span>
                  <button className="btn btn-ghost btn-sm" onClick={() => callCFO('action-' + i, 'Provide a specific, actionable response to this financial insight: ' + item.message + '. Give 3 concrete next steps I can take today.')}>Take Action</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Unit Economics Tab */}
      {activeTab === 'unit-economics' && (
        <div className="grid gap-6">
          {/* Unit Economics Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {[
              { label: 'Customer Acquisition Cost', value: `$${unitEconomics.cac}`, benchmark: '$500-800', status: 'good', icon: Target },
              { label: 'Lifetime Value', value: `$${unitEconomics.ltv.toLocaleString()}`, benchmark: '$3,000-5,000', status: 'good', icon: PiggyBank },
              { label: 'LTV/CAC Ratio', value: `${unitEconomics.ltvCacRatio}x`, benchmark: '3x+', status: 'excellent', icon: TrendingUp },
              { label: 'Payback Period', value: `${unitEconomics.paybackPeriod} months`, benchmark: '<12 months', status: 'good', icon: Clock },
              { label: 'Gross Margin', value: `${unitEconomics.grossMargin}%`, benchmark: '70%+', status: 'good', icon: PieChart },
              { label: 'Net Revenue Retention', value: `${unitEconomics.netRevenueRetention}%`, benchmark: '110%+', status: 'excellent', icon: TrendingUp },
            ].map((metric, i) => {
              const Icon = metric.icon;
              return (
                <motion.div
                  key={i}
                  className="card card-hover"
                  whileHover={{ y: -4 }}
                  style={{ padding: 24 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{metric.label}</span>
                    <Icon size={16} color={agentConfig.color} />
                  </div>
                  <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>
                    {metric.value}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Benchmark: {metric.benchmark}</span>
                    <span className={`badge ${metric.status === 'excellent' ? 'success' : metric.status === 'good' ? 'success' : 'warning'}`} style={{ fontSize: '0.7rem' }}>
                      {metric.status}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Cohort Analysis Placeholder */}
          <div className="section-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div>
                <h2>Cohort Retention Analysis</h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  Revenue retention by customer cohort month
                </p>
              </div>
              <button className="btn btn-secondary btn-sm">
                <Download size={14} />
                Export CSV
              </button>
            </div>
            <div style={{ 
              height: 300, 
              background: 'var(--surface-2)', 
              borderRadius: 'var(--radius-lg)',
              display: 'grid',
              placeItems: 'center',
              color: 'var(--text-muted)',
              border: '1px dashed var(--border-color)',
            }}>
              <div style={{ textAlign: 'center' }}>
                <BarChart3 size={48} color="var(--text-dim)" />
                <p style={{ marginTop: 12 }}>Cohort retention visualization</p>
                <button className="btn btn-primary" style={{ marginTop: 16, background: agentConfig.color, borderColor: agentConfig.color }}
                  onClick={() => callCFO('cohort', 'Analyze our cohort retention data and provide insights. Our NRR is 118%, gross margin 78%, LTV/CAC 10x. Generate a detailed cohort retention analysis with expansion revenue breakdown and churn drivers.')}>
                  {aiLoading === 'cohort' ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Sparkles size={16} />}
                  {aiLoading === 'cohort' ? 'Analyzing…' : 'Generate Analysis'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cap Table Tab */}
      {activeTab === 'captive' && (
        <div className="grid gap-6">
          <div className="section-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2>Capitalization Table</h2>
              <div className="flex gap-2">
                <button className="btn btn-secondary btn-sm">
                  <Download size={14} />
                  Export
                </button>
                <button className="btn btn-primary btn-sm" style={{ background: agentConfig.color, borderColor: agentConfig.color }}>
                  <Lock size={14} />
                  Manage Access
                </button>
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Stakeholder</th>
                  <th>Type</th>
                  <th style={{ textAlign: 'right' }}>Shares</th>
                  <th style={{ textAlign: 'right' }}>Ownership %</th>
                  <th style={{ textAlign: 'center' }}>Dilution Impact</th>
                </tr>
              </thead>
              <tbody>
                {capTable.map((row, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500 }}>{row.stakeholder}</td>
                    <td>
                      <span className={`badge ${
                        row.type === 'founder' ? 'violet' : 
                        row.type === 'investor' ? 'success' : 
                        row.type === 'pool' ? 'warning' : 'neutral'
                      }`} style={{ fontSize: '0.7rem', textTransform: 'uppercase' }}>
                        {row.type}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>{row.shares}</td>
                    <td style={{ textAlign: 'right', fontWeight: 600 }}>{row.ownership}%</td>
                    <td style={{ textAlign: 'center' }}>
                      {row.type === 'reserved' ? (
                        <span style={{ color: '#ef4444', fontSize: '0.85rem' }}>Pending</span>
                      ) : (
                        <span style={{ color: '#10b981', fontSize: '0.85rem' }}>Locked</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ 
              marginTop: 24, 
              padding: 20, 
              background: `${agentConfig.color}10`, 
              borderRadius: 'var(--radius-lg)',
              border: `1px solid ${agentConfig.color}30`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <Calculator size={20} color={agentConfig.color} />
                <h3 style={{ margin: 0, fontSize: '1rem' }}>Post-Money Valuation Calculator</h3>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginTop: 16 }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>Pre-Money Valuation</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 600 }}>$20M</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>Investment</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 600 }}>$5M</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>Post-Money</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 600, color: agentConfig.color }}>$25M</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* AI Result Panel */}
      {aiResult && (
        <div style={{ position: 'fixed', bottom: 24, right: 24, width: 480, maxHeight: 420, background: 'var(--surface-1)', border: `1px solid ${agentConfig.color}40`, borderRadius: 'var(--radius-xl)', boxShadow: '0 20px 60px rgba(0,0,0,0.4)', overflow: 'hidden', zIndex: 999, display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: `${agentConfig.color}10` }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: agentConfig.color }}>CFO Agent · {aiResult.provider || 'AI'}</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => navigator.clipboard.writeText(aiResult.text)} style={{ background: 'none', border: `1px solid ${agentConfig.color}40`, borderRadius: 6, padding: '2px 8px', fontSize: '0.72rem', color: agentConfig.color, cursor: 'pointer' }}>Copy</button>
              <button onClick={() => setAiResult(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>✕</button>
            </div>
          </div>
          <div style={{ padding: '14px 16px', overflowY: 'auto', flex: 1 }}>
            <pre style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', lineHeight: 1.65, margin: 0 }}>{aiResult.text}</pre>
          </div>
        </div>
      )}
      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </div>
  );
};

export default CFOAgent;
