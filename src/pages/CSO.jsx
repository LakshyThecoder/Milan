import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Target, Users, Phone, Mail, MessageSquare, TrendingUp,
  DollarSign, Zap, Award, Clock, CheckCircle2, AlertCircle,
  Filter, Search, Plus, ChevronRight, BarChart3, PieChart,
  Calendar, Sparkles, Bot, Send, FileText, Download,
  MoreHorizontal, Star, Briefcase, Building2, Globe,
  ArrowUpRight, ArrowDownRight, Layers, Crown, ArrowLeft
} from 'lucide-react';
import { useAgentStore, AGENT_TYPES } from '../lib/agentStore';
import { agents as agentsApi } from '../lib/api.js';
import { Loader2 } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, PieChart as RePieChart,
  Pie, Cell, FunnelChart, Funnel
} from 'recharts';

const CSOAgent = () => {
  const navigate = useNavigate();
  const { agents, addAgentTask, addNotification, integrations } = useAgentStore();
  const [activeTab, setActiveTab] = useState('pipeline');
  const [selectedLead, setSelectedLead] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [aiLoading, setAiLoading] = useState(null);
  const [aiResult, setAiResult] = useState(null);
  
  const handleBackToCEO = () => {
    navigate('/ceo');
  };

  async function callCSO(action, prompt) {
    setAiLoading(action);
    setAiResult(null);
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const data = await agentsApi.chat('cso', {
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

  const agentConfig = AGENT_TYPES.CSO;
  const agentData = agents.cso;

  // Sales pipeline data
  const pipelineStages = [
    { name: 'Lead', value: 245, color: '#94a3b8', amount: 0 },
    { name: 'Qualified', value: 128, color: '#60a5fa', amount: 384000 },
    { name: 'Demo', value: 64, color: '#3b82f6', amount: 768000 },
    { name: 'Proposal', value: 32, color: '#8b5cf6', amount: 960000 },
    { name: 'Negotiation', value: 18, color: '#f59e0b', amount: 540000 },
    { name: 'Closed Won', value: 12, color: '#10b981', amount: 420000 },
  ];

  const salesActivity = [
    { day: 'Mon', calls: 24, emails: 56, meetings: 3 },
    { day: 'Tue', calls: 32, emails: 78, meetings: 5 },
    { day: 'Wed', calls: 28, emails: 62, meetings: 4 },
    { day: 'Thu', calls: 35, emails: 84, meetings: 6 },
    { day: 'Fri', calls: 18, emails: 42, meetings: 2 },
  ];

  const leads = [
    {
      id: 1,
      company: 'TechCorp Industries',
      contact: 'Sarah Johnson',
      title: 'VP of Operations',
      email: 'sarah@techcorp.com',
      stage: 'Demo',
      value: 48000,
      score: 85,
      lastActivity: '2 hours ago',
      nextAction: 'Product demo scheduled',
      aiInsight: 'High intent - viewed pricing page 5x',
      source: 'Website',
    },
    {
      id: 2,
      company: 'StartupXYZ',
      contact: 'Mike Chen',
      title: 'Founder & CEO',
      email: 'mike@startupxyz.io',
      stage: 'Proposal',
      value: 12000,
      score: 92,
      lastActivity: '1 day ago',
      nextAction: 'Follow up on proposal',
      aiInsight: 'Budget confirmed, decision maker',
      source: 'Referral',
    },
    {
      id: 3,
      company: 'Global Finance Ltd',
      contact: 'Emma Williams',
      title: 'CTO',
      email: 'emma@globalfinance.com',
      stage: 'Qualified',
      value: 85000,
      score: 78,
      lastActivity: '3 days ago',
      nextAction: 'Send case study',
      aiInsight: 'Enterprise buyer - long sales cycle',
      source: 'LinkedIn',
    },
    {
      id: 4,
      company: 'Digital Agency Pro',
      contact: 'Alex Rivera',
      title: 'Managing Director',
      email: 'alex@digitalagency.pro',
      stage: 'Negotiation',
      value: 36000,
      score: 88,
      lastActivity: '5 hours ago',
      nextAction: 'Discount approval needed',
      aiInsight: 'Price sensitive, bundle opportunity',
      source: 'Conference',
    },
    {
      id: 5,
      company: 'RetailChain Co',
      contact: 'Jordan Smith',
      title: 'Marketing Director',
      email: 'jordan@retailchain.co',
      stage: 'Lead',
      value: 24000,
      score: 45,
      lastActivity: '1 week ago',
      nextAction: 'Qualification call',
      aiInsight: 'Low engagement - re-engagement campaign',
      source: 'Cold Email',
    },
  ];

  const forecasts = [
    { month: 'Jun', optimistic: 480000, realistic: 420000, conservative: 350000 },
    { month: 'Jul', optimistic: 520000, realistic: 450000, conservative: 380000 },
    { month: 'Aug', optimistic: 580000, realistic: 510000, conservative: 420000 },
    { month: 'Sep', optimistic: 640000, realistic: 560000, conservative: 480000 },
    { month: 'Oct', optimistic: 700000, realistic: 620000, conservative: 540000 },
    { month: 'Nov', optimistic: 780000, realistic: 680000, conservative: 580000 },
  ];

  const teamPerformance = [
    { name: 'You (AI-Assisted)', deals: 12, revenue: 420000, winRate: 68 },
    { name: 'CSO Agent', deals: 8, revenue: 280000, winRate: 72 },
    { name: 'Sales Team Avg', deals: 5, revenue: 175000, winRate: 45 },
  ];

  const formatCurrency = (val) => {
    if (val >= 1000) return `$${(val / 1000).toFixed(0)}K`;
    return `$${val}`;
  };

  const getStageColor = (stage) => {
    const colors = {
      'Lead': '#94a3b8',
      'Qualified': '#60a5fa',
      'Demo': '#3b82f6',
      'Proposal': '#8b5cf6',
      'Negotiation': '#f59e0b',
      'Closed Won': '#10b981',
      'Closed Lost': '#ef4444',
    };
    return colors[stage] || '#94a3b8';
  };

  const getScoreColor = (score) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className="page-shell">
      {/* Header */}
      <div className="page-header">
        <div className="page-title">
          <div className="eyebrow" style={{ color: agentConfig.color }}>
            <Target size={14} style={{ marginRight: 6, display: 'inline' }} />
            Sales Agent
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
            Export Pipeline
          </button>
          <button className="btn btn-primary" style={{ background: agentConfig.color, borderColor: agentConfig.color }}>
            <Plus size={16} />
            Add Lead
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
          <Target size={24} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
            CSO Agent is managing {leads.length} active opportunities
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Pipeline value: {formatCurrency(3072000)} · Win rate: 68% · Avg deal size: {formatCurrency(35000)}
          </div>
        </div>
        <div className="flex gap-2">
          {integrations.hubspot?.connected ? (
            <span className="badge success">HubSpot Synced</span>
          ) : (
            <span className="badge warning">Connect CRM</span>
          )}
          <span className="badge blue">AI Scoring Active</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {[
          { id: 'pipeline', label: 'Pipeline', icon: Layers },
          { id: 'leads', label: 'Leads & Deals', icon: Users },
          { id: 'activity', label: 'Sales Activity', icon: BarChart3 },
          { id: 'forecast', label: 'Forecast', icon: TrendingUp },
          { id: 'team', label: 'Team Performance', icon: Award },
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

      {/* Pipeline Tab */}
      {activeTab === 'pipeline' && (
        <div className="grid gap-6">
          {/* Pipeline Stages */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 12 }}>
            {pipelineStages.map((stage, i) => (
              <motion.div
                key={stage.name}
                className="card"
                whileHover={{ y: -4 }}
                style={{ 
                  padding: 20, 
                  textAlign: 'center',
                  borderTop: `3px solid ${stage.color}`,
                  cursor: 'pointer'
                }}
              >
                <div style={{ 
                  fontSize: '2rem', 
                  fontWeight: 700, 
                  color: stage.color,
                  marginBottom: 4 
                }}>
                  {stage.value}
                </div>
                <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {stage.name}
                </div>
                {stage.amount > 0 && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
                    {formatCurrency(stage.amount)}
                  </div>
                )}
                {i > 0 && (
                  <div style={{ fontSize: '0.65rem', color: 'var(--text-dim)', marginTop: 8 }}>
                    {((stage.value / pipelineStages[i-1].value) * 100).toFixed(0)}% conversion
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          {/* Pipeline Funnel Chart */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>
            <div className="section-card">
              <h2 style={{ marginBottom: 20 }}>Pipeline Velocity</h2>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={salesActivity}>
                  <defs>
                    <linearGradient id="callsGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="emailsGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                  <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={12} />
                  <YAxis stroke="var(--text-muted)" fontSize={12} />
                  <Tooltip contentStyle={{ background: 'var(--surface-1)', border: '1px solid var(--border-color)' }} />
                  <Legend />
                  <Area type="monotone" dataKey="calls" stroke="#3b82f6" fill="url(#callsGradient)" name="Calls" />
                  <Area type="monotone" dataKey="emails" stroke="#8b5cf6" fill="url(#emailsGradient)" name="Emails" />
                  <Area type="monotone" dataKey="meetings" stroke="#10b981" fill="#10b98120" name="Meetings" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Win/Loss Ratio */}
            <div className="section-card">
              <h2 style={{ marginBottom: 20 }}>Win/Loss Analysis</h2>
              <ResponsiveContainer width="100%" height={200}>
                <RePieChart>
                  <Pie
                    data={[
                      { name: 'Won', value: 68 },
                      { name: 'Lost', value: 32 },
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    <Cell fill="#10b981" />
                    <Cell fill="#ef4444" />
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--surface-1)', border: '1px solid var(--border-color)' }} />
                  <Legend />
                </RePieChart>
              </ResponsiveContainer>
              <div style={{ textAlign: 'center', marginTop: 12 }}>
                <div style={{ fontSize: '2rem', fontWeight: 700, color: '#10b981' }}>68%</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Win Rate</div>
              </div>
            </div>
          </div>

          {/* AI Sales Insights */}
          <div className="section-card" style={{ background: `linear-gradient(135deg, ${agentConfig.color}08, transparent)` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <Sparkles size={20} color={agentConfig.color} />
              <h2 style={{ margin: 0 }}>AI Sales Insights</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
              {[
                { 
                  title: 'Deal at Risk', 
                  message: 'TechCorp Industries - no response in 48hrs',
                  action: 'Send breakup email',
                  priority: 'high'
                },
                { 
                  title: 'Upsell Opportunity', 
                  message: 'StartupXYZ ready for enterprise tier',
                  action: 'Schedule upgrade call',
                  priority: 'medium'
                },
                { 
                  title: 'Hot Lead Alert', 
                  message: 'New lead from enterprise trial signup',
                  action: 'Immediate outreach',
                  priority: 'high'
                },
              ].map((insight, i) => (
                <div key={i} style={{
                  padding: 16,
                  background: insight.priority === 'high' ? '#fef3c7' : 'var(--surface-1)',
                  borderRadius: 'var(--radius-lg)',
                  border: `1px solid ${insight.priority === 'high' ? '#fcd34d' : 'var(--border-color)'}`,
                }}>
                  <div style={{ fontWeight: 600, marginBottom: 4, color: 'var(--text-primary)' }}>{insight.title}</div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 12 }}>{insight.message}</p>
                  <button className="btn btn-ghost btn-sm" style={{ width: '100%' }}
                    onClick={() => callCSO('insight-' + i, `Sales insight: ${insight.title}. Situation: ${insight.message}. Recommended action: ${insight.action}. Write a specific, ready-to-use response — either an email draft, a call script, or a concrete action plan.`)}>
                    {aiLoading === 'insight-' + i ? <Loader2 size={12} style={{ animation: 'spin 1s linear infinite', marginRight: 4 }} /> : null}
                    {aiLoading === 'insight-' + i ? 'Generating…' : insight.action}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Leads Tab */}
      {activeTab === 'leads' && (
        <div className="grid gap-6">
          {/* Search and Filters */}
          <div className="section-card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1, position: 'relative' }}>
                <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  className="input-field"
                  placeholder="Search leads by company, contact, or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ paddingLeft: 40 }}
                />
              </div>
              <button className="btn btn-secondary">
                <Filter size={16} />
                Filter
              </button>
              <button className="btn btn-primary" style={{ background: agentConfig.color, borderColor: agentConfig.color }}>
                <Plus size={16} />
                New Lead
              </button>
            </div>
          </div>

          {/* Leads Table */}
          <div className="section-card" style={{ padding: 0, overflow: 'hidden' }}>
            <table style={{ margin: 0 }}>
              <thead>
                <tr>
                  <th style={{ padding: '16px 20px' }}>Lead</th>
                  <th>Stage</th>
                  <th>Value</th>
                  <th>Score</th>
                  <th>Last Activity</th>
                  <th>AI Insight</th>
                  <th style={{ textAlign: 'right', padding: '16px 20px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead.id} style={{ cursor: 'pointer' }} onClick={() => setSelectedLead(lead)}>
                    <td style={{ padding: '16px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{
                          width: 40,
                          height: 40,
                          borderRadius: 'var(--radius-lg)',
                          background: 'var(--surface-2)',
                          display: 'grid',
                          placeItems: 'center',
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          color: 'var(--text-primary)',
                        }}>
                          {lead.company.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{lead.company}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{lead.contact} · {lead.title}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="badge" style={{ 
                        background: `${getStageColor(lead.stage)}20`,
                        color: getStageColor(lead.stage),
                        border: `1px solid ${getStageColor(lead.stage)}40`,
                        fontSize: '0.75rem'
                      }}>
                        {lead.stage}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{formatCurrency(lead.value)}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          background: `${getScoreColor(lead.score)}20`,
                          display: 'grid',
                          placeItems: 'center',
                          color: getScoreColor(lead.score),
                          fontWeight: 600,
                          fontSize: '0.8rem',
                        }}>
                          {lead.score}
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{lead.lastActivity}</td>
                    <td>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{lead.aiInsight}</span>
                    </td>
                    <td style={{ textAlign: 'right', padding: '16px 20px' }}>
                      <button className="btn btn-ghost btn-sm" style={{ marginRight: 4 }}>
                        <Mail size={14} />
                      </button>
                      <button className="btn btn-ghost btn-sm" style={{ marginRight: 4 }}>
                        <Phone size={14} />
                      </button>
                      <button className="btn btn-ghost btn-sm">
                        <MoreHorizontal size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Lead Detail Modal (simplified) */}
          {selectedLead && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="section-card"
              style={{ 
                position: 'fixed',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: 600,
                maxWidth: '90vw',
                zIndex: 100,
                boxShadow: 'var(--shadow-xl)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 56,
                    height: 56,
                    borderRadius: 'var(--radius-xl)',
                    background: agentConfig.color,
                    display: 'grid',
                    placeItems: 'center',
                    color: 'white',
                    fontSize: '1.2rem',
                    fontWeight: 700,
                  }}>
                    {selectedLead.company.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h2 style={{ margin: 0 }}>{selectedLead.company}</h2>
                    <p style={{ margin: '4px 0 0 0', color: 'var(--text-muted)' }}>
                      {selectedLead.contact} · {selectedLead.title}
                    </p>
                  </div>
                </div>
                <button className="btn btn-ghost" onClick={() => setSelectedLead(null)}>✕</button>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 20 }}>
                <div style={{ textAlign: 'center', padding: 16, background: 'var(--surface-2)', borderRadius: 'var(--radius-lg)' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: agentConfig.color }}>{formatCurrency(selectedLead.value)}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Deal Value</div>
                </div>
                <div style={{ textAlign: 'center', padding: 16, background: 'var(--surface-2)', borderRadius: 'var(--radius-lg)' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: getScoreColor(selectedLead.score) }}>{selectedLead.score}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Lead Score</div>
                </div>
                <div style={{ textAlign: 'center', padding: 16, background: 'var(--surface-2)', borderRadius: 'var(--radius-lg)' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{selectedLead.stage}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Stage</div>
                </div>
              </div>

              <div style={{ marginBottom: 20 }}>
                <h3 style={{ fontSize: '1rem', marginBottom: 12 }}>AI Recommendations</h3>
                <p style={{ padding: 16, background: `${agentConfig.color}10`, borderRadius: 'var(--radius-lg)', border: `1px solid ${agentConfig.color}30` }}>
                  <Sparkles size={16} style={{ display: 'inline', marginRight: 8, color: agentConfig.color }} />
                  {selectedLead.aiInsight} Next action: {selectedLead.nextAction}
                </p>
              </div>

              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn btn-primary" style={{ flex: 1, background: agentConfig.color, borderColor: agentConfig.color }}
                  onClick={() => selectedLead && callCSO('email-' + selectedLead.id, `Write a personalised sales email to ${selectedLead.contact} at ${selectedLead.company} (${selectedLead.title}). Their current deal stage is ${selectedLead.stage} and score is ${selectedLead.score}. AI insight: ${selectedLead.aiInsight}. Write a compelling, concise outreach email to move them to the next stage.`)}>
                  {aiLoading === 'email-' + selectedLead?.id ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Send size={16} />}
                  {aiLoading === 'email-' + selectedLead?.id ? 'Drafting…' : 'Send Email'}
                </button>
                <button className="btn btn-secondary" style={{ flex: 1 }}>
                  <Phone size={16} />
                  Call Now
                </button>
                <button className="btn btn-secondary" style={{ flex: 1 }}>
                  <Calendar size={16} />
                  Schedule
                </button>
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* Forecast Tab */}
      {activeTab === 'forecast' && (
        <div className="grid gap-6">
          <div className="section-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div>
                <h2>Revenue Forecast (6 Months)</h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  Based on current pipeline velocity and historical conversion rates
                </p>
              </div>
              <div className="flex gap-2">
                <span className="badge neutral" style={{ background: '#dbeafe', color: '#1d4ed8' }}>Optimistic</span>
                <span className="badge neutral" style={{ background: '#f3e8ff', color: '#7c3aed' }}>Realistic</span>
                <span className="badge neutral" style={{ background: '#fee2e2', color: '#dc2626' }}>Conservative</span>
              </div>
            </div>
            
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={forecasts}>
                <defs>
                  <linearGradient id="optimistic" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="realistic" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="conservative" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickFormatter={(val) => `$${val/1000}k`} />
                <Tooltip contentStyle={{ background: 'var(--surface-1)', border: '1px solid var(--border-color)' }} formatter={(val) => formatCurrency(val)} />
                <Legend />
                <Area type="monotone" dataKey="optimistic" stroke="#3b82f6" fill="url(#optimistic)" name="Optimistic" />
                <Area type="monotone" dataKey="realistic" stroke="#8b5cf6" fill="url(#realistic)" name="Realistic" />
                <Area type="monotone" dataKey="conservative" stroke="#ef4444" fill="url(#conservative)" name="Conservative" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            {[
              { label: 'Best Case (6mo)', value: formatCurrency(3700000), change: '+85% growth', icon: ArrowUpRight },
              { label: 'Expected (6mo)', value: formatCurrency(3240000), change: '+62% growth', icon: TrendingUp },
              { label: 'Pipeline Coverage', value: '3.2x', change: 'Healthy ratio', icon: Layers },
              { label: 'Avg Sales Cycle', value: '42 days', change: '-8 days vs Q1', icon: Clock },
            ].map((stat, i) => {
              const Icon = stat.icon;
              return (
                <div key={i} className="kpi-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h3>{stat.label}</h3>
                    <Icon size={16} color={agentConfig.color} />
                  </div>
                  <div className="metric">{stat.value}</div>
                  <div className="metric-change up">{stat.change}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Team Tab */}
      {activeTab === 'team' && (
        <div className="grid gap-6">
          <div className="section-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2>Performance Leaderboard</h2>
              <button className="btn btn-secondary btn-sm">
                <Download size={14} />
                Export Report
              </button>
            </div>
            
            <div style={{ display: 'grid', gap: 16 }}>
              {teamPerformance.map((member, i) => (
                <div 
                  key={i} 
                  style={{ 
                    display: 'grid', 
                    gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr',
                    gap: 16,
                    padding: 20,
                    background: i === 0 ? `${agentConfig.color}10` : 'var(--surface-2)',
                    borderRadius: 'var(--radius-lg)',
                    border: `1px solid ${i === 0 ? agentConfig.color : 'var(--border-color)'}`,
                    alignItems: 'center',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      background: i === 0 ? agentConfig.color : i === 1 ? '#f59e0b' : 'var(--surface-3)',
                      display: 'grid',
                      placeItems: 'center',
                      color: i === 0 || i === 1 ? 'white' : 'var(--text-secondary)',
                    }}>
                      {i === 0 ? <Award size={20} /> : i === 1 ? <Bot size={20} /> : <Users size={20} />}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600 }}>{member.name}</div>
                      {i === 0 && <span className="badge success" style={{ fontSize: '0.65rem' }}>#1 This Month</span>}
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{member.deals}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Deals</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.25rem', fontWeight: 700, color: agentConfig.color }}>{formatCurrency(member.revenue)}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Revenue</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#10b981' }}>{member.winRate}%</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Win Rate</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    {i === 0 ? (
                      <span className="badge success">Top Performer</span>
                    ) : i === 1 ? (
                      <span className="badge blue">AI-Powered</span>
                    ) : (
                      <span className="badge neutral">Team Avg</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CSO Agent Coaching */}
          <div className="section-card" style={{ background: `linear-gradient(135deg, ${agentConfig.color}08, transparent)` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <Bot size={24} color={agentConfig.color} />
              <h2 style={{ margin: 0 }}>CSO Agent Coaching Insights</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
              <div style={{ padding: 16, background: 'var(--surface-1)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
                <h3 style={{ fontSize: '0.95rem', marginBottom: 8 }}>💡 Conversion Optimization</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Demo-to-proposal conversion is 50% (industry avg: 35%). Your product demos are highly effective. 
                  Consider adding a case study slide to increase proposal conversion.
                </p>
              </div>
              <div style={{ padding: 16, background: 'var(--surface-1)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
                <h3 style={{ fontSize: '0.95rem', marginBottom: 8 }}>⏰ Response Time</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Your avg response time is 2.3 hours. Leads contacted within 1 hour have 60% higher conversion. 
                  Enable auto-responses for after-hours inquiries.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* AI Result Panel */}
      {aiResult && (
        <div style={{ position: 'fixed', bottom: 24, right: 24, width: 480, maxHeight: 420, background: 'var(--surface-1)', border: `1px solid ${agentConfig.color}40`, borderRadius: 'var(--radius-xl)', boxShadow: '0 20px 60px rgba(0,0,0,0.4)', overflow: 'hidden', zIndex: 999, display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: `${agentConfig.color}10` }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: agentConfig.color }}>CSO Agent · {aiResult.provider || 'AI'}</span>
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

export default CSOAgent;
