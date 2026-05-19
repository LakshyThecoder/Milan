import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useTransform, useSpring, useMotionValue } from 'framer-motion';
import {
  Crown, DollarSign, Target, Megaphone, Cpu, ArrowRight, Play,
  Sparkles, Zap, Activity, TrendingUp, Users, Clock, Shield,
  ChevronRight, Mic, BarChart3, Brain, Workflow, Globe,
  MessageSquare, Mail, CheckCircle2, XCircle, Bot, Command
} from 'lucide-react';

// Animated background particles
const ParticleField = () => {
  const canvasRef = useRef(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const particles = [];
    for (let i = 0; i < 50; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 2 + 1,
        opacity: Math.random() * 0.5 + 0.2
      });
    }
    
    let animationId;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(99, 91, 255, ${p.opacity})`;
        ctx.fill();
      });
      
      // Draw connections
      particles.forEach((p1, i) => {
        particles.slice(i + 1).forEach(p2 => {
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          if (dist < 150) {
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(99, 91, 255, ${0.1 * (1 - dist / 150)})`;
            ctx.stroke();
          }
        });
      });
      
      animationId = requestAnimationFrame(animate);
    };
    
    animate();
    
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    window.addEventListener('resize', handleResize);
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);
  
  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
      }}
    />
  );
};

// Animated grid background
const GridBackground = () => {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: `
        linear-gradient(90deg, rgba(99, 91, 255, 0.03) 1px, transparent 1px),
        linear-gradient(rgba(99, 91, 255, 0.03) 1px, transparent 1px)
      `,
      backgroundSize: '60px 60px',
      pointerEvents: 'none',
    }} />
  );
};

// Aurora gradient effect
const AuroraBackground = () => {
  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: `
        radial-gradient(ellipse 80% 50% at 50% -20%, rgba(99, 91, 255, 0.15), transparent),
        radial-gradient(ellipse 60% 40% at 80% 50%, rgba(0, 212, 170, 0.1), transparent),
        radial-gradient(ellipse 60% 40% at 20% 80%, rgba(99, 91, 255, 0.08), transparent)
      `,
      pointerEvents: 'none',
    }} />
  );
};

// Typing animation hook
const useTypingAnimation = (text, speed = 50, startDelay = 0) => {
  const [displayedText, setDisplayedText] = useState('');
  const [isComplete, setIsComplete] = useState(false);
  
  useEffect(() => {
    setDisplayedText('');
    setIsComplete(false);
    
    const timeout = setTimeout(() => {
      let currentIndex = 0;
      const interval = setInterval(() => {
        if (currentIndex <= text.length) {
          setDisplayedText(text.slice(0, currentIndex));
          currentIndex++;
        } else {
          setIsComplete(true);
          clearInterval(interval);
        }
      }, speed);
      
      return () => clearInterval(interval);
    }, startDelay);
    
    return () => clearTimeout(timeout);
  }, [text, speed, startDelay]);
  
  return { displayedText, isComplete };
};

// Cinematic executive showcase - ONE CARD AT A TIME
const ExecutiveShowcase = ({ executives, activeIndex, onNext }) => {
  const agent = executives[activeIndex];
  const Icon = agent.icon;
  const [showDetails, setShowDetails] = useState(false);
  
  const { displayedText: titleText } = useTypingAnimation(agent.fullName, 40, 300);
  const { displayedText: descText, isComplete: descComplete } = useTypingAnimation(agent.description, 30, 800);
  
  useEffect(() => {
    setShowDetails(false);
    const timer = setTimeout(() => setShowDetails(true), 1200);
    return () => clearTimeout(timer);
  }, [activeIndex]);
  
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 40,
    }}>
      {/* Main Card */}
      <motion.div
        key={agent.id}
        initial={{ opacity: 0, scale: 0.8, y: 50 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.8, y: -50 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        style={{
          width: 380,
          padding: 48,
          borderRadius: 32,
          background: `linear-gradient(145deg, ${agent.color}15, rgba(20, 20, 30, 0.95))`,
          border: `2px solid ${agent.color}50`,
          boxShadow: `
            0 40px 80px -20px ${agent.color}40,
            0 0 60px ${agent.color}20,
            inset 0 1px 0 rgba(255,255,255,0.1)
          `,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Animated background glow */}
        <motion.div
          animate={{
            opacity: [0.3, 0.6, 0.3],
            scale: [1, 1.2, 1],
          }}
          transition={{ duration: 4, repeat: Infinity }}
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: 300,
            height: 300,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${agent.color}40 0%, transparent 70%)`,
            transform: 'translate(-50%, -50%)',
            filter: 'blur(40px)',
          }}
        />
        
        {/* Status pulse */}
        <div style={{
          position: 'absolute',
          top: 24,
          right: 24,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}>
          <span style={{ fontSize: '0.75rem', color: '#00D4AA', fontWeight: 600 }}>ONLINE</span>
          <motion.div
            animate={{ scale: [1, 1.3, 1], opacity: [1, 0.7, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: '#00D4AA',
              boxShadow: '0 0 20px #00D4AA',
            }}
          />
        </div>
        
        {/* Content */}
        <div style={{ position: 'relative', zIndex: 10 }}>
          {/* Icon with ring animation */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 0.6, delay: 0.2, type: "spring" }}
            style={{
              width: 100,
              height: 100,
              borderRadius: 24,
              background: `linear-gradient(135deg, ${agent.color}, ${agent.color}80)`,
              display: 'grid',
              placeItems: 'center',
              marginBottom: 32,
              position: 'relative',
            }}
          >
            <Icon size={48} color="white" />
            
            {/* Rotating ring */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              style={{
                position: 'absolute',
                inset: -8,
                borderRadius: 28,
                border: `2px dashed ${agent.color}50`,
              }}
            />
          </motion.div>
          
          {/* Name with glitch effect */}
          <motion.h3
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            style={{
              fontSize: '3rem',
              fontWeight: 900,
              color: 'white',
              marginBottom: 8,
              letterSpacing: '-0.02em',
            }}
          >
            {agent.name}
          </motion.h3>
          
          {/* Full name with typing animation */}
          <div style={{
            fontSize: '1rem',
            color: agent.color,
            fontWeight: 700,
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            marginBottom: 24,
            minHeight: 24,
          }}>
            {titleText}
            <motion.span
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              style={{ marginLeft: 2 }}
            >
              |
            </motion.span>
          </div>
          
          {/* Description with typing */}
          <div style={{
            fontSize: '1.1rem',
            color: 'rgba(255,255,255,0.7)',
            lineHeight: 1.6,
            marginBottom: 32,
            minHeight: 54,
          }}>
            {descText}
            {!descComplete && (
              <motion.span
                animate={{ opacity: [1, 0] }}
                transition={{ duration: 0.5, repeat: Infinity }}
              >
                |
              </motion.span>
            )}
          </div>
          
          {/* Live Activities */}
          <AnimatePresence>
            {showDetails && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  padding: 20,
                  borderRadius: 16,
                  background: 'rgba(0,0,0,0.3)',
                  border: `1px solid ${agent.color}30`,
                }}
              >
                <div style={{
                  fontSize: '0.75rem',
                  color: 'rgba(255,255,255,0.4)',
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  marginBottom: 4,
                }}>
                  Live Activity Stream
                </div>
                
                {agent.activities.map((activity, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.15 }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                    }}
                  >
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        background: agent.color,
                      }}
                    />
                    <span style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.8)' }}>
                      {activity}
                    </span>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
          
          {/* Stats row */}
          <AnimatePresence>
            {showDetails && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                style={{
                  display: 'flex',
                  gap: 40,
                  marginTop: 24,
                  paddingTop: 24,
                  borderTop: '1px solid rgba(255,255,255,0.1)',
                }}
              >
                <div>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.6, type: "spring" }}
                    style={{
                      fontSize: '2rem',
                      fontWeight: 800,
                      color: agent.color,
                    }}
                  >
                    {agent.stats.tasks}
                  </motion.div>
                  <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>Tasks Today</div>
                </div>
                <div>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.7, type: "spring" }}
                    style={{
                      fontSize: '2rem',
                      fontWeight: 800,
                      color: '#00D4AA',
                    }}
                  >
                    {agent.stats.efficiency}%
                  </motion.div>
                  <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>Efficiency</div>
                </div>
                <div>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.8, type: "spring" }}
                    style={{
                      fontSize: '2rem',
                      fontWeight: 800,
                      color: '#FFD93D',
                    }}
                  >
                    {agent.stats.impact}
                  </motion.div>
                  <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>Impact Score</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
      
      {/* Navigation dots */}
      <div style={{ display: 'flex', gap: 12 }}>
        {executives.map((_, i) => (
          <motion.button
            key={i}
            onClick={() => onNext(i)}
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.9 }}
            style={{
              width: i === activeIndex ? 40 : 12,
              height: 12,
              borderRadius: 6,
              border: 'none',
              background: i === activeIndex 
                ? `linear-gradient(90deg, ${executives[i].color}, ${executives[i].color}80)`
                : 'rgba(255,255,255,0.2)',
              cursor: 'pointer',
              transition: 'all 0.3s',
            }}
          />
        ))}
      </div>
      
      {/* Auto-advance indicator */}
      <div style={{
        width: 200,
        height: 4,
        borderRadius: 2,
        background: 'rgba(255,255,255,0.1)',
        overflow: 'hidden',
      }}>
        <motion.div
          key={activeIndex}
          initial={{ width: 0 }}
          animate={{ width: '100%' }}
          transition={{ duration: 5, ease: "linear" }}
          onAnimationComplete={() => onNext((activeIndex + 1) % executives.length)}
          style={{
            height: '100%',
            background: `linear-gradient(90deg, ${agent.color}, ${agent.color}60)`,
          }}
        />
      </div>
    </div>
  );
};

// Trust badge marquee
const TrustMarquee = () => {
  const badges = [
    { name: 'Google Gemini', color: '#4285F4' },
    { name: 'Vultr', color: '#0066FF' },
    { name: 'Speechmatics', color: '#FF6B6B' },
    { name: 'Featherless', color: '#00D4AA' },
    { name: '27K+ AI Models', color: '#635BFF' },
    { name: '24/7 Autonomous', color: '#00A3E0' },
    { name: 'Milan AI Week 2026', color: '#FF6B6B' },
  ];
  
  return (
    <div style={{
      padding: '40px 0',
      background: 'rgba(0,0,0,0.3)',
      borderTop: '1px solid rgba(255,255,255,0.05)',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
      overflow: 'hidden',
    }}>
      <motion.div
        animate={{ x: [0, -1500] }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        style={{
          display: 'flex',
          gap: 80,
          whiteSpace: 'nowrap',
        }}
      >
        {[...badges, ...badges, ...badges].map((badge, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              fontSize: '0.9rem',
              fontWeight: 600,
              color: 'rgba(255,255,255,0.6)',
            }}
          >
            <div style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: badge.color,
              boxShadow: `0 0 10px ${badge.color}`,
            }} />
            {badge.name}
          </div>
        ))}
      </motion.div>
    </div>
  );
};

// Workflow step component
const WorkflowStep = ({ step, index, isActive }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      whileInView={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, delay: index * 0.2 }}
      viewport={{ once: true }}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 24,
        padding: '40px',
        borderRadius: 20,
        background: isActive 
          ? 'linear-gradient(145deg, rgba(99, 91, 255, 0.1), rgba(0, 212, 170, 0.05))'
          : 'rgba(255,255,255,0.02)',
        border: `1px solid ${isActive ? '#635BFF50' : 'rgba(255,255,255,0.05)'}`,
        marginBottom: 24,
      }}
    >
      <div style={{
        width: 60,
        height: 60,
        borderRadius: 16,
        background: isActive 
          ? 'linear-gradient(135deg, #635BFF, #00D4AA)'
          : 'rgba(255,255,255,0.1)',
        display: 'grid',
        placeItems: 'center',
        flexShrink: 0,
      }}>
        <step.icon size={28} color="white" />
      </div>
      
      <div style={{ flex: 1 }}>
        <div style={{
          fontSize: '0.75rem',
          fontWeight: 700,
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          color: isActive ? '#00D4AA' : 'rgba(255,255,255,0.4)',
          marginBottom: 8,
        }}>
          Step {index + 1}
        </div>
        <h3 style={{
          fontSize: '1.5rem',
          fontWeight: 700,
          color: 'white',
          marginBottom: 12,
        }}>
          {step.title}
        </h3>
        <p style={{
          fontSize: '1rem',
          color: 'rgba(255,255,255,0.6)',
          lineHeight: 1.6,
          marginBottom: 20,
        }}>
          {step.description}
        </p>
        
        {/* Animated preview */}
        {isActive && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            style={{
              padding: 16,
              borderRadius: 12,
              background: 'rgba(0,0,0,0.3)',
              border: '1px solid rgba(99, 91, 255, 0.3)',
              fontFamily: 'monospace',
              fontSize: '0.85rem',
              color: '#00D4AA',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <div style={{ 
                width: 8, 
                height: 8, 
                borderRadius: '50%', 
                background: '#00D4AA',
                animation: 'pulse 1s infinite' 
              }} />
              <span>AI processing...</span>
            </div>
            {step.preview}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

// Main landing page
export default function LandingV2() {
  const navigate = useNavigate();
  const [activeExecutive, setActiveExecutive] = useState(0);
  const [businessInput, setBusinessInput] = useState('');
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
  
  const executives = [
    {
      id: 'ceo',
      name: 'CEO',
      fullName: 'Chief Executive Officer',
      description: 'Strategic vision and market leadership',
      icon: Crown,
      color: '#635BFF',
      activities: ['Market analysis complete', 'Strategy roadmap updated', 'Board deck prepared'],
      stats: { tasks: 47, efficiency: 94, impact: 98 },
    },
    {
      id: 'cfo',
      name: 'CFO',
      fullName: 'Chief Financial Officer',
      description: 'Financial optimization and growth',
      icon: DollarSign,
      color: '#00D4AA',
      activities: ['Burn rate optimized', '$14K savings identified', 'Forecast updated'],
      stats: { tasks: 32, efficiency: 98, impact: 95 },
    },
    {
      id: 'cto',
      name: 'CTO',
      fullName: 'Chief Technology Officer',
      description: 'Technology architecture and scaling',
      icon: Cpu,
      color: '#00A3E0',
      activities: ['Architecture reviewed', 'Deployment automated', 'AI pipeline optimized'],
      stats: { tasks: 56, efficiency: 91, impact: 92 },
    },
    {
      id: 'cmo',
      name: 'CMO',
      fullName: 'Chief Marketing Officer',
      description: 'Growth marketing and brand building',
      icon: Megaphone,
      color: '#FF6B6B',
      activities: ['Campaign generated', 'SEO analysis complete', 'Content strategy ready'],
      stats: { tasks: 41, efficiency: 89, impact: 94 },
    },
    {
      id: 'cso',
      name: 'CSO',
      fullName: 'Chief Sales Officer',
      description: 'Revenue generation and sales optimization',
      icon: Target,
      color: '#FFD93D',
      activities: ['Pipeline analyzed', 'Pricing optimized', 'Lead scoring updated'],
      stats: { tasks: 38, efficiency: 93, impact: 96 },
    },
  ];
  
  const workflowSteps = [
    {
      icon: Mic,
      title: 'Describe Your Company',
      description: 'Simply tell us about your business, goals, and challenges using voice or text. Our AI understands context, not just keywords.',
      preview: '> Analyzing: "Milan restaurant, fine dining, lunch rush issue..."\n> Processing market data...\n> Identifying opportunities...',
    },
    {
      icon: Brain,
      title: 'AI Executives Assemble',
      description: 'Your personalized C-Suite team materializes instantly. Each executive is trained on your specific business context and market.',
      preview: '> Deploying CEO, CFO, CTO, CMO, CSO...\n> Loading business context...\n> Calibrating strategic models...',
    },
    {
      icon: Workflow,
      title: 'Autonomous Collaboration',
      description: 'Watch as your executives work together in real-time, sharing insights, debating strategies, and making coordinated decisions.',
      preview: '> CEO: "Expanding to Rome viable"\n> CFO: "ROI projection: 340% in 18mo"\n> CMO: "Launch campaign ready"',
    },
    {
      icon: Activity,
      title: 'Company Runs Itself',
      description: 'Tasks execute automatically, strategies deploy, and your business operates with 24/7 executive intelligence monitoring everything.',
      preview: '> 47 tasks completed today\n> $14K savings identified\n> 3 opportunities flagged\n> 0 issues requiring attention',
    },
  ];
  
  return (
    <div style={{
      minHeight: '100vh',
      background: '#0A0A0F',
      color: 'white',
      fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      overflowX: 'hidden',
    }}>
      {/* CSS Animations */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-20px); }
        }
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 20px rgba(99, 91, 255, 0.5); }
          50% { box-shadow: 0 0 40px rgba(99, 91, 255, 0.8), 0 0 60px rgba(0, 212, 170, 0.4); }
        }
        @keyframes typing {
          from { width: 0; }
          to { width: 100%; }
        }
      `}</style>
      
      {/* Navigation */}
      <nav style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        padding: '20px 48px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        zIndex: 1000,
        background: 'rgba(10, 10, 15, 0.8)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            background: 'linear-gradient(135deg, #635BFF, #00D4AA)',
            display: 'grid',
            placeItems: 'center',
          }}>
            <Command size={24} color="white" />
          </div>
          <span style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
            Cortex
          </span>
        </div>
        
        <div style={{ display: 'flex', gap: 40, fontSize: '0.95rem', fontWeight: 500 }}>
          <a href="#executives" style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', transition: 'color 0.2s' }}>Executives</a>
          <a href="#how-it-works" style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', transition: 'color 0.2s' }}>How It Works</a>
          <a href="#demo" style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', transition: 'color 0.2s' }}>Demo</a>
          <a href="#enterprise" style={{ color: 'rgba(255,255,255,0.7)', textDecoration: 'none', transition: 'color 0.2s' }}>Enterprise</a>
        </div>
        
        <div style={{ display: 'flex', gap: 16 }}>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/login')}
            style={{
              padding: '12px 24px',
              borderRadius: 10,
              border: '1px solid rgba(255,255,255,0.2)',
              background: 'transparent',
              color: 'white',
              fontSize: '0.95rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Login
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.02, boxShadow: '0 0 30px rgba(99, 91, 255, 0.5)' }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/login')}
            style={{
              padding: '12px 28px',
              borderRadius: 10,
              border: 'none',
              background: 'linear-gradient(135deg, #635BFF, #00D4AA)',
              color: 'white',
              fontSize: '0.95rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Sparkles size={18} />
            Enter Cortex
          </motion.button>
        </div>
      </nav>
      
      {/* Hero Section */}
      <section style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        paddingTop: 80,
      }}>
        <AuroraBackground />
        <GridBackground />
        <ParticleField />
        
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 80,
          maxWidth: 1600,
          padding: '0 48px',
          position: 'relative',
          zIndex: 10,
        }}>
          {/* Left: Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            style={{ maxWidth: 600 }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 16px',
                borderRadius: 100,
                background: 'rgba(99, 91, 255, 0.1)',
                border: '1px solid rgba(99, 91, 255, 0.3)',
                fontSize: '0.85rem',
                fontWeight: 600,
                color: '#635BFF',
                marginBottom: 32,
              }}
            >
              <Zap size={14} />
              Milan AI Week 2026 Hackathon
            </motion.div>
            
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              style={{
                fontSize: 'clamp(3rem, 6vw, 5rem)',
                fontWeight: 800,
                lineHeight: 1.05,
                letterSpacing: '-0.03em',
                marginBottom: 24,
                background: 'linear-gradient(135deg, #fff 0%, #a5b4fc 50%, #00D4AA 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Your AI Executive Team.
              <br />
              <span style={{ color: '#635BFF', WebkitTextFillColor: '#635BFF' }}>Running 24/7.</span>
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              style={{
                fontSize: '1.25rem',
                color: 'rgba(255,255,255,0.6)',
                lineHeight: 1.7,
                marginBottom: 40,
              }}
            >
              Cortex gives every startup an AI CEO, CFO, CTO, CMO, and CSO 
              that think, plan, execute, and collaborate autonomously.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              style={{ display: 'flex', gap: 16, marginBottom: 40 }}
            >
              <motion.button
                whileHover={{ scale: 1.02, boxShadow: '0 0 40px rgba(99, 91, 255, 0.6)' }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/login')}
                style={{
                  padding: '18px 36px',
                  borderRadius: 14,
                  border: 'none',
                  background: 'linear-gradient(135deg, #635BFF, #00D4AA)',
                  color: 'white',
                  fontSize: '1.1rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  animation: 'glow 3s infinite',
                }}
              >
                <Sparkles size={22} />
                Launch Your AI Company
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                style={{
                  padding: '18px 36px',
                  borderRadius: 14,
                  border: '1px solid rgba(255,255,255,0.2)',
                  background: 'rgba(255,255,255,0.05)',
                  color: 'white',
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <Play size={22} />
                Watch Demo
              </motion.button>
            </motion.div>
            
            {/* Business Input */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9 }}
              style={{
                display: 'flex',
                gap: 12,
                background: 'rgba(255,255,255,0.05)',
                padding: 8,
                borderRadius: 16,
                border: '1px solid rgba(255,255,255,0.1)',
              }}
            >
              <input
                type="text"
                value={businessInput}
                onChange={(e) => setBusinessInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && businessInput.trim() && navigate('/login', { state: { businessDescription: businessInput } })}
                placeholder="Describe your business..."
                style={{
                  flex: 1,
                  padding: '16px 20px',
                  borderRadius: 10,
                  border: 'none',
                  background: 'transparent',
                  color: 'white',
                  fontSize: '1rem',
                  outline: 'none',
                }}
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => businessInput.trim() && navigate('/login', { state: { businessDescription: businessInput } })}
                disabled={!businessInput.trim()}
                style={{
                  padding: '16px 24px',
                  borderRadius: 10,
                  border: 'none',
                  background: businessInput.trim() ? 'linear-gradient(135deg, #635BFF, #00D4AA)' : 'rgba(255,255,255,0.1)',
                  color: 'white',
                  fontSize: '1rem',
                  fontWeight: 700,
                  cursor: businessInput.trim() ? 'pointer' : 'not-allowed',
                  opacity: businessInput.trim() ? 1 : 0.5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                Start <ArrowRight size={18} />
              </motion.button>
            </motion.div>
          </motion.div>
          
          {/* Right: Cinematic Executive Showcase */}
          <ExecutiveShowcase
            executives={executives}
            activeIndex={activeExecutive}
            onNext={setActiveExecutive}
          />
        </div>
      </section>
      
      {/* Trust Marquee */}
      <TrustMarquee />
      
      {/* Meet Your Executives Section */}
      <section id="executives" style={{
        padding: '120px 48px',
        position: 'relative',
      }}>
        <div style={{ maxWidth: 1400, margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            style={{ textAlign: 'center', marginBottom: 80 }}
          >
            <h2 style={{
              fontSize: 'clamp(2.5rem, 5vw, 3.5rem)',
              fontWeight: 800,
              marginBottom: 20,
              letterSpacing: '-0.02em',
            }}>
              Meet Your AI Executives
            </h2>
            <p style={{
              fontSize: '1.25rem',
              color: 'rgba(255,255,255,0.5)',
              maxWidth: 600,
              margin: '0 auto',
            }}>
              Five autonomous intelligence layers working in perfect coordination
            </p>
          </motion.div>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: 32,
          }}>
            {executives.map((exec, i) => {
              const Icon = exec.icon;
              return (
                <motion.div
                  key={exec.id}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -8, transition: { duration: 0.3 } }}
                  style={{
                    padding: 40,
                    borderRadius: 24,
                    background: 'linear-gradient(145deg, rgba(30,30,40,0.8), rgba(20,20,30,0.9))',
                    border: `1px solid ${exec.color}30`,
                    cursor: 'pointer',
                  }}
                >
                  <div style={{
                    width: 72,
                    height: 72,
                    borderRadius: 20,
                    background: `linear-gradient(135deg, ${exec.color}30, ${exec.color}10)`,
                    display: 'grid',
                    placeItems: 'center',
                    marginBottom: 24,
                    border: `1px solid ${exec.color}50`,
                  }}>
                    <Icon size={36} color={exec.color} />
                  </div>
                  
                  <h3 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: 8 }}>
                    {exec.name}
                  </h3>
                  <p style={{ fontSize: '0.9rem', color: exec.color, marginBottom: 16 }}>
                    {exec.fullName}
                  </p>
                  <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.6)', lineHeight: 1.6 }}>
                    {exec.activities[0]}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
      
      {/* How It Works Section */}
      <section id="how-it-works" style={{
        padding: '120px 48px',
        background: 'linear-gradient(180deg, transparent, rgba(99,91,255,0.03), transparent)',
      }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            style={{ textAlign: 'center', marginBottom: 80 }}
          >
            <h2 style={{
              fontSize: 'clamp(2.5rem, 5vw, 3.5rem)',
              fontWeight: 800,
              marginBottom: 20,
              letterSpacing: '-0.02em',
            }}>
              How It Works
            </h2>
            <p style={{
              fontSize: '1.25rem',
              color: 'rgba(255,255,255,0.5)',
              maxWidth: 500,
              margin: '0 auto',
            }}>
              From idea to autonomous execution in 4 steps
            </p>
          </motion.div>
          
          {workflowSteps.map((step, i) => (
            <WorkflowStep
              key={i}
              step={step}
              index={i}
              isActive={true}
            />
          ))}
        </div>
      </section>
      
      {/* Final CTA Section */}
      <section style={{
        padding: '160px 48px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `
            radial-gradient(ellipse 80% 50% at 50% 50%, rgba(99, 91, 255, 0.15), transparent),
            radial-gradient(ellipse 60% 40% at 20% 50%, rgba(0, 212, 170, 0.1), transparent)
          `,
        }} />
        
        <div style={{ position: 'relative', zIndex: 10 }}>
          <motion.h2
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            style={{
              fontSize: 'clamp(3rem, 6vw, 5rem)',
              fontWeight: 800,
              marginBottom: 24,
              letterSpacing: '-0.02em',
            }}
          >
            Build Your AI Executive Team Today
          </motion.h2>
          
          <motion.p
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            viewport={{ once: true }}
            style={{
              fontSize: '1.25rem',
              color: 'rgba(255,255,255,0.5)',
              marginBottom: 48,
              maxWidth: 600,
              margin: '0 auto 48px',
            }}
          >
            The future companies won't hire consultants. They'll deploy intelligence.
          </motion.p>
          
          <motion.button
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            whileHover={{ scale: 1.05, boxShadow: '0 0 60px rgba(99, 91, 255, 0.8)' }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/login')}
            style={{
              padding: '24px 60px',
              borderRadius: 16,
              border: 'none',
              background: 'linear-gradient(135deg, #635BFF, #00D4AA)',
              color: 'white',
              fontSize: '1.3rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 16,
              animation: 'glow 2s infinite',
            }}
          >
            <Sparkles size={28} />
            Enter Cortex
          </motion.button>
        </div>
      </section>
      
      {/* Footer */}
      <footer style={{
        padding: '60px 48px',
        borderTop: '1px solid rgba(255,255,255,0.05)',
        background: 'rgba(0,0,0,0.3)',
      }}>
        <div style={{
          maxWidth: 1400,
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'linear-gradient(135deg, #635BFF, #00D4AA)',
              display: 'grid',
              placeItems: 'center',
            }}>
              <Command size={20} color="white" />
            </div>
            <span style={{ fontSize: '1.25rem', fontWeight: 800 }}>Cortex</span>
          </div>
          
          <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.4)' }}>
            Built for Milan AI Week 2026 Hackathon
          </p>
          
          <div style={{ display: 'flex', gap: 24, fontSize: '0.9rem' }}>
            <a href="#" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>Privacy</a>
            <a href="#" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>Terms</a>
            <a href="#" style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none' }}>Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
