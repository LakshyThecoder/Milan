import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, MessageSquare, Send, Sparkles, Brain, Target,
  TrendingUp, DollarSign, Megaphone, Cpu, Crown, Zap,
  Clock, CheckCircle2, AlertCircle, Plus, ChevronRight,
  MoreHorizontal, FileText, Mic, Image as ImageIcon,
  Paperclip, X, RefreshCw, Bot, User
} from 'lucide-react';
import { useAgentStore, AGENT_TYPES } from '../lib/agentStore';

const AgentCollaboration = () => {
  const {
    collaborations,
    startCollaboration,
    addCollaborationMessage,
    agents,
    userEmail,
    getAgentEmails,
  } = useAgentStore();

  const [activeCollab, setActiveCollab] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [showNewCollab, setShowNewCollab] = useState(false);
  const [selectedAgents, setSelectedAgents] = useState([]);
  const [collabTopic, setCollabTopic] = useState('');
  const [isAiTyping, setIsAiTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const agentEmails = getAgentEmails();
  const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';
  function apiFetch(path, options = {}) {
    const token = localStorage.getItem('token');
    return fetch(`${API}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });
  }

  const sampleCollaborations = [
    {
      id: 1,
      topic: 'Q3 Fundraising Strategy',
      agents: ['ceo', 'cfo'],
      messages: [
        {
          id: 1,
          agentId: 'user',
          text: 'We need to prepare for our Series A. What should our approach be?',
          timestamp: '2026-05-18T10:00:00Z',
        },
        {
          id: 2,
          agentId: 'ceo',
          text: 'From a strategic perspective, I recommend we focus on demonstrating product-market fit with our current customer base. We should have at least 3 case studies ready and a clear expansion plan for 2 new verticals.',
          timestamp: '2026-05-18T10:00:15Z',
        },
        {
          id: 3,
          agentId: 'cfo',
          text: 'Financially, we need to show 6+ months of consistent 20%+ MoM growth. Current projections show $2.4M ARR by Q3, which is strong. I\'ll prepare detailed financials showing our unit economics and path to profitability.',
          timestamp: '2026-05-18T10:00:45Z',
        },
        {
          id: 4,
          agentId: 'ceo',
          text: 'Perfect. Let\'s also prepare a competitive analysis showing our moat. CFO, can you get the financial deck ready by next week?',
          timestamp: '2026-05-18T10:01:00Z',
        },
        {
          id: 5,
          agentId: 'cfo',
          text: 'Absolutely. I\'ll also include a sensitivity analysis for different valuation scenarios. Expect the draft by Friday.',
          timestamp: '2026-05-18T10:01:30Z',
        },
      ],
      createdAt: '2026-05-18T10:00:00Z',
      lastActivity: '2026-05-18T10:01:30Z',
    },
    {
      id: 2,
      topic: 'Product Launch Marketing Campaign',
      agents: ['ceo', 'cmo', 'cso'],
      messages: [
        {
          id: 1,
          agentId: 'user',
          text: 'We\'re launching the C-Suite collaboration feature next month. How should we position this?',
          timestamp: '2026-05-17T14:00:00Z',
        },
        {
          id: 2,
          agentId: 'cmo',
          text: 'This is huge! "Your entire C-Suite, powered by AI - work together like never before." I\'ll create a full campaign: thought leadership, social media blitz, email sequences, and a launch event.',
          timestamp: '2026-05-17T14:00:20Z',
        },
        {
          id: 3,
          agentId: 'cso',
          text: 'From a sales perspective, this addresses the "too many tools" objection we often hear. We can offer early access to our pipeline and get case studies quickly. I\'ll brief the sales team on the value prop.',
          timestamp: '2026-05-17T14:00:50Z',
        },
        {
          id: 4,
          agentId: 'ceo',
          text: 'Great alignment. Let\'s position this as the future of work - having AI co-founders that actually collaborate. CMO, prioritize Product Hunt and TechCrunch coverage. CSO, prepare demo scripts showing the collaboration in action.',
          timestamp: '2026-05-17T14:01:15Z',
        },
      ],
      createdAt: '2026-05-17T14:00:00Z',
      lastActivity: '2026-05-17T14:01:15Z',
    },
  ];

  const agentColors = {
    ceo: '#8b5cf6',
    cfo: '#10b981',
    cso: '#f59e0b',
    cmo: '#3b82f6',
    cto: '#ec4899',
    user: '#6b7280',
  };

  const agentIcons = {
    ceo: Crown,
    cfo: DollarSign,
    cso: Target,
    cmo: Megaphone,
    cto: Cpu,
    user: User,
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeCollab?.messages, isAiTyping]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !activeCollab) return;

    const msgText = newMessage;
    const userMessage = {
      id: Date.now(),
      agentId: 'user',
      text: msgText,
      timestamp: new Date().toISOString(),
    };

    // Immutably add user message
    setActiveCollab(prev => ({
      ...prev,
      messages: [...prev.messages, userMessage],
      lastActivity: new Date().toISOString(),
    }));
    setNewMessage('');
    setIsAiTyping(true);

    try {
      const res = await apiFetch('/api/agents/collaborate', {
        method: 'POST',
        body: JSON.stringify({
          topic: activeCollab.topic,
          agents: activeCollab.agents,
          userEmail,
          context: { recentMessage: msgText },
        }),
      });

      if (res.ok) {
        const data = await res.json();
        // Parse the summary into per-agent messages
        const agentMessages = activeCollab.agents.map((agentId, i) => ({
          id: Date.now() + i + 1,
          agentId,
          text: data.summary || `Analyzed: ${msgText}`,
          timestamp: new Date().toISOString(),
        }));
        setActiveCollab(prev => ({
          ...prev,
          messages: [...prev.messages, ...agentMessages],
          lastActivity: new Date().toISOString(),
        }));
      } else {
        // Fallback if backend unavailable
        const fallback = {
          id: Date.now() + 1,
          agentId: activeCollab.agents[0] || 'ceo',
          text: `I've reviewed your point on "${msgText}". Let me coordinate with the team on this.`,
          timestamp: new Date().toISOString(),
        };
        setActiveCollab(prev => ({
          ...prev,
          messages: [...prev.messages, fallback],
        }));
      }
    } catch {
      const fallback = {
        id: Date.now() + 1,
        agentId: activeCollab.agents[0] || 'ceo',
        text: `I've noted your point on "${msgText}". We will discuss this in our next sync.`,
        timestamp: new Date().toISOString(),
      };
      setActiveCollab(prev => ({
        ...prev,
        messages: [...prev.messages, fallback],
      }));
    } finally {
      setIsAiTyping(false);
    }
  };

  const startNewCollaboration = () => {
    if (!collabTopic.trim() || selectedAgents.length === 0) return;
    
    const newCollab = {
      id: Date.now(),
      topic: collabTopic,
      agents: selectedAgents,
      messages: [
        {
          id: Date.now(),
          agentId: 'user',
          text: `Let's discuss: ${collabTopic}`,
          timestamp: new Date().toISOString(),
        },
      ],
      createdAt: new Date().toISOString(),
      lastActivity: new Date().toISOString(),
    };
    
    sampleCollaborations.unshift(newCollab);
    setActiveCollab(newCollab);
    setShowNewCollab(false);
    setCollabTopic('');
    setSelectedAgents([]);
  };

  const currentCollab = activeCollab || sampleCollaborations[0];

  return (
    <div className="page-shell">
      {/* Header */}
      <div className="page-header">
        <div className="page-title">
          <div className="eyebrow" style={{ color: '#8b5cf6' }}>
            <Users size={14} style={{ marginRight: 6, display: 'inline' }} />
            Multi-Agent Collaboration
          </div>
          <h1 className="heading-display">Agent War Room</h1>
          <p className="lead-copy">
            Bring your AI C-Suite together. Have your CEO, CFO, CSO, and CMO collaborate on strategic decisions in real-time.
          </p>
        </div>
        <button
          className="btn btn-primary"
          style={{ background: '#8b5cf6', borderColor: '#8b5cf6' }}
          onClick={() => setShowNewCollab(true)}
        >
          <Plus size={16} />
          New Collaboration
        </button>
      </div>

      {/* Collaboration Interface */}
      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 20, height: 'calc(100vh - 280px)', minHeight: 500 }}>
        {/* Sidebar - Collaboration List */}
        <div className="section-card" style={{ padding: 0, display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: 20, borderBottom: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700 }}>Active Collaborations</h3>
          </div>
          <div style={{ flex: 1, overflow: 'auto' }}>
            {sampleCollaborations.map((collab) => (
              <div
                key={collab.id}
                onClick={() => setActiveCollab(collab)}
                style={{
                  padding: 16,
                  borderBottom: '1px solid var(--border-color)',
                  cursor: 'pointer',
                  background: activeCollab?.id === collab.id ? 'var(--surface-2)' : 'transparent',
                  transition: 'background 0.2s',
                }}
              >
                <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 8, color: 'var(--text-primary)' }}>
                  {collab.topic}
                </div>
                <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
                  {collab.agents.map((agentId) => (
                    <div
                      key={agentId}
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: '50%',
                        background: agentColors[agentId],
                        display: 'grid',
                        placeItems: 'center',
                        color: 'white',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                      }}
                    >
                      {agentId.toUpperCase()}
                    </div>
                  ))}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {collab.messages.length} messages · {new Date(collab.lastActivity).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="section-card" style={{ padding: 0, display: 'flex', flexDirection: 'column' }}>
          {/* Chat Header */}
          <div style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <div>
              <h2 style={{ fontSize: '1.1rem', margin: 0 }}>{currentCollab?.topic}</h2>
              <div style={{ display: 'flex', gap: 8, marginTop: 4, alignItems: 'center' }}>
                {currentCollab?.agents.map((agentId) => (
                  <div
                    key={agentId}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '2px 8px',
                      background: `${agentColors[agentId]}15`,
                      borderRadius: 'var(--radius-full)',
                      border: `1px solid ${agentColors[agentId]}30`,
                    }}
                  >
                    <div
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        background: agentColors[agentId],
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      <div style={{ color: 'white', fontSize: '0.5rem', fontWeight: 700 }}>
                        {agentId.toUpperCase()}
                      </div>
                    </div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: agentColors[agentId] }}>
                      {AGENT_TYPES[agentId.toUpperCase()]?.name || agentId.toUpperCase()}
                    </span>
                  </div>
                ))}
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: 8 }}>
                  + You
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="btn btn-ghost btn-sm">
                <FileText size={14} />
                Export
              </button>
              <button className="btn btn-ghost btn-sm">
                <MoreHorizontal size={14} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1,
            overflow: 'auto',
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}>
            {currentCollab?.messages.map((message, i) => {
              const isUser = message.agentId === 'user';
              const Icon = agentIcons[message.agentId] || User;
              
              return (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    display: 'flex',
                    gap: 12,
                    flexDirection: isUser ? 'row-reverse' : 'row',
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      background: isUser ? '#6b7280' : agentColors[message.agentId],
                      display: 'grid',
                      placeItems: 'center',
                      color: 'white',
                      flexShrink: 0,
                    }}
                  >
                    {isUser ? <User size={18} /> : <Icon size={18} />}
                  </div>
                  <div style={{ maxWidth: '70%' }}>
                    <div
                      style={{
                        padding: 12,
                        borderRadius: isUser ? 'var(--radius-lg) 0 var(--radius-lg) var(--radius-lg)' : '0 var(--radius-lg) var(--radius-lg) var(--radius-lg)',
                        background: isUser ? '#3b82f6' : 'var(--surface-2)',
                        color: isUser ? 'white' : 'var(--text-primary)',
                      }}
                    >
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 4, opacity: 0.8 }}>
                        {isUser ? 'You' : AGENT_TYPES[message.agentId.toUpperCase()]?.fullName || message.agentId.toUpperCase()}
                      </div>
                      <div style={{ fontSize: '0.95rem', lineHeight: 1.5 }}>{message.text}</div>
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 4, marginLeft: isUser ? 0 : 4, marginRight: isUser ? 4 : 0, textAlign: isUser ? 'right' : 'left' }}>
                      {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </motion.div>
              );
            })}
            
            {isAiTyping && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{ display: 'flex', gap: 12, alignItems: 'center' }}
              >
                <div style={{ display: 'flex', gap: 4 }}>
                  {currentCollab?.agents.map((agentId) => (
                    <div
                      key={agentId}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: agentColors[agentId],
                        display: 'grid',
                        placeItems: 'center',
                        color: 'white',
                        fontSize: '0.6rem',
                      }}
                    >
                      {agentId.toUpperCase()}
                    </div>
                  ))}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} />
                  Agents are collaborating...
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div style={{
            padding: 16,
            borderTop: '1px solid var(--border-color)',
            display: 'flex',
            gap: 12,
            alignItems: 'center',
          }}>
            <button className="btn btn-ghost btn-icon">
              <Paperclip size={18} />
            </button>
            <button className="btn btn-ghost btn-icon">
              <ImageIcon size={18} />
            </button>
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Ask your C-Suite agents anything..."
              style={{
                flex: 1,
                padding: '10px 16px',
                borderRadius: 'var(--radius-xl)',
                border: '1px solid var(--border-color)',
                background: 'var(--surface-2)',
                fontSize: '0.9rem',
                outline: 'none',
              }}
            />
            <button className="btn btn-ghost btn-icon">
              <Mic size={18} />
            </button>
            <button
              className="btn btn-primary"
              onClick={handleSendMessage}
              disabled={!newMessage.trim() || isAiTyping}
              style={{ background: '#8b5cf6', borderColor: '#8b5cf6' }}
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* New Collaboration Modal */}
      <AnimatePresence>
        {showNewCollab && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.5)',
              display: 'grid',
              placeItems: 'center',
              zIndex: 100,
              backdropFilter: 'blur(4px)',
            }}
            onClick={() => setShowNewCollab(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              style={{
                width: 500,
                maxWidth: '90vw',
                background: 'var(--surface-1)',
                borderRadius: 'var(--radius-2xl)',
                padding: 32,
                boxShadow: 'var(--shadow-xl)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <h2 style={{ margin: 0 }}>Start New Collaboration</h2>
                <button className="btn btn-ghost" onClick={() => setShowNewCollab(false)}>
                  <X size={18} />
                </button>
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>
                  Topic or Question
                </label>
                <input
                  type="text"
                  value={collabTopic}
                  onChange={(e) => setCollabTopic(e.target.value)}
                  placeholder="E.g., Should we expand to Europe?"
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--border-color)',
                    fontSize: '0.95rem',
                  }}
                />
              </div>

              <div style={{ marginBottom: 24 }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: 8 }}>
                  Select Agents to Include
                </label>
                <div style={{ display: 'grid', gap: 8 }}>
                  {['ceo', 'cfo', 'cso', 'cmo'].map((agentId) => {
                    const isSelected = selectedAgents.includes(agentId);
                    const Icon = agentIcons[agentId];
                    const agentName = AGENT_TYPES[agentId.toUpperCase()]?.name;
                    
                    return (
                      <div
                        key={agentId}
                        onClick={() => {
                          if (isSelected) {
                            setSelectedAgents(selectedAgents.filter((id) => id !== agentId));
                          } else {
                            setSelectedAgents([...selectedAgents, agentId]);
                          }
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          padding: 12,
                          borderRadius: 'var(--radius-lg)',
                          border: `2px solid ${isSelected ? agentColors[agentId] : 'var(--border-color)'}`,
                          cursor: 'pointer',
                          background: isSelected ? `${agentColors[agentId]}10` : 'transparent',
                        }}
                      >
                        <div
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: '50%',
                            background: agentColors[agentId],
                            display: 'grid',
                            placeItems: 'center',
                            color: 'white',
                          }}
                        >
                          <Icon size={20} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600 }}>{agentName}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                            {AGENT_TYPES[agentId.toUpperCase()]?.description}
                          </div>
                        </div>
                        {isSelected && <CheckCircle2 size={20} color={agentColors[agentId]} />}
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                className="btn btn-primary"
                onClick={startNewCollaboration}
                disabled={!collabTopic.trim() || selectedAgents.length === 0}
                style={{ width: '100%', background: '#8b5cf6', borderColor: '#8b5cf6' }}
              >
                <Sparkles size={16} />
                Start Collaboration
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default AgentCollaboration;
