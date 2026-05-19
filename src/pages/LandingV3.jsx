import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useTransform, useInView } from 'framer-motion';
import {
  Crown, DollarSign, Target, Megaphone, Cpu, ArrowRight,
  Sparkles, Activity, BarChart3, Brain, Workflow, Command,
  Zap, TrendingUp, Users, Clock, Globe, MessageSquare,
  ChevronRight, Play, Mic
} from 'lucide-react';

// Color system - mature palette
const colors = {
  bg: {
    primary: '#0B0D0F',
    secondary: '#111315',
    tertiary: '#171A1D',
    surface: '#16181B',
    surfaceElevated: '#1D2125',
    surfaceHigher: '#252A31',
  },
  text: {
    primary: '#F5F7FA',
    secondary: '#B8C0CC',
    tertiary: '#7D8794',
  },
  accent: '#4DA2FF',
  accentGlow: 'rgba(77, 162, 255, 0.15)',
  border: 'rgba(255, 255, 255, 0.08)',
  borderHover: 'rgba(255, 255, 255, 0.15)',
};

// Typography component
const Text = ({ children, variant = 'body', className = '', style = {} }) => {
  const variants = {
    headline: {
      fontSize: 'clamp(3.5rem, 8vw, 7rem)',
      fontWeight: 700,
      lineHeight: 0.92,
      letterSpacing: '-0.06em',
      color: colors.text.primary,
    },
    subheadline: {
      fontSize: 'clamp(1.25rem, 2vw, 1.5rem)',
      fontWeight: 400,
      lineHeight: 1.5,
      letterSpacing: '-0.02em',
      color: colors.text.secondary,
    },
    label: {
      fontSize: '0.75rem',
      fontWeight: 600,
      letterSpacing: '0.2em',
      textTransform: 'uppercase',
      color: colors.text.tertiary,
    },
    body: {
      fontSize: '1rem',
      lineHeight: 1.6,
      color: colors.text.secondary,
    },
    stat: {
      fontSize: '2.5rem',
      fontWeight: 700,
      letterSpacing: '-0.04em',
      color: colors.text.primary,
    },
  };

  return (
    <span style={{ ...variants[variant], ...style }} className={className}>
      {children}
    </span>
  );
};

// Noise texture overlay
const NoiseTexture = () => (
  <div
    style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
      opacity: 0.03,
      pointerEvents: 'none',
      zIndex: 9999,
    }}
  />
);

// Subtle grid background
const GridBackground = () => (
  <div
    style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundImage: `
        linear-gradient(to right, ${colors.border} 1px, transparent 1px),
        linear-gradient(to bottom, ${colors.border} 1px, transparent 1px)
      `,
      backgroundSize: '60px 60px',
      opacity: 0.5,
      pointerEvents: 'none',
    }}
  />
);

// Volumetric lighting effect
const VolumetricLight = () => (
  <div
    style={{
      position: 'absolute',
      top: '-50%',
      left: '50%',
      width: '100vw',
      height: '100vw',
      transform: 'translateX(-50%)',
      background: `radial-gradient(ellipse at center, ${colors.accentGlow} 0%, transparent 60%)`,
      pointerEvents: 'none',
      filter: 'blur(100px)',
    }}
  />
);

// Executive node component
const ExecutiveNode = ({ 
  executive, 
  isActive, 
  onClick, 
  activity,
  delay = 0 
}) => {
  const Icon = executive.icon;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay }}
      onClick={onClick}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '12px',
        cursor: 'pointer',
        padding: '24px',
        borderRadius: '18px',
        background: isActive ? colors.bg.surfaceElevated : 'transparent',
        border: `1px solid ${isActive ? colors.accent : colors.border}`,
        transition: 'all 0.3s ease',
        minWidth: '160px',
      }}
    >
      {/* Icon with glow */}
      <div
        style={{
          width: '56px',
          height: '56px',
          borderRadius: '14px',
          background: isActive 
            ? `linear-gradient(135deg, ${colors.accent}20, ${colors.accent}05)`
            : colors.bg.surface,
          border: `1px solid ${isActive ? colors.accent : colors.border}`,
          display: 'grid',
          placeItems: 'center',
          position: 'relative',
          boxShadow: isActive ? `0 0 30px ${colors.accentGlow}` : 'none',
        }}
      >
        <Icon size={26} color={isActive ? colors.accent : colors.text.tertiary} />
        
        {/* Activity pulse */}
        {isActive && (
          <motion.div
            animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            style={{
              position: 'absolute',
              inset: '-4px',
              borderRadius: '18px',
              border: `2px solid ${colors.accent}`,
            }}
          />
        )}
      </div>
      
      {/* Name */}
      <div
        style={{
          fontSize: '0.875rem',
          fontWeight: 600,
          color: isActive ? colors.text.primary : colors.text.secondary,
          letterSpacing: '-0.02em',
        }}
      >
        {executive.name}
      </div>
      
      {/* Activity stream */}
      <div
        style={{
          fontSize: '0.7rem',
          color: colors.text.tertiary,
          textAlign: 'center',
          maxWidth: '120px',
          height: '32px',
          overflow: 'hidden',
          lineHeight: 1.4,
        }}
      >
        {activity}
      </div>
    </motion.div>
  );
};

// Connection line component
const ConnectionLine = ({ active, delay = 0 }) => (
  <motion.div
    initial={{ scaleX: 0 }}
    animate={{ scaleX: active ? 1 : 0.3 }}
    transition={{ duration: 0.8, delay }}
    style={{
      width: '60px',
      height: '1px',
      background: `linear-gradient(90deg, ${colors.accent}, transparent)`,
      transformOrigin: 'left center',
      opacity: active ? 1 : 0.3,
    }}
  />
);

// Executive Activity System
const ExecutiveActivitySystem = ({ 
  executives, 
  activeExecutive, 
  onSelect,
  activities 
}) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        padding: '40px',
        borderRadius: '24px',
        background: colors.bg.surface,
        border: `1px solid ${colors.border}`,
      }}
    >
      {executives.map((exec, index) => (
        <React.Fragment key={exec.id}>
          <ExecutiveNode
            executive={exec}
            isActive={activeExecutive === index}
            onClick={() => onSelect(index)}
            activity={activities[index]}
            delay={index * 0.1}
          />
          {index < executives.length - 1 && (
            <ConnectionLine 
              active={activeExecutive === index || activeExecutive === index + 1}
              delay={index * 0.1 + 0.3}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

// Animated activity stream
const ActivityStream = ({ activities, activeIndex }) => {
  return (
    <div
      style={{
        padding: '24px',
        borderRadius: '18px',
        background: colors.bg.surface,
        border: `1px solid ${colors.border}`,
        minHeight: '200px',
      }}
    >
      <div
        style={{
          fontSize: '0.7rem',
          fontWeight: 600,
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          color: colors.text.tertiary,
          marginBottom: '16px',
        }}
      >
        Live Executive Activity
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {activities.map((activity, index) => (
          <motion.div
            key={`${activeIndex}-${index}`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.15 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 16px',
              borderRadius: '12px',
              background: index === 0 ? colors.bg.surfaceElevated : 'transparent',
              border: index === 0 ? `1px solid ${colors.borderHover}` : 'none',
            }}
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: index * 0.2 }}
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: colors.accent,
              }}
            />
            <span style={{ fontSize: '0.85rem', color: colors.text.secondary }}>
              {activity}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// Trust strip
const TrustStrip = () => {
  const partners = [
    { name: 'Vultr', color: '#0066FF' },
    { name: 'Google Gemini', color: '#4285F4' },
    { name: 'Speechmatics', color: '#FF6B6B' },
    { name: 'Featherless', color: '#00D4AA' },
    { name: '27K+ AI Models', color: colors.accent },
  ];

  return (
    <div
      style={{
        padding: '20px 0',
        borderTop: `1px solid ${colors.border}`,
        borderBottom: `1px solid ${colors.border}`,
        background: colors.bg.secondary,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '48px',
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0 48px',
        }}
      >
        {partners.map((partner) => (
          <motion.div
            key={partner.name}
            whileHover={{ color: partner.color }}
            style={{
              fontSize: '0.8rem',
              fontWeight: 500,
              color: colors.text.tertiary,
              cursor: 'default',
              transition: 'color 0.3s',
              letterSpacing: '-0.01em',
            }}
          >
            {partner.name}
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// Navigation
const Navigation = () => {
  const navigate = useNavigate();

  return (
    <nav
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        padding: '20px 48px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        zIndex: 1000,
        background: `linear-gradient(to bottom, ${colors.bg.primary} 0%, transparent 100%)`,
      }}
    >
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            background: colors.bg.surfaceElevated,
            border: `1px solid ${colors.border}`,
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <Command size={20} color={colors.accent} />
        </div>
        <span
          style={{
            fontSize: '1.25rem',
            fontWeight: 700,
            color: colors.text.primary,
            letterSpacing: '-0.03em',
          }}
        >
          Cortex
        </span>
      </div>

      {/* Links */}
      <div style={{ display: 'flex', gap: '40px' }}>
        {['Product', 'Executives', 'Enterprise', 'Pricing'].map((link) => (
          <a
            key={link}
            href={`#${link.toLowerCase()}`}
            style={{
              fontSize: '0.9rem',
              color: colors.text.tertiary,
              textDecoration: 'none',
              fontWeight: 500,
              transition: 'color 0.2s',
            }}
            onMouseEnter={(e) => (e.target.style.color = colors.text.primary)}
            onMouseLeave={(e) => (e.target.style.color = colors.text.tertiary)}
          >
            {link}
          </a>
        ))}
      </div>

      {/* CTA */}
      <div style={{ display: 'flex', gap: '16px' }}>
        <button
          onClick={() => navigate('/login')}
          style={{
            padding: '10px 20px',
            borderRadius: '10px',
            border: `1px solid ${colors.border}`,
            background: 'transparent',
            color: colors.text.secondary,
            fontSize: '0.9rem',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          Login
        </button>
        <button
          onClick={() => navigate('/demo')}
          style={{
            padding: '10px 24px',
            borderRadius: '10px',
            border: 'none',
            background: colors.accent,
            color: colors.bg.primary,
            fontSize: '0.9rem',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          Try Demo
        </button>
      </div>
    </nav>
  );
};

// Typing Animation Hook
const useTypingAnimation = (text, speed = 50, delay = 0) => {
  const [displayedText, setDisplayedText] = useState('');
  const [showCursor, setShowCursor] = useState(true);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    setDisplayedText('');
    setIsComplete(false);
    setShowCursor(true);

    const startTimeout = setTimeout(() => {
      let currentIndex = 0;
      const interval = setInterval(() => {
        if (currentIndex <= text.length) {
          setDisplayedText(text.slice(0, currentIndex));
          currentIndex++;
        } else {
          setIsComplete(true);
          clearInterval(interval);
          // Blink cursor for a bit then hide
          setTimeout(() => setShowCursor(false), 1500);
        }
      }, speed);

      return () => clearInterval(interval);
    }, delay);

    return () => clearTimeout(startTimeout);
  }, [text, speed, delay]);

  return { displayedText, showCursor, isComplete };
};

// Enhanced Executive Card Component
const EnhancedExecutiveCard = ({ executives, activeExecutive, setActiveExecutive }) => {
  const exec = executives[activeExecutive];
  const Icon = exec.icon;
  const [key, setKey] = useState(0);

  // Reset animation key when executive changes
  useEffect(() => {
    setKey(prev => prev + 1);
  }, [activeExecutive]);

  // Typing animations
  const { displayedText: fullNameText, showCursor: showFullNameCursor } = useTypingAnimation(
    exec.fullName,
    40,
    200
  );
  
  const { displayedText: descText, showCursor: showDescCursor, isComplete: descComplete } = useTypingAnimation(
    'Autonomous executive intelligence',
    30,
    600
  );

  // Auto-advance timer
  useEffect(() => {
    const timer = setTimeout(() => {
      setActiveExecutive((prev) => (prev + 1) % executives.length);
    }, 5000);
    return () => clearTimeout(timer);
  }, [activeExecutive, setActiveExecutive, executives.length]);

  return (
    <motion.div
      initial={{ opacity: 0, x: 100, rotateY: -15 }}
      animate={{ opacity: 1, x: 0, rotateY: 0 }}
      transition={{ duration: 0.8, delay: 0.3, type: 'spring', stiffness: 100 }}
      style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        gap: '24px',
        perspective: '1000px',
      }}
    >
      {/* Main Card */}
      <div style={{ position: 'relative', width: '400px' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={key}
            initial={{ opacity: 0, scale: 0.8, rotateX: -10, y: 50 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, rotateX: 10, y: -30 }}
            transition={{ 
              duration: 0.6, 
              type: 'spring',
              stiffness: 200,
              damping: 20
            }}
            style={{
              padding: '28px 28px',
              borderRadius: '22px',
              background: `linear-gradient(145deg, ${colors.bg.surface} 0%, ${colors.bg.surfaceElevated} 100%)`,
              border: `2px solid ${exec.color}60`,
              boxShadow: `
                0 0 0 1px ${colors.border},
                0 20px 60px -20px rgba(0,0,0,0.5),
                0 0 80px -20px ${exec.color}30,
                inset 0 1px 0 rgba(255,255,255,0.05)
              `,
              position: 'relative',
              overflow: 'hidden',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Animated background glow */}
            <motion.div
              animate={{ 
                opacity: [0.4, 0.7, 0.4],
                scale: [1, 1.1, 1],
              }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                position: 'absolute',
                top: '30%',
                left: '50%',
                width: 350,
                height: 350,
                borderRadius: '50%',
                background: `radial-gradient(circle, ${exec.color}40 0%, ${exec.color}10 40%, transparent 70%)`,
                transform: 'translate(-50%, -50%)',
                filter: 'blur(60px)',
                pointerEvents: 'none',
              }}
            />

            {/* Floating particles */}
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                animate={{
                  y: [-20, -40, -20],
                  x: [0, (i % 2 === 0 ? 10 : -10), 0],
                  opacity: [0.3, 0.6, 0.3],
                }}
                transition={{
                  duration: 3 + i * 0.5,
                  repeat: Infinity,
                  delay: i * 0.4,
                }}
                style={{
                  position: 'absolute',
                  top: `${20 + i * 15}%`,
                  left: `${10 + i * 20}%`,
                  width: 4,
                  height: 4,
                  borderRadius: '50%',
                  background: exec.color,
                  pointerEvents: 'none',
                }}
              />
            ))}

            <div style={{ position: 'relative', zIndex: 10 }}>
              {/* Status Badge */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                style={{ 
                  display: 'flex', 
                  justifyContent: 'flex-end', 
                  marginBottom: '16px' 
                }}
              >
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px',
                  padding: '6px 12px',
                  borderRadius: '20px',
                  background: 'rgba(0, 212, 170, 0.15)',
                  border: '1px solid rgba(0, 212, 170, 0.3)',
                }}>
                  <span style={{ 
                    fontSize: '0.7rem', 
                    color: '#00D4AA', 
                    fontWeight: 700,
                    letterSpacing: '0.05em',
                  }}>
                    LIVE
                  </span>
                  <motion.div
                    animate={{ 
                      scale: [1, 1.5, 1],
                      boxShadow: [
                        '0 0 0 0 rgba(0, 212, 170, 0.4)',
                        '0 0 0 8px rgba(0, 212, 170, 0)',
                        '0 0 0 0 rgba(0, 212, 170, 0)',
                      ]
                    }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    style={{ 
                      width: 8, 
                      height: 8, 
                      borderRadius: '50%', 
                      background: '#00D4AA',
                    }}
                  />
                </div>
              </motion.div>

              {/* Icon with enhanced ring */}
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ 
                  delay: 0.2, 
                  type: 'spring',
                  stiffness: 200,
                  damping: 15
                }}
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '16px',
                  background: `linear-gradient(135deg, ${exec.color}40, ${exec.color}15)`,
                  border: `2px solid ${exec.color}60`,
                  display: 'grid',
                  placeItems: 'center',
                  margin: '0 auto 16px',
                  position: 'relative',
                  boxShadow: `
                    0 0 40px ${exec.color}30,
                    inset 0 1px 0 rgba(255,255,255,0.1)
                  `,
                }}
              >
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Icon size={30} color={exec.color} />
                </motion.div>
                
                {/* Double rotating rings */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                  style={{
                    position: 'absolute',
                    inset: -10,
                    borderRadius: '26px',
                    border: `2px dashed ${exec.color}40`,
                  }}
                />
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                  style={{
                    position: 'absolute',
                    inset: -16,
                    borderRadius: '30px',
                    border: `1px dotted ${exec.color}25`,
                  }}
                />
              </motion.div>

              {/* Executive Name - Pop effect */}
              <motion.h3
                initial={{ opacity: 0, y: 20, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ 
                  delay: 0.3, 
                  type: 'spring',
                  stiffness: 300,
                  damping: 20
                }}
                style={{ 
                  fontSize: '2rem', 
                  fontWeight: 800, 
                  color: colors.text.primary, 
                  textAlign: 'center', 
                  marginBottom: '4px',
                  letterSpacing: '-0.03em',
                  textShadow: `0 0 40px ${exec.color}40`,
                }}
              >
                {exec.name}
              </motion.h3>

              {/* Full Name with typing animation */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                style={{ 
                  fontSize: '0.9rem', 
                  color: exec.color, 
                  textAlign: 'center', 
                  fontWeight: 600, 
                  marginBottom: '8px',
                  height: '1.2em',
                }}
              >
                {fullNameText}
                {showFullNameCursor && (
                  <motion.span
                    animate={{ opacity: [1, 0] }}
                    transition={{ duration: 0.5, repeat: Infinity }}
                    style={{ color: exec.color }}
                  >
                    |
                  </motion.span>
                )}
              </motion.div>

              {/* Description with typing animation */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: descComplete ? 1 : 0.8 }}
                transition={{ delay: 0.5 }}
                style={{ 
                  fontSize: '0.85rem', 
                  color: colors.text.secondary, 
                  textAlign: 'center', 
                  marginBottom: '28px',
                  height: '1.2em',
                }}
              >
                {descText}
                {showDescCursor && !descComplete && (
                  <motion.span
                    animate={{ opacity: [1, 0] }}
                    transition={{ duration: 0.5, repeat: Infinity }}
                    style={{ color: colors.text.secondary }}
                  >
                    |
                  </motion.span>
                )}
              </motion.div>

              {/* Activities Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                style={{
                  padding: '14px',
                  borderRadius: '12px',
                  background: 'rgba(0,0,0,0.2)',
                  border: `1px solid ${colors.border}`,
                  marginBottom: '14px',
                }}
              >
                <p style={{ 
                  fontSize: '0.65rem', 
                  color: colors.text.tertiary, 
                  marginBottom: '8px', 
                  textTransform: 'uppercase', 
                  letterSpacing: '0.15em',
                  fontWeight: 600,
                }}>
                  Current Operations
                </p>
                {exec.activities.map((activity, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ 
                      delay: 0.9 + i * 0.15,
                      type: 'spring',
                      stiffness: 200
                    }}
                    style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '10px', 
                      marginBottom: '6px' 
                    }}
                  >
                    <motion.div
                      animate={{ 
                        scale: [1, 1.3, 1],
                        boxShadow: [
                          `0 0 0 0 ${exec.color}`,
                          `0 0 10px 2px ${exec.color}50`,
                          `0 0 0 0 ${exec.color}`,
                        ]
                      }}
                      transition={{ 
                        duration: 1.5, 
                        repeat: Infinity, 
                        delay: i * 0.3 
                      }}
                      style={{ 
                        width: 8, 
                        height: 8, 
                        borderRadius: '50%', 
                        background: exec.color,
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ 
                      fontSize: '0.9rem', 
                      color: colors.text.secondary,
                      fontWeight: 500,
                    }}>
                      {activity}
                    </span>
                  </motion.div>
                ))}
              </motion.div>

              {/* Stats with pop animation */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.2 }}
                style={{ 
                  display: 'flex', 
                  justifyContent: 'space-around', 
                  paddingTop: '16px', 
                  borderTop: `1px solid ${colors.border}`,
                }}
              >
                {[
                  { value: exec.stats.tasks, label: 'Tasks', color: exec.color, icon: Zap },
                  { value: `${exec.stats.efficiency}%`, label: 'Efficiency', color: '#00D4AA', icon: TrendingUp },
                  { value: exec.stats.impact, label: 'Impact', color: '#FFD93D', icon: Target },
                ].map((stat, i) => {
                  const StatIcon = stat.icon;
                  return (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, scale: 0, y: 20 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{ 
                        delay: 1.3 + i * 0.1, 
                        type: 'spring',
                        stiffness: 400,
                        damping: 15
                      }}
                      whileHover={{ 
                        scale: 1.1,
                        transition: { duration: 0.2 }
                      }}
                      style={{ 
                        textAlign: 'center',
                        cursor: 'default',
                      }}
                    >
                      <motion.div
                        animate={{ 
                          boxShadow: [
                            `0 0 0 0 ${stat.color}00`,
                            `0 0 20px 4px ${stat.color}30`,
                            `0 0 0 0 ${stat.color}00`,
                          ]
                        }}
                        transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: '10px',
                          background: `${stat.color}15`,
                          border: `1px solid ${stat.color}40`,
                          display: 'grid',
                          placeItems: 'center',
                          margin: '0 auto 8px',
                        }}
                      >
                        <StatIcon size={16} color={stat.color} />
                      </motion.div>
                      <div style={{ 
                        fontSize: '1.25rem', 
                        fontWeight: 800, 
                        color: stat.color,
                        letterSpacing: '-0.02em',
                      }}>
                        {stat.value}
                      </div>
                      <div style={{ 
                        fontSize: '0.7rem', 
                        color: colors.text.tertiary,
                        fontWeight: 600,
                        letterSpacing: '0.05em',
                      }}>
                        {stat.label}
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Decorative corner accents */}
        <motion.div
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 3, repeat: Infinity }}
          style={{
            position: 'absolute',
            top: -2,
            left: -2,
            width: 20,
            height: 20,
            borderTop: `2px solid ${exec.color}`,
            borderLeft: `2px solid ${exec.color}`,
            borderRadius: '4px 0 0 0',
            pointerEvents: 'none',
          }}
        />
        <motion.div
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 3, repeat: Infinity, delay: 1.5 }}
          style={{
            position: 'absolute',
            bottom: -2,
            right: -2,
            width: 20,
            height: 20,
            borderBottom: `2px solid ${exec.color}`,
            borderRight: `2px solid ${exec.color}`,
            borderRadius: '0 0 4px 0',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Navigation Dots */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5 }}
        style={{ display: 'flex', alignItems: 'center', gap: '12px' }}
      >
        {executives.map((execItem, i) => (
          <motion.button
            key={execItem.id}
            onClick={() => setActiveExecutive(i)}
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.9 }}
            animate={{
              width: activeExecutive === i ? 40 : 12,
              background: activeExecutive === i ? execItem.color : `${colors.text.tertiary}40`,
            }}
            transition={{ duration: 0.3 }}
            style={{
              height: 12,
              borderRadius: 6,
              border: 'none',
              cursor: 'pointer',
              boxShadow: activeExecutive === i ? `0 0 20px ${execItem.color}50` : 'none',
            }}
          />
        ))}
      </motion.div>

      {/* Progress Bar */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6 }}
        style={{ 
          width: 240, 
          height: 4, 
          borderRadius: 2, 
          background: `${colors.text.tertiary}20`,
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        <motion.div
          key={key}
          initial={{ width: 0 }}
          animate={{ width: '100%' }}
          transition={{ duration: 5, ease: 'linear' }}
          style={{ 
            height: '100%', 
            background: `linear-gradient(90deg, ${exec.color}, ${exec.color}80)`,
            boxShadow: `0 0 20px ${exec.color}50`,
          }}
        />
      </motion.div>
    </motion.div>
  );
};

// Hero Section
const HeroSection = ({ onWatchDemo }) => {
  const navigate = useNavigate();
  const [activeExecutive, setActiveExecutive] = useState(0);
  const [businessInput, setBusinessInput] = useState('');

  const executives = [
    {
      id: 'ceo',
      name: 'CEO',
      fullName: 'Chief Executive Officer',
      icon: Crown,
      color: colors.accent,
      activities: [
        'Analyzing market expansion...',
        'Strategic roadmap updated',
        'Board presentation ready',
      ],
      stats: { tasks: 47, efficiency: 94, impact: 98 },
    },
    {
      id: 'cfo',
      name: 'CFO',
      fullName: 'Chief Financial Officer',
      icon: DollarSign,
      color: '#00D4AA',
      activities: [
        'Burn rate optimization complete',
        '$14K cost savings identified',
        'Q3 forecast updated',
      ],
      stats: { tasks: 32, efficiency: 98, impact: 95 },
    },
    {
      id: 'cto',
      name: 'CTO',
      fullName: 'Chief Technology Officer',
      icon: Cpu,
      color: '#00A3E0',
      activities: [
        'Architecture review complete',
        'Deployment pipeline optimized',
        'AI infrastructure scaled',
      ],
      stats: { tasks: 56, efficiency: 91, impact: 92 },
    },
    {
      id: 'cmo',
      name: 'CMO',
      fullName: 'Chief Marketing Officer',
      icon: Megaphone,
      color: '#FF6B6B',
      activities: [
        'Milan market campaign generated',
        'SEO strategy refreshed',
        'Content calendar published',
      ],
      stats: { tasks: 41, efficiency: 89, impact: 94 },
    },
    {
      id: 'cso',
      name: 'CSO',
      fullName: 'Chief Sales Officer',
      icon: Target,
      color: '#FFD93D',
      activities: [
        'Sales pipeline analyzed',
        'Pricing strategy optimized',
        'Lead scoring model updated',
      ],
      stats: { tasks: 38, efficiency: 93, impact: 96 },
    },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveExecutive((prev) => (prev + 1) % executives.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        position: 'relative',
        padding: '140px 48px',
        background: colors.bg.primary,
        overflow: 'hidden',
      }}
    >
      <GridBackground />
      <VolumetricLight />

      <div
        style={{
          maxWidth: '1400px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: '1fr 1.2fr',
          gap: '80px',
          alignItems: 'center',
          position: 'relative',
          zIndex: 10,
        }}
      >
        {/* Left: Content */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Text variant="label" style={{ color: colors.accent, marginBottom: '24px' }}>
              Autonomous Executive Intelligence
            </Text>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            style={{
              fontSize: 'clamp(3.5rem, 8vw, 7rem)',
              fontWeight: 700,
              lineHeight: 0.92,
              letterSpacing: '-0.06em',
              color: colors.text.primary,
              margin: 0,
            }}
          >
            Your AI Executive
            <br />
            <span style={{ color: colors.accent }}>Team.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            style={{
              fontSize: 'clamp(1.25rem, 2vw, 1.5rem)',
              lineHeight: 1.5,
              color: colors.text.secondary,
              maxWidth: '500px',
              margin: 0,
            }}
          >
            Cortex deploys AI executives that strategize, analyze, collaborate,
            and execute continuously.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            style={{ display: 'flex', gap: '16px', marginTop: '16px' }}
          >
            <button
              onClick={() => navigate('/demo')}
              style={{
                padding: '16px 32px',
                borderRadius: '12px',
                border: 'none',
                background: colors.accent,
                color: colors.bg.primary,
                fontSize: '1rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                transition: 'all 0.2s',
              }}
            >
              <Sparkles size={20} />
              Start Free Demo
            </button>
            <button
              onClick={onWatchDemo}
              style={{
                padding: '16px 32px',
                borderRadius: '12px',
                border: `1px solid rgba(77,162,255,0.4)`,
                background: 'rgba(77,162,255,0.08)',
                color: colors.accent,
                fontSize: '1rem',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                transition: 'all 0.2s',
              }}
            >
              <Play size={20} />
              Watch Live Demo
            </button>
          </motion.div>

          {/* Quick input */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            style={{
              marginTop: '24px',
              padding: '4px',
              borderRadius: '14px',
              background: colors.bg.surface,
              border: `1px solid ${colors.border}`,
              display: 'flex',
              maxWidth: '480px',
            }}
          >
            <input
              type="text"
              value={businessInput}
              onChange={(e) => setBusinessInput(e.target.value)}
              onKeyDown={(e) =>
                e.key === 'Enter' &&
                businessInput.trim() &&
                navigate('/demo')
              }
              placeholder="Describe your business..."
              style={{
                flex: 1,
                padding: '14px 20px',
                borderRadius: '10px',
                border: 'none',
                background: 'transparent',
                color: colors.text.primary,
                fontSize: '0.95rem',
                outline: 'none',
              }}
            />
            <button
              onClick={() =>
                businessInput.trim() &&
                navigate('/demo')
              }
              disabled={!businessInput.trim()}
              style={{
                padding: '12px 20px',
                borderRadius: '10px',
                border: 'none',
                background: businessInput.trim() ? colors.accent : colors.bg.surfaceElevated,
                color: businessInput.trim() ? colors.bg.primary : colors.text.tertiary,
                fontSize: '0.9rem',
                fontWeight: 600,
                cursor: businessInput.trim() ? 'pointer' : 'not-allowed',
                opacity: businessInput.trim() ? 1 : 0.5,
                transition: 'all 0.2s',
              }}
            >
              <ChevronRight size={20} />
            </button>
          </motion.div>
        </div>

        {/* Right: ULTIMATE Cinematic Executive Card */}
        <EnhancedExecutiveCard
          executives={executives}
          activeExecutive={activeExecutive}
          setActiveExecutive={setActiveExecutive}
        />
      </div>
    </section>
  );
};

// Executives Section
const ExecutivesSection = () => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const executives = [
    {
      name: 'CEO',
      fullName: 'Chief Executive Officer',
      icon: Crown,
      color: '#4DA2FF',
      description: 'Strategic vision, market analysis, and board-level decision making.',
      metrics: ['Market expansion', 'Competitive analysis', 'Strategic roadmap'],
      stat: { value: '94%', label: 'Decision accuracy' },
    },
    {
      name: 'CFO',
      fullName: 'Chief Financial Officer',
      icon: DollarSign,
      color: '#00D4AA',
      description: 'Financial optimization, forecasting, and capital allocation.',
      metrics: ['Burn rate optimization', 'Cash flow analysis', 'ROI projections'],
      stat: { value: '$14K', label: 'Avg. monthly savings' },
    },
    {
      name: 'CTO',
      fullName: 'Chief Technology Officer',
      icon: Cpu,
      color: '#00A3E0',
      description: 'Technical architecture, scaling, and infrastructure decisions.',
      metrics: ['System architecture', 'Tech stack decisions', 'Scaling strategy'],
      stat: { value: '91%', label: 'Uptime optimized' },
    },
    {
      name: 'CMO',
      fullName: 'Chief Marketing Officer',
      icon: Megaphone,
      color: '#FF6B6B',
      description: 'Growth marketing, brand strategy, and customer acquisition.',
      metrics: ['Campaign generation', 'SEO optimization', 'Content strategy'],
      stat: { value: '3.8x', label: 'Avg. ROAS boost' },
    },
    {
      name: 'CSO',
      fullName: 'Chief Sales Officer',
      icon: Target,
      color: '#FFD93D',
      description: 'Revenue generation, pipeline management, and pricing strategy.',
      metrics: ['Pipeline analysis', 'Pricing optimization', 'Lead scoring'],
      stat: { value: '96%', label: 'Pipeline accuracy' },
    },
  ];

  const topRow = executives.slice(0, 3);
  const bottomRow = executives.slice(3);

  const ExecCard = ({ exec, index }) => {
    const Icon = exec.icon;
    const isHovered = hoveredIndex === index;

    return (
      <motion.div
        key={exec.name}
        initial={{ opacity: 0, y: 48 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
        viewport={{ once: true }}
        onMouseEnter={() => setHoveredIndex(index)}
        onMouseLeave={() => setHoveredIndex(null)}
        style={{
          position: 'relative',
          padding: '32px',
          borderRadius: '20px',
          background: isHovered
            ? `linear-gradient(145deg, ${colors.bg.surfaceElevated}, ${colors.bg.surface})`
            : colors.bg.surface,
          border: `1px solid ${isHovered ? exec.color + '50' : colors.border}`,
          cursor: 'default',
          transition: 'all 0.35s cubic-bezier(0.22,1,0.36,1)',
          overflow: 'hidden',
          boxShadow: isHovered
            ? `0 0 0 1px ${exec.color}20, 0 24px 60px -12px ${exec.color}20, inset 0 1px 0 rgba(255,255,255,0.06)`
            : '0 1px 3px rgba(0,0,0,0.2)',
        }}
      >
        {/* Top-left index badge */}
        <div style={{
          position: 'absolute',
          top: 20,
          right: 20,
          fontSize: '0.65rem',
          fontWeight: 700,
          color: exec.color + '80',
          letterSpacing: '0.1em',
        }}>
          {String(index + 1).padStart(2, '0')}
        </div>

        {/* Glow blob on hover */}
        <div style={{
          position: 'absolute',
          top: '-30%',
          left: '-20%',
          width: '70%',
          height: '70%',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${exec.color}18 0%, transparent 70%)`,
          filter: 'blur(40px)',
          opacity: isHovered ? 1 : 0,
          transition: 'opacity 0.4s ease',
          pointerEvents: 'none',
        }} />

        {/* Icon + stat row */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div style={{
            width: 52,
            height: 52,
            borderRadius: '14px',
            background: `${exec.color}15`,
            border: `1px solid ${exec.color}30`,
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
            transition: 'all 0.3s ease',
            boxShadow: isHovered ? `0 0 20px ${exec.color}30` : 'none',
          }}>
            <Icon size={24} color={exec.color} />
          </div>

          {/* Live stat chip */}
          <div style={{
            padding: '6px 12px',
            borderRadius: '20px',
            background: `${exec.color}12`,
            border: `1px solid ${exec.color}25`,
            textAlign: 'right',
          }}>
            <div style={{ fontSize: '1rem', fontWeight: 800, color: exec.color, letterSpacing: '-0.02em', lineHeight: 1 }}>
              {exec.stat.value}
            </div>
            <div style={{ fontSize: '0.6rem', color: colors.text.tertiary, fontWeight: 600, marginTop: 2, whiteSpace: 'nowrap' }}>
              {exec.stat.label}
            </div>
          </div>
        </div>

        {/* Name & role */}
        <div style={{ marginBottom: '12px' }}>
          <h3 style={{
            fontSize: '1.6rem',
            fontWeight: 800,
            color: colors.text.primary,
            letterSpacing: '-0.04em',
            margin: '0 0 4px',
            lineHeight: 1,
          }}>
            {exec.name}
          </h3>
          <div style={{
            fontSize: '0.75rem',
            fontWeight: 600,
            color: exec.color,
            letterSpacing: '0.04em',
          }}>
            {exec.fullName}
          </div>
        </div>

        {/* Description */}
        <p style={{
          fontSize: '0.88rem',
          color: colors.text.secondary,
          lineHeight: 1.65,
          margin: '0 0 20px',
        }}>
          {exec.description}
        </p>

        {/* Divider */}
        <div style={{
          height: 1,
          background: `linear-gradient(90deg, ${exec.color}30, transparent)`,
          marginBottom: '16px',
        }} />

        {/* Metric pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {exec.metrics.map((metric) => (
            <span
              key={metric}
              style={{
                padding: '4px 10px',
                borderRadius: '20px',
                fontSize: '0.72rem',
                fontWeight: 600,
                color: exec.color,
                background: `${exec.color}12`,
                border: `1px solid ${exec.color}25`,
                letterSpacing: '0.01em',
              }}
            >
              {metric}
            </span>
          ))}
        </div>
      </motion.div>
    );
  };

  return (
    <section
      id="executives"
      style={{
        padding: '140px 48px',
        background: colors.bg.secondary,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Ambient grid glow */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: '50%',
        width: '80vw',
        height: '40%',
        transform: 'translateX(-50%)',
        background: `radial-gradient(ellipse at center, ${colors.accentGlow} 0%, transparent 65%)`,
        pointerEvents: 'none',
        filter: 'blur(80px)',
        opacity: 0.4,
      }} />

      <div style={{ maxWidth: '1280px', margin: '0 auto', position: 'relative', zIndex: 1 }}>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: '72px' }}
        >
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 16px',
            borderRadius: '20px',
            border: `1px solid ${colors.border}`,
            background: colors.bg.surface,
            marginBottom: '24px',
          }}>
            <motion.div
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{ width: 6, height: 6, borderRadius: '50%', background: colors.accent }}
            />
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: colors.text.tertiary, letterSpacing: '0.15em', textTransform: 'uppercase' }}>
              The Executive System
            </span>
          </div>

          <h2 style={{
            fontSize: 'clamp(2.2rem, 4.5vw, 3.2rem)',
            fontWeight: 800,
            letterSpacing: '-0.05em',
            color: colors.text.primary,
            margin: 0,
            lineHeight: 1.05,
          }}>
            Five Autonomous
            <br />
            <span style={{
              background: `linear-gradient(135deg, ${colors.accent}, #8B5CF6)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              Intelligence Layers
            </span>
          </h2>
        </motion.div>

        {/* 3-column top row */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '20px',
          marginBottom: '20px',
        }}>
          {topRow.map((exec, i) => (
            <ExecCard key={exec.name} exec={exec} index={i} />
          ))}
        </div>

        {/* 2-column bottom row — centered */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '20px',
          maxWidth: 'calc(66.66% + 10px)',
          margin: '0 auto',
        }}>
          {bottomRow.map((exec, i) => (
            <ExecCard key={exec.name} exec={exec} index={i + 3} />
          ))}
        </div>
      </div>
    </section>
  );
};

// How It Works Section
const HowItWorksSection = () => {
  const steps = [
    {
      number: '01',
      title: 'Describe Your Business',
      description:
        'Simply tell Cortex about your company, goals, and challenges. Use voice or text—our AI understands context, not just keywords.',
      icon: Mic,
    },
    {
      number: '02',
      title: 'AI Executives Initialize',
      description:
        'Your personalized C-Suite team materializes instantly. Each executive is trained on your specific business context and market dynamics.',
      icon: Brain,
    },
    {
      number: '03',
      title: 'Autonomous Collaboration',
      description:
        'Watch as your executives work together in real-time, sharing insights, debating strategies, and making coordinated decisions.',
      icon: Workflow,
    },
    {
      number: '04',
      title: 'Continuous Execution',
      description:
        'Tasks execute automatically, strategies deploy, and your business operates with 24/7 executive intelligence monitoring everything.',
      icon: Activity,
    },
  ];

  return (
    <section
      id="how-it-works"
      style={{
        padding: '140px 48px',
        background: colors.bg.primary,
      }}
    >
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '80px' }}>
          <Text variant="label" style={{ marginBottom: '16px' }}>
            How It Works
          </Text>
          <h2
            style={{
              fontSize: 'clamp(2.5rem, 5vw, 3.5rem)',
              fontWeight: 700,
              letterSpacing: '-0.04em',
              color: colors.text.primary,
              margin: 0,
            }}
          >
            From Idea to Autonomous Execution
          </h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: index * 0.15 }}
                viewport={{ once: true }}
                style={{
                  display: 'flex',
                  gap: '32px',
                  padding: '40px',
                  borderRadius: '18px',
                  background: colors.bg.surface,
                  border: `1px solid ${colors.border}`,
                }}
              >
                <div
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '16px',
                    background: colors.bg.surfaceElevated,
                    border: `1px solid ${colors.border}`,
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={28} color={colors.accent} />
                </div>

                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      color: colors.accent,
                      marginBottom: '8px',
                      letterSpacing: '0.1em',
                    }}
                  >
                    Step {step.number}
                  </div>
                  <h3
                    style={{
                      fontSize: '1.5rem',
                      fontWeight: 700,
                      color: colors.text.primary,
                      marginBottom: '12px',
                      letterSpacing: '-0.02em',
                    }}
                  >
                    {step.title}
                  </h3>
                  <p
                    style={{
                      fontSize: '1rem',
                      color: colors.text.secondary,
                      lineHeight: 1.6,
                    }}
                  >
                    {step.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

// Metrics Section
const MetricsSection = () => {
  const metrics = [
    { value: '27,000+', label: 'AI Models Available' },
    { value: '<2s', label: 'Average Response Time' },
    { value: '24/7', label: 'Autonomous Execution' },
    { value: '5', label: 'AI Executives Deployed' },
  ];

  return (
    <section
      style={{
        padding: '100px 48px',
        background: colors.bg.surface,
        borderTop: `1px solid ${colors.border}`,
        borderBottom: `1px solid ${colors.border}`,
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '48px',
        }}
      >
        {metrics.map((metric, index) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            viewport={{ once: true }}
            style={{ textAlign: 'center' }}
          >
            <div
              style={{
                fontSize: '3rem',
                fontWeight: 700,
                color: colors.text.primary,
                letterSpacing: '-0.04em',
                marginBottom: '8px',
              }}
            >
              {metric.value}
            </div>
            <div
              style={{
                fontSize: '0.9rem',
                color: colors.text.tertiary,
                fontWeight: 500,
              }}
            >
              {metric.label}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

// Final CTA Section
const CTASection = () => {
  const navigate = useNavigate();

  return (
    <section
      style={{
        padding: '200px 48px',
        background: colors.bg.primary,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: '80vw',
          height: '80vw',
          transform: 'translate(-50%, -50%)',
          background: `radial-gradient(ellipse at center, ${colors.accentGlow} 0%, transparent 50%)`,
          pointerEvents: 'none',
          filter: 'blur(80px)',
        }}
      />

      <div
        style={{
          maxWidth: '800px',
          margin: '0 auto',
          textAlign: 'center',
          position: 'relative',
          zIndex: 10,
        }}
      >
        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          style={{
            fontSize: 'clamp(3rem, 6vw, 5rem)',
            fontWeight: 700,
            letterSpacing: '-0.04em',
            color: colors.text.primary,
            marginBottom: '24px',
          }}
        >
          Deploy Your AI Executive Team
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          viewport={{ once: true }}
          style={{
            fontSize: '1.25rem',
            color: colors.text.secondary,
            marginBottom: '48px',
            maxWidth: '500px',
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
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate('/demo')}
          style={{
            padding: '20px 48px',
            borderRadius: '14px',
            border: 'none',
            background: colors.accent,
            color: colors.bg.primary,
            fontSize: '1.1rem',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <Sparkles size={24} />
          Start Free Demo
        </motion.button>
      </div>
    </section>
  );
};

// Footer
const Footer = () => {
  return (
    <footer
      style={{
        padding: '60px 48px',
        background: colors.bg.secondary,
        borderTop: `1px solid ${colors.border}`,
      }}
    >
      <div
        style={{
          maxWidth: '1400px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: colors.bg.surfaceElevated,
              border: `1px solid ${colors.border}`,
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Command size={18} color={colors.accent} />
          </div>
          <span
            style={{
              fontSize: '1.1rem',
              fontWeight: 700,
              color: colors.text.primary,
              letterSpacing: '-0.02em',
            }}
          >
            Cortex
          </span>
        </div>

        <p
          style={{
            fontSize: '0.85rem',
            color: colors.text.tertiary,
          }}
        >
          Built for Milan AI Week 2026 Hackathon
        </p>

        <div style={{ display: 'flex', gap: '24px' }}>
          {['Privacy', 'Terms', 'Contact'].map((link) => (
            <a
              key={link}
              href="#"
              style={{
                fontSize: '0.85rem',
                color: colors.text.tertiary,
                textDecoration: 'none',
                transition: 'color 0.2s',
              }}
            >
              {link}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
};

// YouTube Demo Modal
const VideoModal = ({ onClose }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    onClick={onClose}
    style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(0,0,0,0.88)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '24px',
    }}
  >
    <motion.div
      initial={{ scale: 0.88, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.88, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      onClick={e => e.stopPropagation()}
      style={{
        width: '100%', maxWidth: 900,
        borderRadius: 16,
        overflow: 'hidden',
        border: `1px solid ${colors.border}`,
        boxShadow: '0 32px 80px rgba(0,0,0,0.6)',
        background: colors.bg.secondary,
        position: 'relative',
      }}
    >
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 20px',
        borderBottom: `1px solid ${colors.border}`,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 8, height: 8, borderRadius: '50%', background: '#ef4444',
            boxShadow: '0 0 8px #ef444488',
            animation: 'pulse 1.5s ease-in-out infinite',
          }} />
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: colors.text.secondary, letterSpacing: '0.08em' }}>
            CORTEX — LIVE DEMO
          </span>
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'rgba(255,255,255,0.06)', border: `1px solid ${colors.border}`,
            borderRadius: 8, padding: '6px 14px', color: colors.text.tertiary,
            fontSize: '0.82rem', cursor: 'pointer', fontWeight: 600,
          }}
        >
          ✕ Close
        </button>
      </div>
      {/* Video */}
      <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0 }}>
        <iframe
          src="https://www.youtube.com/embed/9uc3L5uWHVc?autoplay=1&rel=0&modestbranding=1"
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          style={{
            position: 'absolute', top: 0, left: 0,
            width: '100%', height: '100%', border: 'none',
          }}
        />
      </div>
    </motion.div>
  </motion.div>
);

// Main Component
export default function LandingV3() {
  const [videoOpen, setVideoOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVideoOpen(true), 800);
    return () => clearTimeout(t);
  }, []);
  return (
    <div
      style={{
        minHeight: '100vh',
        background: colors.bg.primary,
        color: colors.text.primary,
        fontFamily:
          'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
    >
      <NoiseTexture />
      <Navigation />
      
      <main>
        <HeroSection onWatchDemo={() => setVideoOpen(true)} />
        <TrustStrip />
        <ExecutivesSection />
        <HowItWorksSection />
        <MetricsSection />
        <CTASection />
      </main>
      
      <Footer />

      <AnimatePresence>
        {videoOpen && <VideoModal onClose={() => setVideoOpen(false)} />}
      </AnimatePresence>
    </div>
  );
}
