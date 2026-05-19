import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Crown, Target, TrendingUp, Users, Briefcase, Lightbulb,
  AlertTriangle, CheckCircle2, Clock, ArrowRight, Sparkles,
  FileText, BarChart3, Globe, Shield, Zap, Brain,
  ChevronRight, Plus, Send, MessageSquare, GitBranch
} from 'lucide-react';
import { useAgentStore, AGENT_TYPES } from '../lib/agentStore';
import { agents as agentsApi } from '../lib/api.js';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const CEOAgent = () => {
  const { agents, addAgentTask, completeAgentTask, addNotification } = useAgentStore();
  const [activeTab, setActiveTab] = useState('strategy');
  const [isGenerating, setIsGenerating] = useState(false);
  const [strategyInput, setStrategyInput] = useState('');
  const [aiResult, setAiResult] = useState(null);
  const [moduleLoading, setModuleLoading] = useState(null);
  const [boardDeckLoading, setBoardDeckLoading] = useState(false);
  const [boardDeck, setBoardDeck] = useState(null);

  const agentConfig = AGENT_TYPES.CEO;
  const agentData = agents.ceo;

  const strategyModules = [
    {
      id: 'vision',
      title: 'Vision & Mission',
      icon: Globe,
      description: 'Define company vision, mission statement, and core values',
      status: 'ready',
    },
    {
      id: 'okrs',
      title: 'OKR Management',
      icon: Target,
      description: 'Set and track Objectives and Key Results',
      status: 'ready',
    },
    {
      id: 'board',
      title: 'Board Reports',
      icon: FileText,
      description: 'Generate investor and board update decks',
      status: 'ready',
    },
    {
      id: 'decisions',
      title: 'Decision Framework',
      icon: Brain,
      description: 'Structured decision-making with pros/cons analysis',
      status: 'ready',
    },
    {
      id: 'risk',
      title: 'Risk Assessment',
      icon: Shield,
      description: 'Identify and mitigate business risks',
      status: 'ready',
    },
    {
      id: 'partnerships',
      title: 'Partnership Strategy',
      icon: Users,
      description: 'Strategic partnership evaluation and outreach',
      status: 'ready',
    },
  ];

  const sampleDecisions = [
    {
      id: 1,
      title: 'Should we expand to Europe in Q3?',
      context: 'Market opportunity in EU fintech sector',
      pros: ['€2.3B addressable market', 'Lower CAC than US', 'English-speaking markets available'],
      cons: ['GDPR compliance costs', 'Need local payment rails', '€500K setup cost'],
      recommendation: 'Proceed with UK/Ireland pilot in Q3, full EU rollout Q1 2025',
      confidence: 85,
      status: 'pending',
    },
    {
      id: 2,
      title: 'Series B timing strategy',
      context: 'Current runway: 14 months, $2M ARR',
      pros: ['Strong growth trajectory', 'Market conditions favorable', 'Competitive pressure'],
      cons: ['Dilution concern', 'Could wait for $3M ARR', 'Need more case studies'],
      recommendation: 'Start conversations now, close in 6 months at $3.5M ARR',
      confidence: 92,
      status: 'approved',
    },
  ];

  const okrs = [
    {
      objective: 'Become the #1 AI C-Suite platform for startups',
      keyResults: [
        { metric: 'Monthly Active Users', target: 10000, current: 6500, unit: 'users' },
        { metric: 'Enterprise Customers', target: 50, current: 23, unit: 'companies' },
        { metric: 'NPS Score', target: 70, current: 62, unit: 'score' },
      ],
      quarter: 'Q2 2026',
    },
    {
      objective: 'Achieve product-market fit in 3 verticals',
      keyResults: [
        { metric: 'SaaS Startups', target: 30, current: 18, unit: 'customers' },
        { metric: 'E-commerce', target: 25, current: 12, unit: 'customers' },
        { metric: 'Fintech', target: 20, current: 8, unit: 'customers' },
      ],
      quarter: 'Q2 2026',
    },
  ];

  const handleGenerateStrategy = async () => {
    if (!strategyInput.trim()) return;
    setIsGenerating(true);
    setAiResult(null);
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const data = await agentsApi.chat('ceo', {
        message: strategyInput,
        sessionId: user.id || 'default',
        userEmail: user.email,
      });
      setAiResult({ question: strategyInput, answer: data.response, provider: data.provider });
      addAgentTask('ceo', { title: 'Strategic Analysis: ' + strategyInput.slice(0, 40), type: 'strategy', priority: 'high' });
    } catch (err) {
      setAiResult({ question: strategyInput, answer: `Error: ${err.message}`, error: true });
    } finally {
      setIsGenerating(false);
      setStrategyInput('');
    }
  };

  const handleModuleClick = async (module) => {
    setModuleLoading(module.id);
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const data = await agentsApi.chat('ceo', {
        message: `Help me with: ${module.title}. ${module.description}. Give me a structured plan with specific next steps.`,
        sessionId: user.id || 'default',
        userEmail: user.email,
      });
      setAiResult({ question: module.title, answer: data.response, provider: data.provider });
    } catch (err) {
      setAiResult({ question: module.title, answer: `Error: ${err.message}`, error: true });
    } finally {
      setModuleLoading(null);
    }
  };

  const handleGenerateBoardDeck = async () => {
    setBoardDeckLoading(true);
    setBoardDeck(null);
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const data = await agentsApi.chat('ceo', {
        message: 'Generate a complete Q2 2026 board deck outline with: Executive Summary, Financial Highlights, Key Metrics, Product Milestones, Hiring Plan, Strategic Initiatives, and Fundraising Update. Use realistic numbers and be specific.',
        sessionId: user.id || 'default',
        userEmail: user.email,
      });
      setBoardDeck(data.response);
    } catch (err) {
      setBoardDeck(`Error generating board deck: ${err.message}`);
    } finally {
      setBoardDeckLoading(false);
    }
  };

  return (
    <div className="page-shell">
      {/* Header */}
      <div className="page-header">
        <div className="page-title">
          <div className="eyebrow" style={{ color: agentConfig.color }}>
            <Crown size={14} style={{ marginRight: 6, display: 'inline' }} />
            Executive Agent
          </div>
          <h1 className="heading-display">{agentConfig.fullName}</h1>
          <p className="lead-copy">{agentConfig.description}</p>
        </div>
        <div className="flex gap-3">
          <button className="btn btn-secondary">
            <Brain size={16} />
            Board Meeting
          </button>
          <button className="btn btn-primary" style={{ background: agentConfig.color, borderColor: agentConfig.color }}>
            <Sparkles size={16} />
            Strategic Session
          </button>
        </div>
      </div>

      {/* Agent Status Bar */}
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
          <Crown size={24} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
            CEO Agent is {agentData.status}
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {agentData.tasks.length} active tasks · {agentData.emails.length} emails handled today
          </div>
        </div>
        <div className="flex gap-2">
          {agentConfig.capabilities.slice(0, 4).map(cap => (
            <span key={cap} className="badge neutral">{cap}</span>
          ))}
          <span className="badge neutral">+{agentConfig.capabilities.length - 4} more</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {[
          { id: 'strategy', label: 'Strategy Hub', icon: Lightbulb },
          { id: 'okrs', label: 'OKRs', icon: Target },
          { id: 'decisions', label: 'Decisions', icon: Brain },
          { id: 'board', label: 'Board Room', icon: Briefcase },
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

      {/* Strategy Hub Tab */}
      {activeTab === 'strategy' && (
        <div className="grid gap-6">
          {/* Strategy Generator */}
          <div className="section-card" style={{ background: `linear-gradient(135deg, ${agentConfig.color}08, transparent)` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <div style={{
                width: 40,
                height: 40,
                borderRadius: 'var(--radius-lg)',
                background: agentConfig.color,
                display: 'grid',
                placeItems: 'center',
                color: 'white',
              }}>
                <Sparkles size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  Strategic Analysis Engine
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Describe any strategic challenge and I'll analyze it with frameworks
                </p>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: 12 }}>
              <input
                type="text"
                className="input-field"
                placeholder="E.g., Should we enter the enterprise market? What's our competitive moat?"
                value={strategyInput}
                onChange={(e) => setStrategyInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleGenerateStrategy()}
                style={{ flex: 1 }}
              />
              <button
                className="btn btn-primary"
                onClick={handleGenerateStrategy}
                disabled={isGenerating || !strategyInput.trim()}
                style={{ 
                  background: agentConfig.color, 
                  borderColor: agentConfig.color,
                  minWidth: 140,
                  position: 'relative'
                }}
              >
                {isGenerating ? (
                  <>
                    <div className="pulse-dot" style={{ width: 8, height: 8, marginRight: 8 }} />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Brain size={16} />
                    Analyze
                  </>
                )}
              </button>
            </div>
          </div>

          {/* AI Result Panel */}
          {aiResult && (
            <div style={{ padding: '20px 24px', background: aiResult.error ? 'rgba(239,68,68,0.08)' : `${agentConfig.color}08`, border: `1px solid ${aiResult.error ? '#ef4444' : agentConfig.color}30`, borderRadius: 'var(--radius-lg)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: agentConfig.color }}>
                  <Sparkles size={12} style={{ display: 'inline', marginRight: 4 }} />
                  CEO Agent · {aiResult.provider || 'AI'} · re: {aiResult.question.slice(0, 50)}
                </div>
                <button onClick={() => setAiResult(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '1rem' }}>✕</button>
              </div>
              <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.75, whiteSpace: 'pre-wrap', maxHeight: 400, overflowY: 'auto' }}>{aiResult.answer}</div>
              <button onClick={() => navigator.clipboard.writeText(aiResult.answer)} style={{ marginTop: 12, background: 'none', border: `1px solid ${agentConfig.color}40`, borderRadius: 8, padding: '4px 12px', fontSize: '0.78rem', color: agentConfig.color, cursor: 'pointer' }}>Copy</button>
            </div>
          )}

          {/* Strategy Modules Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {strategyModules.map((module) => {
              const Icon = module.icon;
              const loading = moduleLoading === module.id;
              return (
                <motion.div
                  key={module.id}
                  className="card card-hover"
                  whileHover={{ y: -4 }}
                  onClick={() => !loading && handleModuleClick(module)}
                  style={{ padding: 24, cursor: loading ? 'wait' : 'pointer', opacity: loading ? 0.7 : 1 }}
                >
                  <div style={{
                    width: 44, height: 44, borderRadius: 'var(--radius-lg)',
                    background: `${agentConfig.color}15`, display: 'grid',
                    placeItems: 'center', marginBottom: 16,
                  }}>
                    {loading ? <div style={{ width: 20, height: 20, border: `2px solid ${agentConfig.color}`, borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> : <Icon size={22} color={agentConfig.color} />}
                  </div>
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>{module.title}</h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{module.description}</p>
                  <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 4, color: agentConfig.color, fontSize: '0.85rem', fontWeight: 500 }}>
                    {loading ? 'Thinking…' : 'Launch'} <ChevronRight size={14} />
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Quick Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            {[
              { label: 'Strategic Decisions', value: '12', change: '+3 this week', icon: Brain },
              { label: 'OKRs On Track', value: '8/10', change: '80% progress', icon: Target },
              { label: 'Board Reports', value: '3', change: 'Next: June 15', icon: FileText },
              { label: 'Risk Alerts', value: '2', change: 'Low severity', icon: AlertTriangle },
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

      {/* OKRs Tab */}
      {activeTab === 'okrs' && (
        <div className="grid gap-6">
          {okrs.map((okr, i) => (
            <div key={i} className="section-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <div>
                  <span className="badge blue" style={{ marginBottom: 8, display: 'inline-block' }}>
                    {okr.quarter}
                  </span>
                  <h2 style={{ marginTop: 8 }}>{okr.objective}</h2>
                </div>
                <button className="btn btn-secondary btn-sm">
                  <Plus size={14} />
                  Add KR
                </button>
              </div>
              
              <div style={{ display: 'grid', gap: 16 }}>
                {okr.keyResults.map((kr, j) => {
                  const progress = (kr.current / kr.target) * 100;
                  return (
                    <div key={j} style={{ 
                      padding: 20, 
                      background: 'var(--surface-2)', 
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--border-color)'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                        <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{kr.metric}</span>
                        <span style={{ fontWeight: 600, color: agentConfig.color }}>
                          {kr.current.toLocaleString()} / {kr.target.toLocaleString()} {kr.unit}
                        </span>
                      </div>
                      <div className="progress-track">
                        <div 
                          className="progress-fill" 
                          style={{ width: `${progress}%`, background: progress >= 80 ? '#10b981' : agentConfig.color }}
                        />
                      </div>
                      <div style={{ marginTop: 8, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {progress.toFixed(0)}% complete
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Decisions Tab */}
      {activeTab === 'decisions' && (
        <div className="grid gap-6">
          <div className="section-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2>Pending Strategic Decisions</h2>
              <button className="btn btn-primary" style={{ background: agentConfig.color, borderColor: agentConfig.color }}>
                <Plus size={16} />
                New Decision
              </button>
            </div>
            
            <div style={{ display: 'grid', gap: 16 }}>
              {sampleDecisions.map((decision) => (
                <div 
                  key={decision.id} 
                  className="card"
                  style={{ 
                    padding: 24,
                    borderLeft: `4px solid ${decision.status === 'approved' ? '#10b981' : agentConfig.color}`
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{decision.title}</h3>
                    <span className={`badge ${decision.status === 'approved' ? 'success' : 'warning'}`}>
                      {decision.status === 'approved' ? 'Approved' : 'Pending'}
                    </span>
                  </div>
                  
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
                    {decision.context}
                  </p>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 16 }}>
                    <div>
                      <h4 style={{ fontSize: '0.8rem', fontWeight: 600, color: '#10b981', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        <CheckCircle2 size={12} style={{ display: 'inline', marginRight: 4 }} />
                        Pros
                      </h4>
                      <ul style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', paddingLeft: 16 }}>
                        {decision.pros.map((pro, i) => (
                          <li key={i} style={{ marginBottom: 4 }}>{pro}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 style={{ fontSize: '0.8rem', fontWeight: 600, color: '#e11d48', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        <AlertTriangle size={12} style={{ display: 'inline', marginRight: 4 }} />
                        Cons
                      </h4>
                      <ul style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', paddingLeft: 16 }}>
                        {decision.cons.map((con, i) => (
                          <li key={i} style={{ marginBottom: 4 }}>{con}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  
                  <div style={{ 
                    padding: 16, 
                    background: `${agentConfig.color}10`, 
                    borderRadius: 'var(--radius-md)',
                    border: `1px solid ${agentConfig.color}30`,
                    marginBottom: 12
                  }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: agentConfig.color, marginBottom: 4 }}>
                      <Sparkles size={12} style={{ display: 'inline', marginRight: 4 }} />
                      AI Recommendation ({decision.confidence}% confidence)
                    </div>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{decision.recommendation}</p>
                  </div>
                  
                  {decision.status === 'pending' && (
                    <div style={{ display: 'flex', gap: 12 }}>
                      <button className="btn btn-primary" style={{ flex: 1, background: '#10b981', borderColor: '#10b981' }}>
                        <CheckCircle2 size={16} />
                        Approve
                      </button>
                      <button className="btn btn-secondary" style={{ flex: 1 }}>
                        <MessageSquare size={16} />
                        Discuss
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Board Room Tab */}
      {activeTab === 'board' && (
        <div className="grid gap-6">
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>
            <div className="section-card">
              <h2 style={{ marginBottom: 20 }}>Upcoming Board Meeting</h2>
              <div style={{ 
                padding: 24, 
                background: 'var(--surface-2)', 
                borderRadius: 'var(--radius-lg)',
                marginBottom: 20
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 4 }}>Q2 2026 Board Review</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>June 15, 2026 · 10:00 AM PST · Zoom</p>
                  </div>
                  <span className="badge blue">In 26 days</span>
                </div>
                
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {['Financial Review', 'Product Roadmap', 'Hiring Plan', 'Fundraising Update'].map(item => (
                    <span key={item} className="badge neutral">{item}</span>
                  ))}
                </div>
              </div>
              
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 12 }}>AI-Generated Agenda</h3>
              <div style={{ display: 'grid', gap: 12 }}>
                {[
                  { title: 'Financial Performance', status: 'ready', time: '20 min' },
                  { title: 'Key Metrics Dashboard', status: 'ready', time: '15 min' },
                  { title: 'Product Milestones', status: 'ready', time: '15 min' },
                  { title: 'Hiring & Team', status: 'ready', time: '10 min' },
                  { title: 'Strategic Initiatives', status: 'generating', time: '20 min' },
                ].map((item, i) => (
                  <div key={i} style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 12,
                    padding: 12,
                    background: 'var(--surface-1)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-color)'
                  }}>
                    <span style={{ 
                      width: 24, 
                      height: 24, 
                      borderRadius: '50%', 
                      background: item.status === 'ready' ? '#dcfce7' : '#fef3c7',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: '0.75rem',
                      color: item.status === 'ready' ? '#15803d' : '#d97706'
                    }}>
                      {item.status === 'ready' ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                    </span>
                    <span style={{ flex: 1, fontWeight: 500 }}>{item.title}</span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{item.time}</span>
                  </div>
                ))}
              </div>
              
              {boardDeck && (
                <div style={{ padding: '16px 20px', background: `${agentConfig.color}08`, border: `1px solid ${agentConfig.color}30`, borderRadius: 'var(--radius-lg)', marginTop: 16, maxHeight: 400, overflowY: 'auto' }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: agentConfig.color, marginBottom: 10 }}>📊 AI-Generated Board Deck</div>
                  <pre style={{ fontSize: '0.83rem', color: 'var(--text-secondary)', whiteSpace: 'pre-wrap', lineHeight: 1.7, margin: 0 }}>{boardDeck}</pre>
                  <button onClick={() => navigator.clipboard.writeText(boardDeck)} style={{ marginTop: 10, background: 'none', border: `1px solid ${agentConfig.color}40`, borderRadius: 8, padding: '4px 12px', fontSize: '0.78rem', color: agentConfig.color, cursor: 'pointer' }}>Copy</button>
                </div>
              )}
              <div style={{ marginTop: 20, display: 'flex', gap: 12 }}>
                <button className="btn btn-primary" onClick={handleGenerateBoardDeck} disabled={boardDeckLoading} style={{ flex: 1, background: agentConfig.color, borderColor: agentConfig.color }}>
                  {boardDeckLoading ? <><div style={{ width: 14, height: 14, border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> Generating…</> : <><FileText size={16} /> Generate Board Deck</>}
                </button>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => { if (boardDeck) navigator.clipboard.writeText(boardDeck); }}>
                  <Send size={16} />
                  {boardDeck ? 'Copy to Clipboard' : 'Email to Board'}
                </button>
              </div>
            </div>
            
            <div>
              <div className="section-card" style={{ marginBottom: 20 }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16 }}>Board Members</h3>
                <div style={{ display: 'grid', gap: 12 }}>
                  {[
                    { name: 'You (Founder/CEO)', role: 'Chair', status: 'active' },
                    { name: 'Sarah Chen', role: 'Lead Investor', status: 'active' },
                    { name: 'Marcus Webb', role: 'Independent', status: 'pending' },
                    { name: 'AI CEO Agent', role: 'AI Advisor', status: 'active', isAI: true },
                  ].map((member, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{
                        width: 36,
                        height: 36,
                        borderRadius: '50%',
                        background: member.isAI ? agentConfig.color : 'var(--surface-3)',
                        display: 'grid',
                        placeItems: 'center',
                        color: member.isAI ? 'white' : 'var(--text-secondary)',
                        fontSize: '0.85rem',
                        fontWeight: 600,
                      }}>
                        {member.isAI ? <Crown size={16} /> : member.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>{member.name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{member.role}</div>
                      </div>
                      <span className={`badge ${member.status === 'active' ? 'success' : 'neutral'}`} style={{ fontSize: '0.7rem' }}>
                        {member.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="section-card">
                <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16 }}>Quick Actions</h3>
                <div style={{ display: 'grid', gap: 8 }}>
                  {[
                    { label: 'Schedule Emergency Meeting', icon: Zap },
                    { label: 'Share Investor Update', icon: Send },
                    { label: 'Request Board Feedback', icon: MessageSquare },
                    { label: 'View Past Minutes', icon: FileText },
                  ].map((action, i) => {
                    const Icon = action.icon;
                    return (
                      <button key={i} className="btn btn-ghost" style={{ justifyContent: 'flex-start' }}>
                        <Icon size={16} />
                        {action.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CEOAgent;

// spin keyframe injected
const styleTag = document.createElement('style');
if (!document.getElementById('ceo-spin')) {
  styleTag.id = 'ceo-spin';
  styleTag.textContent = '@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }';
  document.head.appendChild(styleTag);
}
