import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Crown, DollarSign, Target, Megaphone, Cpu, CheckCircle2, Sparkles, ArrowRight, Zap } from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const agentProfiles = [
  { 
    id: 'ceo', 
    name: 'CEO', 
    fullName: 'Chief Executive Officer', 
    icon: Crown, 
    color: '#0A2540',
    desc: 'Strategy & Vision',
    tagline: 'Your strategic partner',
    features: ['Business Strategy', 'Board Decks', 'Market Analysis', 'OKR Planning']
  },
  { 
    id: 'cfo', 
    name: 'CFO', 
    fullName: 'Chief Financial Officer', 
    icon: DollarSign, 
    color: '#00D4AA',
    desc: 'Finance & Metrics',
    tagline: 'Your financial guardian',
    features: ['Cash Flow', 'Fundraising', 'Unit Economics', 'Forecasting']
  },
  { 
    id: 'cso', 
    name: 'CSO', 
    fullName: 'Chief Sales Officer', 
    icon: Target, 
    color: '#FF6B6B',
    desc: 'Sales & Revenue',
    tagline: 'Your revenue driver',
    features: ['Lead Gen', 'Pipeline', 'CRM', 'Closing']
  },
  { 
    id: 'cmo', 
    name: 'CMO', 
    fullName: 'Chief Marketing Officer', 
    icon: Megaphone, 
    color: '#635BFF',
    desc: 'Marketing & Growth',
    tagline: 'Your growth engine',
    features: ['Brand', 'Content', 'SEO', 'Ads']
  },
  { 
    id: 'cto', 
    name: 'CTO', 
    fullName: 'Chief Technology Officer', 
    icon: Cpu, 
    color: '#00A3E0',
    desc: 'Tech & Architecture',
    tagline: 'Your tech visionary',
    features: ['Architecture', 'Engineering', 'Tech Stack', 'Scaling']
  },
];

export default function AgentSelect() {
  const [agents, setAgents] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    try {
      /* Check for demo mode first */
      const isDemo = localStorage.getItem('demo-mode') === 'true';
      if (isDemo) {
        const demoAgents = localStorage.getItem('demo-agents');
        if (demoAgents) {
          const agents = JSON.parse(demoAgents);
          setAgents(agents);
          if (agents.length > 0) {
            setSelectedAgent(agents[0]);
          }
          setLoading(false);
          return;
        }
      }
      
      const res = await fetch(`${API}/api/agents`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (!res.ok) {
        if (res.status === 401) {
          localStorage.removeItem('token');
          navigate('/login');
          return;
        }
        throw new Error(`API error: ${res.status}`);
      }
      
      const data = await res.json();
      setAgents(data.agents || []);
      if (data.agents && data.agents.length > 0) {
        setSelectedAgent(data.agents[0]);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching agents:', error);
      setError(error.message);
      setLoading(false);
    }
  };

  const handleAgentClick = (agent) => {
    setSelectedAgent(agent);
  };

  const handleEnterAgent = () => {
    if (selectedAgent) {
      navigate(`/agent/${selectedAgent.type}`);
    }
  };

  if (loading) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        background: '#0A2540',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        >
          <Sparkles size={48} color="#00D4AA" />
        </motion.div>
      </div>
    );
  }

  // Error state - API failure
  if (error) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        background: '#0A2540',
        color: 'white',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px',
      }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{ textAlign: 'center', maxWidth: '600px' }}
        >
          <div style={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            background: '#FF6B6B',
            display: 'grid',
            placeItems: 'center',
            margin: '0 auto 24px',
          }}>
            <span style={{ fontSize: '2rem' }}>⚠️</span>
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '16px' }}>
            Connection Error
          </h1>
          <p style={{ fontSize: '1.1rem', color: '#A3B8C2', marginBottom: '32px', lineHeight: 1.6 }}>
            Unable to connect to the backend server. 
            Please make sure the backend is running on port 3001.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => window.location.reload()}
              style={{
                padding: '14px 28px',
                borderRadius: '10px',
                border: '2px solid #00D4AA',
                background: 'transparent',
                color: '#00D4AA',
                fontSize: '1rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Retry Connection
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/demo')}
              style={{
                padding: '14px 28px',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #00D4AA, #635BFF)',
                color: 'white',
                fontSize: '1rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Try Demo Mode
            </motion.button>
          </div>
          <p style={{ fontSize: '0.85rem', color: '#64748B', marginTop: '24px' }}>
            Error: {error}
          </p>
        </motion.div>
      </div>
    );
  }

  // Empty state - no agents created yet
  if (agents.length === 0) {
    return (
      <div style={{ 
        minHeight: '100vh', 
        background: '#0A2540',
        color: 'white',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px',
      }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{ textAlign: 'center', maxWidth: '600px' }}
        >
          <div style={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #00D4AA, #635BFF)',
            display: 'grid',
            placeItems: 'center',
            margin: '0 auto 24px',
          }}>
            <Sparkles size={40} color="white" />
          </div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '16px' }}>
            Welcome to ApexOS
          </h1>
          <p style={{ fontSize: '1.2rem', color: '#A3B8C2', marginBottom: '32px', lineHeight: 1.6 }}>
            You haven't created any AI executives yet. 
            Let's set up your C-Suite team to get started.
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/onboarding')}
            style={{
              padding: '16px 32px',
              borderRadius: '12px',
              border: 'none',
              background: 'linear-gradient(135deg, #00D4AA, #635BFF)',
              color: 'white',
              fontSize: '1.1rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <CheckCircle2 size={24} />
            Create Your AI Team
          </motion.button>
          <p style={{ fontSize: '0.9rem', color: '#64748B', marginTop: '24px' }}>
            Or <a href="/demo" style={{ color: '#00D4AA' }}>try demo mode</a> without signing up
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#0A2540',
      color: 'white',
      fontFamily: 'system-ui, -apple-system, sans-serif',
    }}>
      {/* Header */}
      <header style={{ 
        padding: '24px 48px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            background: 'linear-gradient(135deg, #00D4AA, #635BFF)',
            display: 'grid',
            placeItems: 'center',
          }}>
            <Sparkles size={22} color="white" />
          </div>
          <span style={{ fontSize: '1.5rem', fontWeight: 800 }}>ApexOS</span>
        </div>
        <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
          <span style={{ color: '#A3B8C2' }}>Who's working?</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/war-room')}
              style={{
                padding: '10px 20px',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #635BFF, #00D4AA)',
                color: 'white',
                fontSize: '0.9rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Zap size={18} />
              War Room
            </motion.button>
            
            <div style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #635BFF, #00D4AA)',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 700,
            }}>
              {JSON.parse(localStorage.getItem('user') || '{}').name?.[0] || 'U'}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ padding: '40px 48px' }}>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            fontSize: '2.5rem',
            fontWeight: 800,
            marginBottom: '8px',
          }}
        >
          Choose your executive
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          style={{
            fontSize: '1.2rem',
            color: '#A3B8C2',
            marginBottom: '48px',
          }}
        >
          Select an AI executive to collaborate with
        </motion.p>

        {/* Netflix-style Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: '24px',
          maxWidth: '1400px',
        }}>
          {agents.map((agent, i) => {
            const profile = agentProfiles.find(p => p.id === agent.type) || agentProfiles[0];
            const Icon = profile.icon;
            const isSelected = selectedAgent?.id === agent.id;

            return (
              <motion.div
                key={agent.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                onClick={() => handleAgentClick(agent)}
                onMouseEnter={() => handleAgentClick(agent)}
                style={{
                  cursor: 'pointer',
                  position: 'relative',
                }}
              >
                {/* Agent Card */}
                <motion.div
                  animate={{
                    scale: isSelected ? 1.05 : 1,
                    y: isSelected ? -10 : 0,
                  }}
                  transition={{ duration: 0.3 }}
                  style={{
                    aspectRatio: '1/1.3',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    background: `linear-gradient(135deg, ${profile.color}20, ${profile.color}05)`,
                    border: isSelected ? `4px solid ${profile.color}` : '4px solid transparent',
                    boxShadow: isSelected 
                      ? `0 20px 60px ${profile.color}40` 
                      : '0 4px 20px rgba(0,0,0,0.3)',
                    position: 'relative',
                  }}
                >
                  {/* Hover Overlay */}
                  <AnimatePresence>
                    {isSelected && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background: `linear-gradient(to top, ${profile.color}90, transparent)`,
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'flex-end',
                          padding: '24px',
                        }}
                      >
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          marginBottom: '12px',
                        }}>
                          <div style={{
                            width: 48,
                            height: 48,
                            borderRadius: '50%',
                            background: 'white',
                            display: 'grid',
                            placeItems: 'center',
                          }}>
                            <Icon size={24} color={profile.color} />
                          </div>
                          <div>
                            <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>
                              {agent.name}
                            </div>
                            <div style={{ fontSize: '0.9rem', opacity: 0.9 }}>
                              {profile.tagline}
                            </div>
                          </div>
                        </div>
                        
                        {/* Features */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
                          {profile.features.slice(0, 3).map((feature, idx) => (
                            <span key={idx} style={{
                              padding: '6px 12px',
                              borderRadius: '20px',
                              background: 'rgba(255,255,255,0.2)',
                              fontSize: '0.8rem',
                              fontWeight: 600,
                            }}>
                              {feature}
                            </span>
                          ))}
                        </div>

                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={handleEnterAgent}
                          style={{
                            padding: '14px 24px',
                            borderRadius: '10px',
                            border: 'none',
                            background: 'white',
                            color: profile.color,
                            fontSize: '1rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                          }}
                        >
                          Enter <ArrowRight size={20} />
                        </motion.button>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Default View */}
                  {!isSelected && (
                    <div style={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '24px',
                    }}>
                      <div style={{
                        width: 80,
                        height: 80,
                        borderRadius: '50%',
                        background: profile.color,
                        display: 'grid',
                        placeItems: 'center',
                        marginBottom: '20px',
                      }}>
                        <Icon size={40} color="white" />
                      </div>
                      <div style={{
                        fontSize: '2rem',
                        fontWeight: 800,
                        marginBottom: '8px',
                      }}>
                        {agent.name}
                      </div>
                      <div style={{
                        fontSize: '1rem',
                        color: '#A3B8C2',
                        textAlign: 'center',
                      }}>
                        {profile.desc}
                      </div>
                    </div>
                  )}
                </motion.div>

                {/* Name below card */}
                <div style={{
                  marginTop: '16px',
                  textAlign: 'center',
                }}>
                  <div style={{
                    fontSize: '1.2rem',
                    fontWeight: 700,
                    color: isSelected ? profile.color : 'white',
                  }}>
                    {agent.name}
                  </div>
                  {isSelected && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      style={{
                        fontSize: '0.85rem',
                        color: '#00D4AA',
                        marginTop: '4px',
                      }}
                    >
                      ● Active Now
                    </motion.div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Quick Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          style={{
            marginTop: '64px',
            padding: '32px',
            background: 'rgba(255,255,255,0.05)',
            borderRadius: '16px',
            display: 'flex',
            justifyContent: 'space-around',
            maxWidth: '1200px',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#00D4AA' }}>{agents.length}</div>
            <div style={{ fontSize: '0.9rem', color: '#A3B8C2' }}>AI Executives</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#635BFF' }}>24/7</div>
            <div style={{ fontSize: '0.9rem', color: '#A3B8C2' }}>Availability</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#FF6B6B' }}>0</div>
            <div style={{ fontSize: '0.9rem', color: '#A3B8C2' }}>Tasks Pending</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#F5F9FF' }}>∞</div>
            <div style={{ fontSize: '0.9rem', color: '#A3B8C2' }}>Possibilities</div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
