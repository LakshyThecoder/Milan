/**
 * /demo  — One-click demo entry point for video recording.
 * Injects a demo user + JWT-like token into localStorage so AuthGuard
 * never redirects, then sends the user straight to onboarding.
 */
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, BrainCircuit, Mic, Globe, BarChart3, Target } from 'lucide-react';

const DEMO_TOKEN = 'demo-token-milan-2026';
const DEMO_USER  = {
  id:    'demo-user',
  email: 'demo@cmosuite.ai',
  name:  'Alex Rivera',
  plan:  'pro',
  demo:  true,
};

const DEMO_STRATEGY = {
  businessName: 'NovaSpark AI',
  industry:     'B2B SaaS',
  websiteUrl:   'https://novaspark.ai',
  strategy: {
    brandVoice:  { tone: 'bold, innovative, direct' },
    competitors: ['hubspot.com', 'salesforce.com', 'pipedrive.com'],
    targetAudience: 'B2B — Mid-Market',
    goals: ['Generate more leads', 'Increase brand awareness', 'Improve social media presence'],
  },
};

export default function Demo() {
  const navigate = useNavigate();

  useEffect(() => {
    /* Seed demo credentials so AuthGuard passes everywhere */
    localStorage.setItem('token',        DEMO_TOKEN);
    localStorage.setItem('user',         JSON.stringify(DEMO_USER));
    localStorage.setItem('cmo-strategy', JSON.stringify(DEMO_STRATEGY));
    localStorage.setItem('demo-mode',    'true');

    /* Small delay for the splash to render, then go to onboarding */
    const t = setTimeout(() => navigate('/onboarding'), 2200);
    return () => clearTimeout(t);
  }, [navigate]);

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-color)', gap: 32, padding: 40,
    }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1, transition: { duration: 0.5 } }}
        style={{ textAlign: 'center' }}
      >
        {/* Logo pulse */}
        <motion.div
          animate={{ scale: [1, 1.08, 1], transition: { repeat: Infinity, duration: 1.8 } }}
          style={{
            width: 88, height: 88, borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(59,130,246,0.25), rgba(139,92,246,0.25))',
            border: '2px solid rgba(139,92,246,0.4)',
            display: 'grid', placeItems: 'center', margin: '0 auto 28px',
          }}
        >
          <BrainCircuit size={40} color="#8b5cf6" />
        </motion.div>

        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.3)',
          borderRadius: 24, padding: '5px 14px', marginBottom: 20,
        }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#8b5cf6', display: 'inline-block', animation: 'pulse 1.5s ease-in-out infinite' }} />
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#c4b5fd', letterSpacing: '0.1em' }}>DEMO MODE ACTIVE</span>
        </div>

        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 5vw, 3rem)', letterSpacing: '-0.04em', color: 'var(--text-primary)', marginBottom: 12 }}>
          Launching ApexOS AI C-Suite
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', maxWidth: 440, margin: '0 auto 32px' }}>
          Your AI C-Suite — CEO · CFO · CSO · CMO · CTO — is spinning up.<br />
          Voice-powered onboarding starting in a moment…
        </p>

        {/* Feature pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginBottom: 36 }}>
          {[
            { icon: Mic,      label: 'Voice Onboarding',     color: '#3b82f6' },
            { icon: Globe,    label: 'Website Intelligence',  color: '#10b981' },
            { icon: BrainCircuit, label: 'AI C-Suite Agents', color: '#8b5cf6' },
            { icon: BarChart3,label: 'Live Analytics',        color: '#f59e0b' },
            { icon: Target,   label: 'Campaign Builder',      color: '#ef4444' },
            { icon: Zap,      label: 'Workflow Engine',       color: '#06b6d4' },
          ].map(({ icon: Icon, label, color }) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              style={{
                display: 'flex', alignItems: 'center', gap: 7,
                background: `${color}15`, border: `1px solid ${color}35`,
                borderRadius: 20, padding: '7px 14px',
              }}
            >
              <Icon size={13} color={color} />
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color }}>{label}</span>
            </motion.div>
          ))}
        </div>

        {/* Loading dots */}
        <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
          {[0, 1, 2].map(i => (
            <motion.div
              key={i}
              animate={{ scale: [1, 1.4, 1], opacity: [0.4, 1, 0.4] }}
              transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.2 }}
              style={{ width: 9, height: 9, borderRadius: '50%', background: '#8b5cf6' }}
            />
          ))}
        </div>
      </motion.div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.3); }
        }
      `}</style>
    </div>
  );
}
