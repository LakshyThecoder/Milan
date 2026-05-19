import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Crown, DollarSign, Target, Megaphone, Cpu, Send, Users,
  Sparkles, ArrowLeft, Bot, User, Loader2, MessageSquare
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

const agents = [
  { id: 'ceo', name: 'CEO', icon: Crown, color: '#0A2540' },
  { id: 'cfo', name: 'CFO', icon: DollarSign, color: '#00D4AA' },
  { id: 'cso', name: 'CSO', icon: Target, color: '#FF6B6B' },
  { id: 'cmo', name: 'CMO', icon: Megaphone, color: '#635BFF' },
  { id: 'cto', name: 'CTO', icon: Cpu, color: '#00A3E0' },
];

export default function WarRoom() {
  const navigate = useNavigate();
  const [activeAgents, setActiveAgents] = useState(['ceo', 'cfo', 'cmo']);
  const [topic, setTopic] = useState('');
  const [discussion, setDiscussion] = useState([]);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState('');
  const token = localStorage.getItem('token');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!token) navigate('/login');
    scrollToBottom();
  }, [discussion]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const toggleAgent = (agentId) => {
    setActiveAgents(prev => 
      prev.includes(agentId) 
        ? prev.filter(id => id !== agentId)
        : [...prev, agentId]
    );
  };

  const startDiscussion = async () => {
    if (!topic.trim() || activeAgents.length === 0) return;
    
    setLoading(true);
    setDiscussion([]);
    setSummary('');

    try {
      // Each agent responds to the topic
      const newDiscussion = [];
      
      for (const agentId of activeAgents) {
        const agent = agents.find(a => a.id === agentId);
        const Icon = agent.icon;
        
        // Add typing indicator
        const typingMsg = {
          id: Date.now() + Math.random(),
          agentId,
          agentName: agent.name,
          agentColor: agent.color,
          Icon,
          content: '...',
          isTyping: true,
          timestamp: new Date().toISOString()
        };
        setDiscussion(prev => [...prev, typingMsg]);
        
        // Get AI response
        const res = await apiFetch('/api/ai/generate', {
          method: 'POST',
          body: JSON.stringify({
            prompt: `You are the ${agent.name} of a company. The board is discussing: "${topic}"

Provide your perspective as ${agent.name} (2-3 sentences max). Be decisive and professional.`,
            agentType: agentId
          })
        });
        
        const data = await res.json();
        
        // Replace typing indicator with actual message
        setDiscussion(prev => prev.map(msg => 
          msg.isTyping && msg.agentId === agentId
            ? {
                ...msg,
                content: data.content,
                isTyping: false
              }
            : msg
        ));
        
        newDiscussion.push({
          agentId,
          agentName: agent.name,
          content: data.content
        });
        
        // Small delay between agents for realism
        await new Promise(r => setTimeout(r, 500));
      }
      
      // Generate consensus/summary
      const consensusRes = await apiFetch('/api/ai/generate', {
        method: 'POST',
        body: JSON.stringify({
          prompt: `As the CEO, review these perspectives on "${topic}":

${newDiscussion.map(d => `${d.agentName}: ${d.content}`).join('\n\n')}

Provide a brief consensus (2-3 sentences) and the recommended action.`,
          agentType: 'ceo'
        })
      });
      
      const consensusData = await consensusRes.json();
      setSummary(consensusData.content);
      
    } catch (error) {
      console.error('War room error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#0A2540',
      color: 'white',
      fontFamily: 'Inter, system-ui, sans-serif',
    }}>
      {/* Header */}
      <header style={{
        padding: '20px 32px',
        background: 'linear-gradient(135deg, #0A2540 0%, #1e3a5f 100%)',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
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
          
          <div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>War Room</div>
            <div style={{ fontSize: '0.9rem', opacity: 0.7 }}>Multi-Agent Strategic Session</div>
          </div>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Users size={24} color="#00D4AA" />
          <span style={{ fontWeight: 600 }}>{activeAgents.length} Agents</span>
        </div>
      </header>

      <div style={{ display: 'flex', height: 'calc(100vh - 80px)' }}>
        {/* Sidebar - Agent Selection */}
        <aside style={{
          width: '300px',
          background: 'rgba(255,255,255,0.05)',
          borderRight: '1px solid rgba(255,255,255,0.1)',
          padding: '24px',
          overflow: 'auto',
        }}>
          <h3 style={{ 
            fontSize: '1rem', 
            fontWeight: 600, 
            marginBottom: '20px',
            color: '#A3B8C2',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
          }}>
            Select Participants
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {agents.map(agent => {
              const Icon = agent.icon;
              const isActive = activeAgents.includes(agent.id);
              
              return (
                <motion.button
                  key={agent.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => toggleAgent(agent.id)}
                  style={{
                    padding: '16px',
                    borderRadius: '12px',
                    border: '2px solid',
                    borderColor: isActive ? agent.color : 'rgba(255,255,255,0.1)',
                    background: isActive ? `${agent.color}20` : 'transparent',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    transition: 'all 0.2s',
                  }}
                >
                  <div style={{
                    width: 40,
                    height: 40,
                    borderRadius: '10px',
                    background: agent.color,
                    display: 'grid',
                    placeItems: 'center',
                  }}>
                    <Icon size={20} color="white" />
                  </div>
                  
                  <div style={{ flex: 1, textAlign: 'left' }}>
                    <div style={{ fontWeight: 700 }}>{agent.name}</div>
                    <div style={{ fontSize: '0.8rem', opacity: 0.6 }}>
                      {isActive ? '✓ Selected' : 'Click to add'}
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
          
          <div style={{ 
            marginTop: '24px', 
            padding: '16px', 
            background: 'rgba(0, 212, 170, 0.1)',
            borderRadius: '12px',
            border: '1px solid rgba(0, 212, 170, 0.3)',
          }}>
            <p style={{ fontSize: '0.85rem', color: '#00D4AA', margin: 0 }}>
              💡 Select multiple agents to hear different perspectives on your strategic challenge.
            </p>
          </div>
        </aside>

        {/* Main Discussion Area */}
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '24px' }}>
          {/* Topic Input */}
          <div style={{ marginBottom: '24px' }}>
            <label style={{ 
              display: 'block', 
              fontSize: '0.9rem', 
              fontWeight: 600, 
              marginBottom: '12px',
              color: '#A3B8C2',
            }}>
              Strategic Challenge
            </label>
            <div style={{ display: 'flex', gap: '12px' }}>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && startDiscussion()}
                placeholder="e.g., Should we expand to a second location in Rome?"
                style={{
                  flex: 1,
                  padding: '16px 20px',
                  borderRadius: '12px',
                  border: '2px solid rgba(255,255,255,0.1)',
                  background: 'rgba(255,255,255,0.05)',
                  color: 'white',
                  fontSize: '1rem',
                  outline: 'none',
                }}
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={startDiscussion}
                disabled={!topic.trim() || activeAgents.length === 0 || loading}
                style={{
                  padding: '16px 32px',
                  borderRadius: '12px',
                  border: 'none',
                  background: loading ? '#475569' : '#00D4AA',
                  color: 'white',
                  fontSize: '1rem',
                  fontWeight: 700,
                  cursor: !topic.trim() || activeAgents.length === 0 || loading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  opacity: !topic.trim() || activeAgents.length === 0 ? 0.5 : 1,
                }}
              >
                {loading ? <Loader2 size={20} className="spin" /> : <Sparkles size={20} />}
                {loading ? 'Consulting...' : 'Start Session'}
              </motion.button>
            </div>
          </div>

          {/* Discussion */}
          <div style={{
            flex: 1,
            background: 'rgba(255,255,255,0.03)',
            borderRadius: '16px',
            padding: '24px',
            overflow: 'auto',
            border: '1px solid rgba(255,255,255,0.05)',
          }}>
            {discussion.length === 0 ? (
              <div style={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#6B7B8F',
              }}>
                <Users size={64} style={{ marginBottom: '20px', opacity: 0.3 }} />
                <p style={{ fontSize: '1.1rem', marginBottom: '8px' }}>Start a strategic session</p>
                <p style={{ fontSize: '0.9rem', maxWidth: '400px', textAlign: 'center' }}>
                  Enter a strategic challenge above and select your C-Suite team to hear their perspectives.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {discussion.map((msg, i) => {
                  const Icon = msg.Icon;
                  
                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      style={{
                        display: 'flex',
                        gap: '16px',
                        alignItems: 'flex-start',
                      }}
                    >
                      <div style={{
                        width: 48,
                        height: 48,
                        borderRadius: '12px',
                        background: msg.agentColor,
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                      }}>
                        {msg.isTyping ? (
                          <div style={{
                            width: 20,
                            height: 20,
                            border: '3px solid rgba(255,255,255,0.3)',
                            borderTopColor: 'white',
                            borderRadius: '50%',
                            animation: 'spin 1s linear infinite',
                          }} />
                        ) : (
                          <Icon size={24} color="white" />
                        )}
                      </div>
                      
                      <div style={{ flex: 1 }}>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          marginBottom: '6px',
                        }}>
                          <span style={{ 
                            fontWeight: 700, 
                            color: msg.agentColor 
                          }}>
                            {msg.agentName}
                          </span>
                          <span style={{ fontSize: '0.75rem', opacity: 0.5 }}>
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <div style={{
                          fontSize: '0.95rem',
                          lineHeight: 1.6,
                          opacity: msg.isTyping ? 0.5 : 1,
                        }}>
                          {msg.content}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            )}
            
            {/* Consensus Summary */}
            <AnimatePresence>
              {summary && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{
                    marginTop: '32px',
                    padding: '24px',
                    background: 'linear-gradient(135deg, #635BFF20, #00D4AA20)',
                    borderRadius: '16px',
                    border: '2px solid #635BFF',
                  }}
                >
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '12px',
                  }}>
                    <Crown size={24} color="#635BFF" />
                    <span style={{ fontWeight: 700, color: '#635BFF' }}>CEO Consensus</span>
                  </div>
                  <p style={{ fontSize: '1rem', lineHeight: 1.6, margin: 0 }}>
                    {summary}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}
