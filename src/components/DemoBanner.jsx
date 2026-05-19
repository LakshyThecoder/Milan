import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, X, LogIn } from 'lucide-react';

export default function DemoBanner() {
  const navigate = useNavigate();
  const [dismissed, setDismissed] = useState(false);

  if (typeof window === 'undefined') return null;
  if (localStorage.getItem('demo-mode') !== 'true') return null;
  if (dismissed) return null;

  function exitDemo() {
    localStorage.removeItem('demo-mode');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('cmo-strategy');
    navigate('/');
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: -48, opacity: 0 }}
        animate={{ y: 0,   opacity: 1 }}
        exit={{    y: -48, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 9999,
          height: 44,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          background: 'linear-gradient(90deg, #1e1040 0%, #2d1b6e 50%, #1e1040 100%)',
          borderBottom: '1px solid rgba(139,92,246,0.4)',
          padding: '0 16px',
        }}
      >
        {/* Pulsing dot */}
        <motion.span
          animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
          transition={{ duration: 1.4, repeat: Infinity }}
          style={{ width: 7, height: 7, borderRadius: '50%', background: '#a78bfa', flexShrink: 0 }}
        />

        <Zap size={13} color="#a78bfa" />

        <span style={{
          fontSize: '0.78rem', fontWeight: 700, color: '#c4b5fd',
          letterSpacing: '0.08em', textTransform: 'uppercase',
        }}>
          Cortex — AI C-Suite Platform
        </span>

        {/* Sign up CTA */}
        <button
          onClick={() => navigate('/register')}
          style={{
            display: 'flex', alignItems: 'center', gap: 5,
            padding: '3px 10px', borderRadius: 20,
            background: 'rgba(139,92,246,0.25)',
            border: '1px solid rgba(139,92,246,0.5)',
            color: '#c4b5fd', fontSize: '0.72rem', fontWeight: 700,
            cursor: 'pointer', letterSpacing: '0.04em',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(139,92,246,0.45)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(139,92,246,0.25)'}
        >
          <LogIn size={11} /> Sign Up Free
        </button>

        {/* Dismiss */}
        <button
          onClick={() => setDismissed(true)}
          title="Dismiss banner"
          style={{
            position: 'absolute', right: 14,
            background: 'none', border: 'none',
            color: 'rgba(196,181,253,0.45)', cursor: 'pointer',
            display: 'flex', alignItems: 'center', padding: 4,
            borderRadius: 4, transition: 'color 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.color = '#c4b5fd'}
          onMouseLeave={e => e.currentTarget.style.color = 'rgba(196,181,253,0.45)'}
        >
          <X size={14} />
        </button>
      </motion.div>
    </AnimatePresence>
  );
}
