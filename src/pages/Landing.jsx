import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Crown, DollarSign, Target, Megaphone, Cpu, CheckCircle2, Sparkles, Play, Zap,
  ArrowRight, BrainCircuit, MessageSquare, Users, Globe, Shield, Zap as ZapIcon,
  BarChart3, Clock, Cpu as CpuIcon, Layers, ChevronRight, Star, Quote
} from 'lucide-react';

const agentProfiles = [
  { id: 'ceo', name: 'CEO', fullName: 'Chief Executive Officer', icon: Crown, color: '#0A2540', desc: 'Strategy & Vision' },
  { id: 'cfo', name: 'CFO', fullName: 'Chief Financial Officer', icon: DollarSign, color: '#00D4AA', desc: 'Finance & Metrics' },
  { id: 'cso', name: 'CSO', fullName: 'Chief Sales Officer', icon: Target, color: '#FF6B6B', desc: 'Sales & Revenue' },
  { id: 'cmo', name: 'CMO', fullName: 'Chief Marketing Officer', icon: Megaphone, color: '#635BFF', desc: 'Marketing & Growth' },
  { id: 'cto', name: 'CTO', fullName: 'Chief Technology Officer', icon: Cpu, color: '#00A3E0', desc: 'Tech & Architecture' },
];

const features = [
  {
    icon: BrainCircuit,
    title: 'Strategic Planning',
    description: 'CEO agent analyzes market opportunities, sets OKRs, and prepares board-ready presentations with real-time data.',
    color: '#0A2540'
  },
  {
    icon: BarChart3,
    title: 'Financial Intelligence',
    description: 'CFO agent tracks burn rate, forecasts revenue, and optimizes fundraising strategy with precision analytics.',
    color: '#00D4AA'
  },
  {
    icon: Target,
    title: 'Sales Automation',
    description: 'CSO agent manages leads, forecasts revenue, and closes deals autonomously while you focus on product.',
    color: '#FF6B6B'
  },
  {
    icon: Megaphone,
    title: 'Growth Marketing',
    description: 'CMO agent runs campaigns, creates content, and optimizes acquisition channels 24/7 without human intervention.',
    color: '#635BFF'
  },
  {
    icon: Users,
    title: 'War Room',
    description: 'Multi-agent collaboration where your C-Suite debates and decides on complex strategic issues in real-time.',
    color: '#635BFF'
  },
  {
    icon: MessageSquare,
    title: 'Agent Inbox',
    description: 'Each executive has their own email address. Get strategic updates and alerts directly in your inbox.',
    color: '#00A3E0'
  }
];

const testimonials = [
  {
    quote: "Cortex replaced our entire consulting budget. The AI C-Suite made better decisions than our $50K/month advisors.",
    author: "Sarah Chen",
    role: "Founder & CEO, TechStart",
    metric: "$600K saved annually"
  },
  {
    quote: "We went from idea to market strategy in 3 hours. What used to take weeks now happens while I sleep.",
    author: "Marcus Johnson",
    role: "Founder, GreenBox",
    metric: "10x faster execution"
  },
  {
    quote: "The CFO agent caught a cash flow issue 2 weeks before we would have noticed. It literally saved our company.",
    author: "Emma Rodriguez",
    role: "COO, CloudScale",
    metric: "$2M cash protected"
  }
];

const stats = [
  { value: '5', label: 'AI Executives', sub: 'CEO · CFO · CSO · CMO · CTO' },
  { value: '27K+', label: 'AI Models', sub: 'Vultr + Featherless AI' },
  { value: '24/7', label: 'Always On', sub: '3-layer AI fallback' },
  { value: '<30s', label: 'Strategy Ready', sub: 'From input to action' },
];

// Animated floating cursor
const FloatingCursor = ({ delay, x, y, label, color }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0 }}
    animate={{ 
      opacity: 1, 
      scale: 1,
      x: [x, x + 40, x - 30, x + 20, x],
      y: [y, y - 30, y + 40, y - 20, y],
    }}
    transition={{
      opacity: { duration: 0.5, delay },
      scale: { duration: 0.5, delay },
      x: { duration: 12, repeat: Infinity, ease: "easeInOut" },
      y: { duration: 10, repeat: Infinity, ease: "easeInOut" },
    }}
    style={{
      position: 'absolute',
      left: x,
      top: y,
      zIndex: 5,
      pointerEvents: 'none',
    }}
  >
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))' }}>
      <path d="M6 6L22 26L14 14L6 6Z" fill={color} stroke="white" strokeWidth="2"/>
    </svg>
    <motion.div
      animate={{ opacity: [0.7, 1, 0.7] }}
      transition={{ duration: 2, repeat: Infinity }}
      style={{
        position: 'absolute',
        top: 24,
        left: 16,
        padding: '6px 12px',
        borderRadius: 8,
        background: color,
        color: 'white',
        fontSize: '0.75rem',
        fontWeight: 600,
        whiteSpace: 'nowrap',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
      }}
    >
      {label}
    </motion.div>
  </motion.div>
);

export default function Landing() {
  const [businessInput, setBusinessInput] = useState('');
  const [showAgentSelect, setShowAgentSelect] = useState(false);
  const [selectedAgents, setSelectedAgents] = useState(['ceo', 'cfo', 'cmo']);
  const [isOnboarding, setIsOnboarding] = useState(false);
  const navigate = useNavigate();

  const handleStart = () => {
    if (businessInput.trim()) setShowAgentSelect(true);
  };

  const handleAgentToggle = (agentId) => {
    setSelectedAgents(prev => prev.includes(agentId) ? prev.filter(id => id !== agentId) : [...prev, agentId]);
  };

  const launchAgents = () => {
    setIsOnboarding(true);
    setTimeout(() => navigate('/onboarding', { state: { businessDescription: businessInput, selectedAgents } }), 2000);
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#F5F9FF',
      color: '#0A2540',
      fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      overflowX: 'hidden',
    }}>
      {/* Dot Grid Background */}
      <div style={{
        position: 'fixed',
        inset: 0,
        backgroundImage: `radial-gradient(#96F7D6 1.5px, transparent 1.5px)`,
        backgroundSize: '32px 32px',
        opacity: 0.4,
        pointerEvents: 'none',
      }} />

      {/* Animated Cursors */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 1 }}>
        <FloatingCursor delay={0} x="12%" y="20%" label="CEO Agent" color="#0A2540" />
        <FloatingCursor delay={2} x="78%" y="30%" label="CFO Agent" color="#00D4AA" />
        <FloatingCursor delay={4} x="60%" y="55%" label="CSO Agent" color="#FF6B6B" />
        <FloatingCursor delay={6} x="22%" y="65%" label="CMO Agent" color="#635BFF" />
      </div>

      {/* Header */}
      <header style={{ 
        position: 'sticky', 
        top: 0, 
        zIndex: 50, 
        padding: '12px 24px',
      }}>
        <nav style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          maxWidth: '1400px', 
          margin: '0 auto',
          padding: '12px 24px',
          background: 'rgba(255, 255, 255, 0.85)',
          backdropFilter: 'blur(20px) saturate(180%)',
          borderRadius: '24px',
          border: '1px solid rgba(150, 247, 214, 0.3)',
          boxShadow: '0 4px 24px rgba(10, 37, 64, 0.06)',
        }}>
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'none' }}>
            <div style={{ 
              width: 36, 
              height: 36, 
              borderRadius: 10, 
              background: 'linear-gradient(135deg, #0A2540, #00D4AA)', 
              display: 'grid', 
              placeItems: 'center',
            }}>
              <BrainCircuit size={20} color="white" />
            </div>
            <span style={{ 
              fontSize: '1.4rem', 
              fontWeight: 800, 
              color: '#0A2540', 
              letterSpacing: '-0.03em' 
            }}>
              Cortex
            </span>
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
            {['Product', 'Pricing', 'Enterprise'].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} style={{
                fontSize: '0.95rem',
                fontWeight: 500,
                color: '#425466',
                textDecoration: 'none',
                transition: 'color 0.2s',
              }} onMouseEnter={e => e.target.style.color = '#0A2540'} onMouseLeave={e => e.target.style.color = '#425466'}>
                {item}
              </a>
            ))}
            <Link to="/dashboard" style={{
              padding: '12px 24px',
              borderRadius: '12px',
              background: '#0A2540',
              color: 'white',
              fontSize: '0.95rem',
              fontWeight: 600,
              textDecoration: 'none',
              transition: 'all 0.2s',
              boxShadow: '0 4px 12px rgba(10, 37, 64, 0.2)',
            }}>
              Get Started
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section style={{ padding: '100px 24px 140px', position: 'relative', zIndex: 10 }}>
        <div style={{ maxWidth: '950px', margin: '0 auto', textAlign: 'center' }}>
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 20px',
              borderRadius: '50px',
              background: 'rgba(0, 212, 170, 0.12)',
              border: '1px solid rgba(0, 212, 170, 0.3)',
              marginBottom: '40px',
            }}
          >
            <Sparkles size={16} color="#00D4AA" />
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#00A886' }}>
              Powered by Vultr + 27K Featherless Models
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            style={{
              fontSize: 'clamp(3rem, 6vw, 5.5rem)',
              fontWeight: 800,
              lineHeight: 1.05,
              color: '#0A2540',
              letterSpacing: '-0.04em',
              marginBottom: '28px',
            }}
          >
            Your AI C-Suite
            <br />
            <span style={{ color: '#635BFF' }}>is ready to work.</span>
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            style={{
              fontSize: '1.35rem',
              color: '#425466',
              lineHeight: 1.7,
              maxWidth: '700px',
              margin: '0 auto 50px',
              fontWeight: 450,
            }}
          >
            Replace expensive consultants with 5 AI executives that work 24/7.
            Strategy, finance, sales, marketing — all in one platform.
          </motion.p>

          {/* Input Box */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            style={{
              maxWidth: '720px',
              margin: '0 auto 70px',
              padding: '8px',
              background: 'white',
              borderRadius: '20px',
              border: '2px solid rgba(150, 247, 214, 0.4)',
              boxShadow: '0 8px 32px rgba(10, 37, 64, 0.08)',
              display: 'flex',
              gap: '8px',
            }}
          >
            <input
              type="text"
              value={businessInput}
              onChange={(e) => setBusinessInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleStart()}
              placeholder="I run an Italian restaurant in Milan and need to increase reservations..."
              style={{
                flex: 1,
                padding: '20px 28px',
                border: 'none',
                borderRadius: '16px',
                fontSize: '1.15rem',
                outline: 'none',
                color: '#0A2540',
                background: 'transparent',
                fontWeight: 450,
              }}
            />
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleStart}
              style={{
                padding: '20px 36px',
                borderRadius: '16px',
                border: 'none',
                background: '#635BFF',
                color: 'white',
                fontSize: '1.15rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                boxShadow: '0 4px 20px rgba(99, 91, 255, 0.3)',
                transition: 'all 0.2s',
              }}
            >
              <Play size={20} fill="currentColor" />
              Start
            </motion.button>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '60px',
              flexWrap: 'wrap',
            }}
          >
            {stats.map((stat, i) => (
              <motion.div key={i} whileHover={{ y: -4 }} style={{ textAlign: 'center' }}>
                <div style={{
                  fontSize: '2.8rem',
                  fontWeight: 800,
                  color: '#0A2540',
                  lineHeight: 1,
                  letterSpacing: '-0.02em',
                }}>{stat.value}</div>
                <div style={{
                  fontSize: '1.05rem',
                  color: '#425466',
                  marginTop: '6px',
                  fontWeight: 600,
                }}>{stat.label}</div>
                <div style={{
                  fontSize: '0.8rem',
                  color: '#635BFF',
                  marginTop: '2px',
                  fontWeight: 500,
                }}>{stat.sub}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Trusted By / Logos */}
      <section style={{ padding: '40px 24px 80px', position: 'relative', zIndex: 10 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', textAlign: 'center' }}>
          <p style={{
            fontSize: '0.85rem',
            color: '#6B7B8F',
            fontWeight: 500,
            marginBottom: '32px',
            textTransform: 'uppercase',
            letterSpacing: '0.15em',
          }}>
            Powered by world-class AI
          </p>
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '40px',
            flexWrap: 'wrap',
            alignItems: 'center',
          }}>
            {['Vultr Serverless', 'Featherless AI', 'Google Gemini', 'Speechmatics', 'Neon PostgreSQL'].map((brand) => (
              <motion.div
                key={brand}
                whileHover={{ y: -2 }}
                style={{
                  padding: '14px 28px',
                  borderRadius: '14px',
                  background: 'white',
                  border: '1px solid rgba(150, 247, 214, 0.4)',
                  fontSize: '1rem',
                  fontWeight: 600,
                  color: '#425466',
                  boxShadow: '0 2px 12px rgba(10, 37, 64, 0.04)',
                }}
              >
                {brand}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="product" style={{ 
        padding: '120px 24px', 
        background: 'white',
        position: 'relative',
        zIndex: 10,
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{ textAlign: 'center', marginBottom: '80px' }}
          >
            <p style={{ 
              fontSize: '0.95rem', 
              color: '#635BFF', 
              fontWeight: 700, 
              marginBottom: '16px', 
              textTransform: 'uppercase', 
              letterSpacing: '0.12em' 
            }}>
              Your AI Executive Team
            </p>
            <h2 style={{
              fontSize: 'clamp(2.2rem, 4vw, 3.5rem)',
              fontWeight: 800,
              color: '#0A2540',
              letterSpacing: '-0.03em',
              marginBottom: '20px',
            }}>
              Five executives. One mission.
            </h2>
            <p style={{
              fontSize: '1.2rem',
              color: '#425466',
              maxWidth: '600px',
              margin: '0 auto',
              fontWeight: 450,
            }}>
              Replace your entire consulting stack with AI executives that never sleep.
            </p>
          </motion.div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: '28px',
          }}>
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ y: -8, transition: { duration: 0.3 } }}
                  style={{
                    background: 'white',
                    border: '1px solid rgba(150, 247, 214, 0.4)',
                    borderRadius: '24px',
                    padding: '36px',
                    boxShadow: '0 4px 20px rgba(10, 37, 64, 0.04)',
                    transition: 'all 0.3s ease',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <div style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '4px',
                    background: f.color,
                  }} />
                  <div style={{
                    width: 56,
                    height: 56,
                    borderRadius: 16,
                    background: `${f.color}12`,
                    display: 'grid',
                    placeItems: 'center',
                    marginBottom: 24,
                  }}>
                    <Icon size={26} color={f.color} />
                  </div>
                  <h3 style={{ 
                    fontWeight: 700, 
                    color: '#0A2540', 
                    marginBottom: 12, 
                    fontSize: '1.35rem',
                    letterSpacing: '-0.01em',
                  }}>
                    {f.title}
                  </h3>
                  <p style={{ 
                    fontSize: '1.05rem', 
                    color: '#425466', 
                    lineHeight: 1.65,
                    fontWeight: 450,
                  }}>
                    {f.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section style={{ 
        padding: '120px 24px', 
        background: '#F5F9FF',
        position: 'relative',
        zIndex: 10,
      }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{ textAlign: 'center', marginBottom: '80px' }}
          >
            <h2 style={{
              fontSize: 'clamp(2.2rem, 4vw, 3.5rem)',
              fontWeight: 800,
              color: '#0A2540',
              letterSpacing: '-0.03em',
            }}>
              How it works
            </h2>
          </motion.div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
            {[
              {
                step: '01',
                title: 'Describe Your Business',
                description: 'Tell us what you do, your goals, and your challenges. Natural language — no forms.',
                icon: MessageSquare
              },
              {
                step: '02',
                title: 'Choose Your C-Suite',
                description: 'Select which AI executives you need. CEO for strategy? CFO for finances? CSO for sales?',
                icon: Users
              },
              {
                step: '03',
                title: 'Get Your Strategy',
                description: 'Your AI executives collaborate and deliver a complete business strategy in under 30 seconds.',
                icon: ZapIcon
              }
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '40px',
                    padding: '40px',
                    background: 'white',
                    borderRadius: '24px',
                    border: '1px solid rgba(150, 247, 214, 0.4)',
                    boxShadow: '0 4px 20px rgba(10, 37, 64, 0.04)',
                  }}
                >
                  <div style={{
                    width: 80,
                    height: 80,
                    borderRadius: '20px',
                    background: '#635BFF',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}>
                    <span style={{ fontSize: '1.8rem', fontWeight: 800, color: 'white' }}>{item.step}</span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0A2540', marginBottom: '8px' }}>
                      {item.title}
                    </h3>
                    <p style={{ fontSize: '1.1rem', color: '#425466', lineHeight: 1.6 }}>
                      {item.description}
                    </p>
                  </div>
                  <Icon size={32} color="#96F7D6" />
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section style={{ 
        padding: '120px 24px', 
        background: 'white',
        position: 'relative',
        zIndex: 10,
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{ textAlign: 'center', marginBottom: '80px' }}
          >
            <h2 style={{
              fontSize: 'clamp(2.2rem, 4vw, 3.5rem)',
              fontWeight: 800,
              color: '#0A2540',
              letterSpacing: '-0.03em',
            }}>
              Loved by founders
            </h2>
          </motion.div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
            gap: '28px',
          }}>
            {testimonials.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -6 }}
                style={{
                  background: '#F5F9FF',
                  borderRadius: '24px',
                  padding: '36px',
                  border: '1px solid rgba(150, 247, 214, 0.4)',
                }}
              >
                <div style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: '#635BFF',
                  display: 'grid',
                  placeItems: 'center',
                  marginBottom: 24,
                }}>
                  <Quote size={20} color="white" />
                </div>
                <p style={{
                  fontSize: '1.15rem',
                  color: '#0A2540',
                  lineHeight: 1.7,
                  marginBottom: 24,
                  fontWeight: 450,
                }}>
                  "{t.quote}"
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    background: `linear-gradient(135deg, #635BFF, #00D4AA)`,
                    display: 'grid',
                    placeItems: 'center',
                    fontWeight: 700,
                    color: 'white',
                  }}>
                    {t.author[0]}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, color: '#0A2540' }}>{t.author}</div>
                    <div style={{ fontSize: '0.9rem', color: '#425466' }}>{t.role}</div>
                  </div>
                </div>
                <div style={{
                  marginTop: 20,
                  padding: '12px 20px',
                  background: 'rgba(0, 212, 170, 0.12)',
                  borderRadius: 12,
                  display: 'inline-block',
                }}>
                  <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#00A886' }}>
                    {t.metric}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{ 
        padding: '140px 24px', 
        background: '#0A2540',
        position: 'relative',
        zIndex: 10,
      }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{
              fontSize: 'clamp(2.5rem, 5vw, 4rem)',
              fontWeight: 800,
              color: 'white',
              letterSpacing: '-0.03em',
              marginBottom: '24px',
            }}
          >
            Ready to meet your
            <br />
            <span style={{ color: '#00D4AA' }}>AI C-Suite?</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            style={{
              fontSize: '1.25rem',
              color: '#A3B8C2',
              marginBottom: '40px',
              fontWeight: 450,
            }}
          >
            Join thousands of founders who replaced their consulting budget with Cortex.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}
          >
            <Link to="/dashboard" style={{
              padding: '18px 40px',
              borderRadius: '14px',
              background: '#635BFF',
              color: 'white',
              fontSize: '1.15rem',
              fontWeight: 600,
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              boxShadow: '0 4px 20px rgba(99, 91, 255, 0.4)',
              transition: 'all 0.2s',
            }}>
              Get Started Free <ArrowRight size={20} />
            </Link>
            <Link to="/demo" style={{
              padding: '18px 40px',
              borderRadius: '14px',
              background: 'transparent',
              color: 'white',
              fontSize: '1.15rem',
              fontWeight: 600,
              textDecoration: 'none',
              border: '2px solid rgba(255,255,255,0.3)',
              transition: 'all 0.2s',
            }}>
              Watch Demo
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        padding: '60px 24px',
        background: 'white',
        borderTop: '1px solid rgba(150, 247, 214, 0.4)',
        position: 'relative',
        zIndex: 10,
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '30px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                background: 'linear-gradient(135deg, #0A2540, #00D4AA)',
                display: 'grid',
                placeItems: 'center',
              }}>
                <BrainCircuit size={20} color="white" />
              </div>
              <div>
                <span style={{ fontSize: '1.3rem', fontWeight: 800, color: '#0A2540', display: 'block' }}>Cortex</span>
                <span style={{ fontSize: '0.85rem', color: '#6B7B8F' }}>AI Agent Olympics, Milan 2026</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '40px' }}>
              <Link to="/dashboard" style={{ fontSize: '1rem', color: '#0A2540', fontWeight: 600, textDecoration: 'none' }}>Dashboard</Link>
              <Link to="/inbox" style={{ fontSize: '1rem', color: '#425466', textDecoration: 'none' }}>Inbox</Link>
              <Link to="/collaboration" style={{ fontSize: '1rem', color: '#425466', textDecoration: 'none' }}>War Room</Link>
              <Link to="/integrations" style={{ fontSize: '1rem', color: '#425466', textDecoration: 'none' }}>Integrations</Link>
            </div>
          </div>
          <div style={{ marginTop: '40px', paddingTop: '30px', borderTop: '1px solid rgba(150, 247, 214, 0.4)', textAlign: 'center' }}>
            <p style={{ fontSize: '0.9rem', color: '#6B7B8F' }}>
              © 2026 Cortex. Built for the AI Agent Olympics @ Milan AI Week.
            </p>
          </div>
        </div>
      </footer>

      {/* Netflix-Style Agent Selection Modal */}
      <AnimatePresence>
        {showAgentSelect && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(245, 249, 255, 0.98)',
              backdropFilter: 'blur(20px)',
              zIndex: 100,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '40px 24px',
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              style={{ width: '100%', maxWidth: '1100px' }}
            >
              <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                <h2 style={{
                  fontSize: 'clamp(2.2rem, 4vw, 3.5rem)',
                  fontWeight: 800,
                  color: '#0A2540',
                  marginBottom: '16px',
                  letterSpacing: '-0.03em',
                }}>
                  Choose Your C-Suite
                </h2>
                <p style={{ color: '#425466', fontSize: '1.2rem' }}>
                  Select which AI executives will run your business operations
                </p>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '28px',
                marginBottom: '60px',
              }}>
                {agentProfiles.map((agent, i) => {
                  const Icon = agent.icon;
                  const isSelected = selectedAgents.includes(agent.id);

                  return (
                    <motion.div
                      key={agent.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.08 }}
                      whileHover={{ scale: 1.06, y: -10 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleAgentToggle(agent.id)}
                      style={{
                        cursor: 'pointer',
                        position: 'relative',
                      }}
                    >
                      <div style={{
                        borderRadius: '24px',
                        overflow: 'hidden',
                        border: isSelected ? `4px solid ${agent.color}` : `4px solid rgba(150, 247, 214, 0.4)`,
                        boxShadow: isSelected 
                          ? `0 20px 50px ${agent.color}30, 0 10px 20px rgba(10, 37, 64, 0.15)` 
                          : `0 4px 20px rgba(10, 37, 64, 0.08)`,
                        transition: 'all 0.3s',
                      }}>
                        <div style={{
                          aspectRatio: '3/4',
                          background: isSelected 
                            ? `linear-gradient(135deg, ${agent.color}15, ${agent.color}05)`
                            : 'white',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '32px',
                        }}>
                          <motion.div 
                            animate={isSelected ? { scale: [1, 1.15, 1] } : {}}
                            transition={{ duration: 0.5 }}
                            style={{
                              width: 76,
                              height: 76,
                              borderRadius: '50%',
                              background: agent.color,
                              display: 'grid',
                              placeItems: 'center',
                              marginBottom: 24,
                              boxShadow: `0 8px 32px ${agent.color}40`,
                            }}
                          >
                            <Icon size={32} color="white" />
                          </motion.div>
                          <div style={{
                            fontSize: '2rem',
                            fontWeight: 800,
                            color: '#0A2540',
                            marginBottom: 10,
                            letterSpacing: '-0.02em',
                          }}>
                            {agent.name}
                          </div>
                          <div style={{
                            fontSize: '0.9rem',
                            color: '#425466',
                            textAlign: 'center',
                            fontWeight: 500,
                          }}>
                            {agent.desc}
                          </div>
                        </div>
                      </div>
                      
                      {isSelected && (
                        <motion.div
                          initial={{ scale: 0, rotate: -180 }}
                          animate={{ scale: 1, rotate: 0 }}
                          style={{
                            position: 'absolute',
                            top: -10,
                            right: -10,
                            width: 40,
                            height: 40,
                            borderRadius: '50%',
                            background: agent.color,
                            display: 'grid',
                            placeItems: 'center',
                            boxShadow: `0 4px 16px ${agent.color}40`,
                            border: '4px solid #F5F9FF',
                          }}
                        >
                          <CheckCircle2 size={22} color="white" />
                        </motion.div>
                      )}
                    </motion.div>
                  );
                })}
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', gap: '16px' }}>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setShowAgentSelect(false)}
                  style={{
                    padding: '18px 40px',
                    borderRadius: '16px',
                    border: '2px solid rgba(150, 247, 214, 0.5)',
                    background: 'white',
                    color: '#425466',
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Back
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={launchAgents}
                  disabled={selectedAgents.length === 0 || isOnboarding}
                  style={{
                    padding: '18px 48px',
                    borderRadius: '16px',
                    border: 'none',
                    background: selectedAgents.length > 0 ? '#635BFF' : '#94A3B8',
                    color: 'white',
                    fontSize: '1.1rem',
                    fontWeight: 700,
                    cursor: selectedAgents.length > 0 && !isOnboarding ? 'pointer' : 'not-allowed',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    boxShadow: selectedAgents.length > 0 ? '0 8px 32px rgba(99, 91, 255, 0.4)' : 'none',
                  }}
                >
                  {isOnboarding ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      >
                        <Zap size={22} />
                      </motion.div>
                      Launching {selectedAgents.length} Agents...
                    </>
                  ) : (
                    <>
                      <Sparkles size={22} />
                      Launch {selectedAgents.length} Agent{selectedAgents.length !== 1 ? 's' : ''}
                    </>
                  )}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
