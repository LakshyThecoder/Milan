import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Crown, DollarSign, Target, Megaphone, Cpu, Send, Mail, CheckCircle2,
  Clock, BarChart3, MessageSquare, Sparkles, ArrowLeft, Plus, X,
  MoreVertical, Paperclip, Search, Filter, Inbox, FileText, Zap,
  ChevronDown, ChevronRight, Bot, User, Loader2, Trash2, Edit3
} from 'lucide-react';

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

const agentConfig = {
  ceo: {
    name: 'Chief Executive Officer',
    icon: Crown,
    color: '#0A2540',
    bgGradient: 'linear-gradient(135deg, #0A2540 0%, #1e3a5f 100%)',
    tagline: 'Strategy & Vision',
    capabilities: ['Strategic Planning', 'Board Decks', 'Market Analysis', 'OKRs', 'Competitive Intel'],
    personality: 'Visionary, decisive, focused on long-term growth',
  },
  cfo: {
    name: 'Chief Financial Officer',
    icon: DollarSign,
    color: '#00D4AA',
    bgGradient: 'linear-gradient(135deg, #00D4AA 0%, #00b894 100%)',
    tagline: 'Finance & Metrics',
    capabilities: ['Cash Flow', 'Fundraising', 'Unit Economics', 'Forecasting', 'Burn Rate'],
    personality: 'Analytical, precise, numbers-driven',
  },
  cso: {
    name: 'Chief Sales Officer',
    icon: Target,
    color: '#FF6B6B',
    bgGradient: 'linear-gradient(135deg, #FF6B6B 0%, #ee5a5a 100%)',
    tagline: 'Sales & Revenue',
    capabilities: ['Lead Gen', 'Pipeline', 'CRM', 'Closing', 'Revenue Ops'],
    personality: 'Energetic, results-focused, relentless',
  },
  cmo: {
    name: 'Chief Marketing Officer',
    icon: Megaphone,
    color: '#635BFF',
    bgGradient: 'linear-gradient(135deg, #635BFF 0%, #4f46e5 100%)',
    tagline: 'Marketing & Growth',
    capabilities: ['Brand', 'Content', 'SEO', 'Ads', 'Growth Hacking'],
    personality: 'Creative, brand-conscious, growth-obsessed',
  },
};

export default function AgentDashboard() {
  const { agentType } = useParams();
  const navigate = useNavigate();
  const config = agentConfig[agentType] || agentConfig.ceo;
  const Icon = config.icon;
  
  const [activeTab, setActiveTab] = useState('chat');
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [tasks, setTasks] = useState([]);
  const [emails, setEmails] = useState([]);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [composeOpen, setComposeOpen] = useState(false);
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [loading, setLoading] = useState(false);
  const [agentStatus, setAgentStatus] = useState('active');
  const [stats, setStats] = useState({
    emailsSent: 12,
    tasksCompleted: 8,
    hoursSaved: 24,
    responseTime: '< 2 min'
  });
  
  const messagesEndRef = useRef(null);
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    loadAgentData();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadAgentData = async () => {
    try {
      // Load messages
      const msgRes = await apiFetch('/api/messages');
      const msgData = await msgRes.json();
      const agentMsgs = msgData.messages?.filter(m => 
        m.agentId?.includes(agentType) || m.to?.includes(agentType)
      ) || [];
      setEmails(agentMsgs.filter(m => m.from === 'agent'));
      setMessages(agentMsgs.filter(m => m.from === 'user' || m.content?.length < 200));

      // Load tasks
      const taskRes = await apiFetch('/api/tasks');
      const taskData = await taskRes.json();
      const agentTasks = taskData.tasks?.filter(t => 
        t.agentId?.includes(agentType)
      ) || [];
      setTasks(agentTasks);
    } catch (error) {
      console.error('Error loading agent data:', error);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;
    
    const userMsg = {
      id: Date.now(),
      from: 'user',
      content: inputMessage,
      createdAt: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setLoading(true);

    try {
      const res = await apiFetch(`/api/agents/${agentType}/chat`, {
        method: 'POST',
        body: JSON.stringify({ message: inputMessage, sessionId: token?.slice(-8) })
      });
      
      const data = await res.json();
      
      if (data.response) {
        const agentMsg = {
          id: Date.now() + 1,
          from: 'agent',
          content: data.response,
          createdAt: new Date().toISOString()
        };
        setMessages(prev => [...prev, agentMsg]);
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setLoading(false);
    }
  };

  const createTask = async () => {
    const title = prompt('Task title:');
    if (!title) return;
    
    try {
      const res = await apiFetch('/api/tasks', {
        method: 'POST',
        body: JSON.stringify({
          agentId: `${agentType}_user`,
          title,
          description: `Created by ${config.name}`,
          priority: 'medium'
        })
      });
      
      const newTask = await res.json();
      setTasks(prev => [newTask, ...prev]);
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const toggleTaskStatus = async (taskId, currentStatus) => {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
    
    try {
      await apiFetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus })
      });
      
      setTasks(prev => prev.map(t => 
        t.id === taskId ? { ...t, status: newStatus } : t
      ));
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const sendEmail = async () => {
    if (!composeTo || !composeSubject || !composeBody) return;
    
    try {
      const res = await apiFetch('/api/messages', {
        method: 'POST',
        body: JSON.stringify({
          agentId: `${agentType}_user`,
          to: composeTo,
          subject: composeSubject,
          content: composeBody,
          from: 'user'
        })
      });
      
      const newEmail = await res.json();
      setEmails(prev => [newEmail, ...prev]);
      setComposeOpen(false);
      setComposeTo('');
      setComposeSubject('');
      setComposeBody('');
    } catch (error) {
      console.error('Error sending email:', error);
    }
  };

  const markEmailRead = async (emailId) => {
    try {
      await apiFetch(`/api/messages/${emailId}/read`, { method: 'PATCH' });
      
      setEmails(prev => prev.map(e => 
        e.id === emailId ? { ...e, read: true } : e
      ));
    } catch (error) {
      console.error('Error marking email read:', error);
    }
  };

  const generateAIResponse = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/api/ai/generate', {
        method: 'POST',
        body: JSON.stringify({
          prompt: `As ${config.name}, provide a strategic analysis for the business. Include 3 actionable insights.`,
          agentType
        })
      });
      
      const data = await res.json();
      
      const agentMsg = {
        id: Date.now(),
        from: 'agent',
        content: data.content,
        createdAt: new Date().toISOString()
      };
      setMessages(prev => [...prev, agentMsg]);
    } catch (error) {
      console.error('Error generating AI response:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#F5F9FF',
      fontFamily: 'Inter, system-ui, sans-serif',
    }}>
      {/* Header */}
      <header style={{
        background: config.bgGradient,
        color: 'white',
        padding: '20px 32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/select-agents')}
            style={{
              padding: '10px 16px',
              borderRadius: '10px',
              border: '1px solid rgba(255,255,255,0.2)',
              background: 'rgba(255,255,255,0.1)',
              color: 'white',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <ArrowLeft size={18} /> Back
          </motion.button>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: 56,
              height: 56,
              borderRadius: '16px',
              background: 'rgba(255,255,255,0.2)',
              display: 'grid',
              placeItems: 'center',
            }}>
              <Icon size={28} color="white" />
            </div>
            <div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{config.name}</div>
              <div style={{ fontSize: '0.95rem', opacity: 0.9, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: '#00D4AA',
                  animation: 'pulse 2s infinite',
                }} /> 
                {agentStatus === 'active' ? '● Active now' : 'Offline'}
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          {Object.entries(stats).map(([key, value]) => (
            <div key={key} style={{
              padding: '12px 20px',
              background: 'rgba(255,255,255,0.1)',
              borderRadius: '12px',
              textAlign: 'center',
            }}>
              <div style={{ fontSize: '1.3rem', fontWeight: 700 }}>{value}</div>
              <div style={{ fontSize: '0.75rem', opacity: 0.8, textTransform: 'capitalize' }}>
                {key.replace(/([A-Z])/g, ' $1').trim()}
              </div>
            </div>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <div style={{ display: 'flex', height: 'calc(100vh - 100px)' }}>
        {/* Sidebar */}
        <aside style={{
          width: '280px',
          background: 'white',
          borderRight: '1px solid rgba(150, 247, 214, 0.4)',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}>
          {[
            { id: 'chat', icon: MessageSquare, label: 'Chat', count: null },
            { id: 'inbox', icon: Inbox, label: 'Inbox', count: emails.filter(e => !e.read).length },
            { id: 'tasks', icon: CheckCircle2, label: 'Tasks', count: tasks.filter(t => t.status !== 'completed').length },
            { id: 'analytics', icon: BarChart3, label: 'Analytics', count: null },
          ].map(tab => {
            const TabIcon = tab.icon;
            return (
              <motion.button
                key={tab.id}
                whileHover={{ x: 4 }}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '14px 18px',
                  borderRadius: '12px',
                  border: 'none',
                  background: activeTab === tab.id ? config.color : 'transparent',
                  color: activeTab === tab.id ? 'white' : '#425466',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  fontSize: '1rem',
                  fontWeight: 600,
                  textAlign: 'left',
                }}
              >
                <TabIcon size={20} />
                {tab.label}
                {tab.count > 0 && (
                  <span style={{
                    marginLeft: 'auto',
                    padding: '2px 8px',
                    borderRadius: '10px',
                    background: activeTab === tab.id ? 'rgba(255,255,255,0.3)' : config.color,
                    color: activeTab === tab.id ? 'white' : 'white',
                    fontSize: '0.75rem',
                  }}>
                    {tab.count}
                  </span>
                )}
              </motion.button>
            );
          })}

          <div style={{ marginTop: 'auto', paddingTop: '24px', borderTop: '1px solid rgba(150, 247, 214, 0.4)' }}>
            <div style={{ fontSize: '0.85rem', color: '#6B7B8F', marginBottom: '12px', fontWeight: 600 }}>
              CAPABILITIES
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {config.capabilities.map((cap, i) => (
                <div key={i} style={{
                  padding: '10px 14px',
                  background: 'rgba(150, 247, 214, 0.1)',
                  borderRadius: '8px',
                  fontSize: '0.9rem',
                  color: '#425466',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}>
                  <Zap size={14} color={config.color} />
                  {cap}
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Content Area */}
        <main style={{ flex: 1, background: '#F5F9FF', overflow: 'hidden' }}>
          <AnimatePresence mode="wait">
            {activeTab === 'chat' && (
              <motion.div
                key="chat"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
              >
                {/* Chat Header */}
                <div style={{
                  padding: '20px 24px',
                  background: 'white',
                  borderBottom: '1px solid rgba(150, 247, 214, 0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Bot size={24} color={config.color} />
                    <div>
                      <div style={{ fontWeight: 700, color: '#0A2540' }}>AI Conversation</div>
                      <div style={{ fontSize: '0.85rem', color: '#6B7B8F' }}>{config.personality}</div>
                    </div>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={generateAIResponse}
                    disabled={loading}
                    style={{
                      padding: '10px 18px',
                      borderRadius: '10px',
                      border: 'none',
                      background: config.color,
                      color: 'white',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '0.9rem',
                      fontWeight: 600,
                      opacity: loading ? 0.7 : 1,
                    }}
                  >
                    {loading ? <Loader2 size={16} className="spin" /> : <Sparkles size={16} />}
                    Generate Insights
                  </motion.button>
                </div>

                {/* Messages */}
                <div style={{
                  flex: 1,
                  overflow: 'auto',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                }}>
                  {messages.length === 0 && (
                    <div style={{
                      textAlign: 'center',
                      padding: '60px 20px',
                      color: '#6B7B8F',
                    }}>
                      <Bot size={64} color={config.color} style={{ marginBottom: '20px', opacity: 0.3 }} />
                      <p style={{ fontSize: '1.1rem', marginBottom: '8px' }}>Start a conversation with your {config.name}</p>
                      <p style={{ fontSize: '0.9rem' }}>Ask about strategy, metrics, or any business challenge</p>
                    </div>
                  )}
                  
                  {messages.map((msg, i) => (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      style={{
                        alignSelf: msg.from === 'user' ? 'flex-end' : 'flex-start',
                        maxWidth: '70%',
                        padding: '16px 20px',
                        borderRadius: msg.from === 'user' ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                        background: msg.from === 'user' ? config.color : 'white',
                        color: msg.from === 'user' ? 'white' : '#0A2540',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                      }}
                    >
                      <div style={{ fontSize: '0.95rem', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                        {msg.content}
                      </div>
                      <div style={{
                        fontSize: '0.75rem',
                        opacity: 0.7,
                        marginTop: '8px',
                      }}>
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </motion.div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div style={{
                  padding: '20px 24px',
                  background: 'white',
                  borderTop: '1px solid rgba(150, 247, 214, 0.4)',
                  display: 'flex',
                  gap: '12px',
                }}>
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                    placeholder={`Ask your ${config.name} anything...`}
                    style={{
                      flex: 1,
                      padding: '14px 20px',
                      borderRadius: '12px',
                      border: '2px solid rgba(150, 247, 214, 0.4)',
                      fontSize: '1rem',
                      outline: 'none',
                    }}
                  />
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={sendMessage}
                    disabled={!inputMessage.trim() || loading}
                    style={{
                      padding: '14px 24px',
                      borderRadius: '12px',
                      border: 'none',
                      background: config.color,
                      color: 'white',
                      cursor: !inputMessage.trim() || loading ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontWeight: 600,
                      opacity: !inputMessage.trim() || loading ? 0.5 : 1,
                    }}
                  >
                    <Send size={18} />
                    Send
                  </motion.button>
                </div>
              </motion.div>
            )}

            {activeTab === 'inbox' && (
              <motion.div
                key="inbox"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                style={{ height: '100%', display: 'flex' }}
              >
                {/* Email List */}
                <div style={{
                  width: '380px',
                  background: 'white',
                  borderRight: '1px solid rgba(150, 247, 214, 0.4)',
                  display: 'flex',
                  flexDirection: 'column',
                }}>
                  <div style={{
                    padding: '20px',
                    borderBottom: '1px solid rgba(150, 247, 214, 0.4)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}>
                    <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 700, color: '#0A2540' }}>
                      Inbox ({emails.filter(e => !e.read).length})
                    </h3>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setComposeOpen(true)}
                      style={{
                        padding: '8px 16px',
                        borderRadius: '8px',
                        border: 'none',
                        background: config.color,
                        color: 'white',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '0.9rem',
                        fontWeight: 600,
                      }}
                    >
                      <Plus size={16} /> Compose
                    </motion.button>
                  </div>
                  
                  <div style={{ flex: 1, overflow: 'auto' }}>
                    {emails.map(email => (
                      <motion.div
                        key={email.id}
                        whileHover={{ background: 'rgba(150, 247, 214, 0.1)' }}
                        onClick={() => {
                          setSelectedEmail(email);
                          if (!email.read) markEmailRead(email.id);
                        }}
                        style={{
                          padding: '16px 20px',
                          borderBottom: '1px solid rgba(150, 247, 214, 0.2)',
                          cursor: 'pointer',
                          background: selectedEmail?.id === email.id ? 'rgba(150, 247, 214, 0.15)' : 
                                     !email.read ? 'rgba(99, 91, 255, 0.05)' : 'white',
                        }}
                      >
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: '6px',
                        }}>
                          <span style={{
                            fontWeight: !email.read ? 700 : 600,
                            color: '#0A2540',
                            fontSize: '0.95rem',
                          }}>
                            {!email.read && <span style={{ color: config.color, marginRight: '6px' }}>●</span>}
                            {email.from === 'agent' ? config.name : 'You'}
                          </span>
                          <span style={{ fontSize: '0.8rem', color: '#6B7B8F' }}>
                            {new Date(email.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div style={{
                          fontWeight: !email.read ? 600 : 400,
                          color: !email.read ? '#0A2540' : '#425466',
                          fontSize: '0.9rem',
                          marginBottom: '4px',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}>
                          {email.subject}
                        </div>
                        <div style={{
                          fontSize: '0.85rem',
                          color: '#6B7B8F',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}>
                          {email.content.substring(0, 60)}...
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Email Detail */}
                <div style={{ flex: 1, background: '#F5F9FF', padding: '32px', overflow: 'auto' }}>
                  {selectedEmail ? (
                    <div>
                      <div style={{
                        background: 'white',
                        borderRadius: '16px',
                        padding: '32px',
                        boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                      }}>
                        <div style={{
                          borderBottom: '1px solid rgba(150, 247, 214, 0.4)',
                          paddingBottom: '20px',
                          marginBottom: '24px',
                        }}>
                          <h2 style={{ margin: '0 0 16px 0', fontSize: '1.5rem', fontWeight: 700, color: '#0A2540' }}>
                            {selectedEmail.subject}
                          </h2>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#425466' }}>
                            <div style={{
                              width: 40,
                              height: 40,
                              borderRadius: '50%',
                              background: config.color,
                              display: 'grid',
                              placeItems: 'center',
                              color: 'white',
                              fontWeight: 700,
                            }}>
                              {selectedEmail.from === 'agent' ? <Icon size={18} /> : <User size={18} />}
                            </div>
                            <div>
                              <div style={{ fontWeight: 600 }}>
                                {selectedEmail.from === 'agent' ? config.name : 'You'}
                              </div>
                              <div style={{ fontSize: '0.85rem' }}>
                                {selectedEmail.from === 'agent' ? `${agentType}@cortex.ai` : 'you@company.com'}
                              </div>
                            </div>
                            <div style={{ marginLeft: 'auto', fontSize: '0.85rem' }}>
                              {new Date(selectedEmail.createdAt).toLocaleString()}
                            </div>
                          </div>
                        </div>
                        <div style={{ fontSize: '1rem', lineHeight: 1.8, color: '#0A2540', whiteSpace: 'pre-wrap' }}>
                          {selectedEmail.content}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div style={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#6B7B8F',
                    }}>
                      <Mail size={64} style={{ marginBottom: '20px', opacity: 0.3 }} />
                      <p style={{ fontSize: '1.1rem' }}>Select an email to read</p>
                    </div>
                  )}
                </div>

                {/* Compose Modal */}
                <AnimatePresence>
                  {composeOpen && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(0,0,0,0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 100,
                      }}
                      onClick={() => setComposeOpen(false)}
                    >
                      <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        style={{
                          width: '90%',
                          maxWidth: '600px',
                          background: 'white',
                          borderRadius: '20px',
                          padding: '32px',
                        }}
                        onClick={e => e.stopPropagation()}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                          <h3 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 700 }}>New Message</h3>
                          <button onClick={() => setComposeOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                            <X size={24} color="#6B7B8F" />
                          </button>
                        </div>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          <input
                            type="text"
                            placeholder="To"
                            value={composeTo}
                            onChange={(e) => setComposeTo(e.target.value)}
                            style={{
                              padding: '14px 18px',
                              borderRadius: '12px',
                              border: '2px solid rgba(150, 247, 214, 0.4)',
                              fontSize: '1rem',
                              outline: 'none',
                            }}
                          />
                          <input
                            type="text"
                            placeholder="Subject"
                            value={composeSubject}
                            onChange={(e) => setComposeSubject(e.target.value)}
                            style={{
                              padding: '14px 18px',
                              borderRadius: '12px',
                              border: '2px solid rgba(150, 247, 214, 0.4)',
                              fontSize: '1rem',
                              outline: 'none',
                            }}
                          />
                          <textarea
                            placeholder="Write your message..."
                            value={composeBody}
                            onChange={(e) => setComposeBody(e.target.value)}
                            rows={6}
                            style={{
                              padding: '14px 18px',
                              borderRadius: '12px',
                              border: '2px solid rgba(150, 247, 214, 0.4)',
                              fontSize: '1rem',
                              outline: 'none',
                              resize: 'vertical',
                              fontFamily: 'inherit',
                            }}
                          />
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={sendEmail}
                            style={{
                              padding: '16px',
                              borderRadius: '12px',
                              border: 'none',
                              background: config.color,
                              color: 'white',
                              fontSize: '1rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '8px',
                            }}
                          >
                            <Send size={18} /> Send Message
                          </motion.button>
                        </div>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {activeTab === 'tasks' && (
              <motion.div
                key="tasks"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                style={{ height: '100%', padding: '24px', overflow: 'auto' }}
              >
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '24px',
                }}>
                  <h2 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700, color: '#0A2540' }}>
                    Task Management
                  </h2>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={createTask}
                    style={{
                      padding: '12px 20px',
                      borderRadius: '10px',
                      border: 'none',
                      background: config.color,
                      color: 'white',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontWeight: 600,
                    }}
                  >
                    <Plus size={18} /> Add Task
                  </motion.button>
                </div>

                <div style={{ display: 'grid', gap: '12px' }}>
                  {tasks.length === 0 && (
                    <div style={{
                      textAlign: 'center',
                      padding: '60px',
                      color: '#6B7B8F',
                      background: 'white',
                      borderRadius: '16px',
                    }}>
                      <CheckCircle2 size={48} style={{ marginBottom: '16px', opacity: 0.3 }} />
                      <p>No tasks yet. Create your first task!</p>
                    </div>
                  )}
                  
                  {tasks.map(task => (
                    <motion.div
                      key={task.id}
                      layout
                      style={{
                        background: 'white',
                        borderRadius: '12px',
                        padding: '20px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '16px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                        border: '1px solid rgba(150, 247, 214, 0.3)',
                      }}
                    >
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => toggleTaskStatus(task.id, task.status)}
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: '50%',
                          border: `2px solid ${task.status === 'completed' ? '#00D4AA' : '#96F7D6'}`,
                          background: task.status === 'completed' ? '#00D4AA' : 'transparent',
                          cursor: 'pointer',
                          display: 'grid',
                          placeItems: 'center',
                        }}
                      >
                        {task.status === 'completed' && <CheckCircle2 size={16} color="white" />}
                      </motion.button>
                      
                      <div style={{ flex: 1 }}>
                        <div style={{
                          fontWeight: task.status === 'completed' ? 400 : 700,
                          color: task.status === 'completed' ? '#6B7B8F' : '#0A2540',
                          textDecoration: task.status === 'completed' ? 'line-through' : 'none',
                          fontSize: '1rem',
                          marginBottom: '4px',
                        }}>
                          {task.title}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#6B7B8F' }}>
                          {task.description}
                        </div>
                      </div>

                      <span style={{
                        padding: '6px 12px',
                        borderRadius: '20px',
                        background: task.priority === 'high' ? '#FF6B6B20' : 
                                   task.priority === 'medium' ? '#635BFF20' : '#00D4AA20',
                        color: task.priority === 'high' ? '#FF6B6B' : 
                              task.priority === 'medium' ? '#635BFF' : '#00D4AA',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                      }}>
                        {task.priority}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'analytics' && (
              <motion.div
                key="analytics"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                style={{ height: '100%', padding: '24px', overflow: 'auto' }}
              >
                <h2 style={{ margin: '0 0 24px 0', fontSize: '1.5rem', fontWeight: 700, color: '#0A2540' }}>
                  Performance Analytics
                </h2>
                
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: '20px',
                  marginBottom: '32px',
                }}>
                  {[
                    { label: 'Response Rate', value: '98%', trend: '+5%', color: '#00D4AA' },
                    { label: 'Avg Response Time', value: '< 2 min', trend: '-30%', color: '#635BFF' },
                    { label: 'Tasks Completed', value: stats.tasksCompleted.toString(), trend: '+12', color: '#FF6B6B' },
                    { label: 'Hours Saved', value: stats.hoursSaved.toString(), trend: '+8', color: '#0A2540' },
                  ].map((stat, i) => (
                    <motion.div
                      key={i}
                      whileHover={{ y: -4 }}
                      style={{
                        background: 'white',
                        borderRadius: '16px',
                        padding: '24px',
                        boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                        border: '1px solid rgba(150, 247, 214, 0.4)',
                      }}
                    >
                      <div style={{ fontSize: '0.9rem', color: '#6B7B8F', marginBottom: '8px' }}>{stat.label}</div>
                      <div style={{ fontSize: '2rem', fontWeight: 800, color: stat.color, marginBottom: '8px' }}>
                        {stat.value}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: stat.color, fontWeight: 600 }}>
                        {stat.trend} this week
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div style={{
                  background: 'white',
                  borderRadius: '16px',
                  padding: '24px',
                  boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
                }}>
                  <h3 style={{ margin: '0 0 20px 0', fontSize: '1.2rem', fontWeight: 700, color: '#0A2540' }}>
                    Recent Activity
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {[
                      { action: 'Generated market analysis report', time: '2 hours ago', icon: FileText },
                      { action: 'Sent strategic recommendations', time: '5 hours ago', icon: Mail },
                      { action: 'Completed financial forecast', time: '1 day ago', icon: CheckCircle2 },
                      { action: 'Updated OKR tracking', time: '2 days ago', icon: BarChart3 },
                    ].map((activity, i) => {
                      const ActivityIcon = activity.icon;
                      return (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                          <div style={{
                            width: 40,
                            height: 40,
                            borderRadius: '10px',
                            background: 'rgba(150, 247, 214, 0.2)',
                            display: 'grid',
                            placeItems: 'center',
                          }}>
                            <ActivityIcon size={18} color={config.color} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, color: '#0A2540' }}>{activity.action}</div>
                            <div style={{ fontSize: '0.85rem', color: '#6B7B8F' }}>{activity.time}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
