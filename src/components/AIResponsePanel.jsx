/**
 * AIResponsePanel — Shared beautiful AI response display
 * Used by all 5 agent dashboards.
 */
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Copy, X, CheckCheck, Zap } from 'lucide-react';
import MarkdownResponse from './MarkdownResponse';

const PROVIDER_LABELS = {
  gemini:      { label: 'Gemini 2.5 Pro', color: '#4285f4', bg: 'rgba(66,133,244,0.12)' },
  'gemini-flash': { label: 'Gemini Flash', color: '#4285f4', bg: 'rgba(66,133,244,0.12)' },
  vultr:       { label: 'Vultr llama-3.3', color: '#007bff', bg: 'rgba(0,123,255,0.12)' },
  featherless: { label: 'Featherless AI', color: '#7c3aed', bg: 'rgba(124,58,237,0.12)' },
  demo:        { label: 'Demo Mode', color: '#94a3b8', bg: 'rgba(148,163,184,0.12)' },
};

export default function AIResponsePanel({ result, agentName, agentColor, onClose, style = {} }) {
  const [copied, setCopied] = React.useState(false);
  if (!result) return null;

  const provider = PROVIDER_LABELS[result.provider] || PROVIDER_LABELS.gemini;

  const handleCopy = () => {
    navigator.clipboard.writeText(result.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.97 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        style={{
          background: result.error
            ? 'rgba(239,68,68,0.06)'
            : `linear-gradient(135deg, ${agentColor}08 0%, var(--surface-1) 60%)`,
          border: `1px solid ${result.error ? '#ef444440' : agentColor + '25'}`,
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden',
          ...style,
        }}
      >
        {/* Header bar */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 16px',
          background: result.error ? 'rgba(239,68,68,0.08)' : `${agentColor}10`,
          borderBottom: `1px solid ${result.error ? '#ef444430' : agentColor + '20'}`,
        }}>
          {/* Agent pill */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '3px 10px', borderRadius: 20,
            background: result.error ? '#fee2e2' : `${agentColor}18`,
          }}>
            <Sparkles size={11} color={result.error ? '#ef4444' : agentColor} />
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: result.error ? '#ef4444' : agentColor, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {agentName}
            </span>
          </div>

          {/* Provider badge */}
          {!result.error && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 5,
              padding: '2px 8px', borderRadius: 12,
              background: provider.bg,
            }}>
              <Zap size={10} color={provider.color} />
              <span style={{ fontSize: '0.68rem', fontWeight: 600, color: provider.color }}>{provider.label}</span>
            </div>
          )}

          <div style={{ flex: 1 }} />

          {/* Actions */}
          {!result.error && (
            <button
              onClick={handleCopy}
              title="Copy response"
              style={{
                display: 'flex', alignItems: 'center', gap: 5,
                background: 'none', border: `1px solid ${agentColor}30`,
                borderRadius: 8, padding: '3px 10px',
                fontSize: '0.72rem', color: copied ? '#10b981' : agentColor,
                cursor: 'pointer', transition: 'all 0.2s',
              }}
            >
              {copied ? <CheckCheck size={11} /> : <Copy size={11} />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          )}
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 4, borderRadius: 6, display: 'flex', alignItems: 'center' }}
          >
            <X size={14} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '18px 20px', maxHeight: 480, overflowY: 'auto' }}>
          {result.error ? (
            <p style={{ color: '#ef4444', fontSize: '0.9rem', margin: 0 }}>{result.text}</p>
          ) : (
            <MarkdownResponse text={result.text} color={agentColor} />
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
