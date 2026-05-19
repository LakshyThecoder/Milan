import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap, Check, X, ExternalLink, Settings, Shield, AlertCircle,
  MessageSquare, Video, FileText, Database, CreditCard,
  Calendar, Users, BarChart3, Globe, Lock, Sparkles,
  ChevronRight, Plus, RefreshCw, Trash2, Eye, EyeOff
} from 'lucide-react';
import { useAgentStore } from '../lib/agentStore';

const pv = { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0, transition: { duration: 0.4 } }, exit: { opacity: 0 } };

// Integration categories with enterprise tools
const integrationCategories = [
  {
    id: 'communication',
    name: 'Communication',
    description: 'Connect your team communication tools',
    integrations: [
      {
        id: 'slack',
        name: 'Slack',
        icon: '💬',
        color: '#4A154B',
        description: 'AI agent notifications, daily reports, and team alerts',
        features: ['Agent notifications', 'Daily standups', 'Deal alerts', 'Weekly reports'],
        status: 'connected',
        connectedAt: '2026-01-15',
        workspace: 'apexos-team',
      },
      {
        id: 'discord',
        name: 'Discord',
        icon: '🎮',
        color: '#5865F2',
        description: 'Community management and bot integrations',
        features: ['Community alerts', 'Bot commands', 'Server analytics', 'Role management'],
        status: 'available',
      },
      {
        id: 'zoom',
        name: 'Zoom',
        icon: '📹',
        color: '#2D8CFF',
        description: 'AI transcription and meeting insights',
        features: ['Auto-transcription', 'Meeting summaries', 'Action items', 'Calendar sync'],
        status: 'available',
      },
      {
        id: 'teams',
        name: 'Microsoft Teams',
        icon: '👥',
        color: '#6264A7',
        description: 'Enterprise collaboration and agent workflows',
        features: ['Agent cards', 'Workflow automation', 'File sharing', 'Approval flows'],
        status: 'available',
      },
    ],
  },
  {
    id: 'crm',
    name: 'CRM & Sales',
    description: 'Sync your customer relationship data',
    integrations: [
      {
        id: 'hubspot',
        name: 'HubSpot',
        icon: '🍊',
        color: '#FF7A59',
        description: 'Full CRM sync with pipeline and contact management',
        features: ['Contact sync', 'Pipeline sync', 'Email tracking', 'Deal automation'],
        status: 'available',
      },
      {
        id: 'salesforce',
        name: 'Salesforce',
        icon: '☁️',
        color: '#00A1E0',
        description: 'Enterprise CRM integration for sales teams',
        features: ['Lead sync', 'Opportunity tracking', 'Account insights', 'Forecast sync'],
        status: 'available',
      },
      {
        id: 'pipedrive',
        name: 'Pipedrive',
        icon: '📊',
        color: '#0088CC',
        description: 'Sales pipeline management and automation',
        features: ['Pipeline sync', 'Activity tracking', 'Deal insights', 'Goal tracking'],
        status: 'available',
      },
      {
        id: 'zoho',
        name: 'Zoho CRM',
        icon: '📈',
        color: '#0066CC',
        description: 'Complete CRM suite integration',
        features: ['Contact management', 'Sales automation', 'Analytics', 'Forecasting'],
        status: 'available',
      },
    ],
  },
  {
    id: 'finance',
    name: 'Finance & Revenue',
    description: 'Connect your financial and payment systems',
    integrations: [
      {
        id: 'stripe',
        name: 'Stripe',
        icon: '💳',
        color: '#635BFF',
        description: 'Real-time revenue tracking and financial analytics',
        features: ['Revenue sync', 'MRR tracking', 'Churn analytics', 'Invoice sync'],
        status: 'connected',
        connectedAt: '2026-02-20',
        account: 'acct_123456789',
      },
      {
        id: 'quickbooks',
        name: 'QuickBooks',
        icon: '📗',
        color: '#2CA01C',
        description: 'Accounting and bookkeeping integration',
        features: ['Expense sync', 'Invoice sync', 'P&L reports', 'Tax preparation'],
        status: 'available',
      },
      {
        id: 'xero',
        name: 'Xero',
        icon: '📘',
        color: '#13B5EA',
        description: 'Cloud accounting software integration',
        features: ['Bank feeds', 'Invoice sync', 'Reporting', 'Multi-currency'],
        status: 'available',
      },
      {
        id: 'brex',
        name: 'Brex',
        icon: '💰',
        color: '#FF6B00',
        description: 'Corporate card and expense management',
        features: ['Expense sync', 'Budget tracking', 'Receipt capture', 'Reporting'],
        status: 'available',
      },
    ],
  },
  {
    id: 'productivity',
    name: 'Productivity & Docs',
    description: 'Connect your workspace and documentation tools',
    integrations: [
      {
        id: 'notion',
        name: 'Notion',
        icon: '📝',
        color: '#000000',
        description: 'Knowledge base and document management',
        features: ['Doc sync', 'Meeting notes', 'Strategy docs', 'Agent wiki'],
        status: 'connected',
        connectedAt: '2026-01-10',
        workspace: 'apexos-corp',
      },
      {
        id: 'gdocs',
        name: 'Google Workspace',
        icon: '📄',
        color: '#4285F4',
        description: 'Docs, Sheets, and Drive integration',
        features: ['Doc creation', 'Sheet sync', 'Drive backup', 'Calendar sync'],
        status: 'available',
      },
      {
        id: 'confluence',
        name: 'Confluence',
        icon: '📚',
        color: '#0052CC',
        description: 'Enterprise documentation and wiki',
        features: ['Page sync', 'Team docs', 'Knowledge base', 'Templates'],
        status: 'available',
      },
      {
        id: 'asana',
        name: 'Asana',
        icon: '✅',
        color: '#F06A6A',
        description: 'Project and task management integration',
        features: ['Task sync', 'Project tracking', 'Timeline view', 'Goal tracking'],
        status: 'available',
      },
    ],
  },
  {
    id: 'marketing',
    name: 'Marketing & Analytics',
    description: 'Connect your marketing and analytics stack',
    integrations: [
      {
        id: 'analytics',
        name: 'Google Analytics',
        icon: '📊',
        color: '#E37400',
        description: 'Website traffic and conversion tracking',
        features: ['Traffic insights', 'Conversion tracking', 'Attribution', 'Audiences'],
        status: 'connected',
        connectedAt: '2026-01-05',
      },
      {
        id: 'mailchimp',
        name: 'Mailchimp',
        icon: '🐵',
        color: '#FFE01B',
        description: 'Email marketing and automation',
        features: ['List sync', 'Campaign creation', 'A/B testing', 'Analytics'],
        status: 'connected',
      },
      {
        id: 'intercom',
        name: 'Intercom',
        icon: '💬',
        color: '#1F8DED',
        description: 'Customer messaging and support',
        features: ['Chat sync', 'Customer data', 'Automation', 'Support insights'],
        status: 'available',
      },
      {
        id: 'segment',
        name: 'Segment',
        icon: '🔷',
        color: '#52BD94',
        description: 'Customer data platform integration',
        features: ['Event tracking', 'Identity resolution', 'Data routing', 'Audiences'],
        status: 'available',
      },
    ],
  },
  {
    id: 'developer',
    name: 'Developer & Engineering',
    description: 'Connect your engineering and deployment tools',
    integrations: [
      {
        id: 'github',
        name: 'GitHub',
        icon: '🐙',
        color: '#24292E',
        description: 'Code repository and project management',
        features: ['Repo sync', 'Issue tracking', 'PR automation', 'Release notes'],
        status: 'connected',
        connectedAt: '2026-01-08',
        org: 'apexos-ai',
      },
      {
        id: 'vercel',
        name: 'Vercel',
        icon: '▲',
        color: '#000000',
        description: 'Frontend deployment and analytics',
        features: ['Deploy previews', 'Analytics', 'Performance', 'Logs'],
        status: 'available',
      },
      {
        id: 'datadog',
        name: 'Datadog',
        icon: '🐕',
        color: '#632CA6',
        description: 'Monitoring and observability',
        features: ['Metrics', 'Logs', 'APM', 'Dashboards'],
        status: 'available',
      },
      {
        id: 'sentry',
        name: 'Sentry',
        icon: '🐦',
        color: '#FB4226',
        description: 'Error tracking and performance monitoring',
        features: ['Error alerts', 'Performance', 'Release tracking', 'Dashboards'],
        status: 'available',
      },
    ],
  },
  {
    id: 'ai',
    name: 'AI & Infrastructure',
    description: 'Core AI and infrastructure providers',
    integrations: [
      {
        id: 'gemini',
        name: 'Google Gemini',
        icon: '🧠',
        color: '#4285F4',
        description: 'Primary AI model for content and analysis',
        features: ['Content generation', 'Analysis', 'Code review', 'Strategy'],
        status: 'connected',
        connectedAt: '2026-01-01',
      },
      {
        id: 'speechmatics',
        name: 'Speechmatics',
        icon: '🎙️',
        color: '#F43F5E',
        description: 'Real-time speech-to-text transcription',
        features: ['Voice commands', 'Meeting transcription', 'Language support', 'Real-time'],
        status: 'connected',
      },
      {
        id: 'vultr',
        name: 'Vultr',
        icon: '⚡',
        color: '#0066CC',
        description: 'Cloud infrastructure and inference',
        features: ['VM hosting', 'GPU inference', 'Global CDN', 'Object storage'],
        status: 'connected',
      },
      {
        id: 'openai',
        name: 'OpenAI',
        icon: '🤖',
        color: '#10A37F',
        description: 'GPT-4 and DALL-E for creative tasks',
        features: ['GPT-4 Turbo', 'DALL-E 3', 'Embeddings', 'Fine-tuning'],
        status: 'available',
      },
    ],
  },
];

export default function Integrations() {
  const { integrations: connectedIntegrations, connectIntegration, disconnectIntegration } = useAgentStore();
  const [selectedCategory, setSelectedCategory] = useState('communication');
  const [connecting, setConnecting] = useState(null);
  const [showDetail, setShowDetail] = useState(null);

  const allIntegrations = integrationCategories.flatMap(cat => cat.integrations);
  const connectedCount = allIntegrations.filter(i => i.status === 'connected').length;
  const availableCount = allIntegrations.filter(i => i.status === 'available').length;

  const handleConnect = async (integrationId) => {
    setConnecting(integrationId);
    // Simulate connection process
    await new Promise(resolve => setTimeout(resolve, 2000));
    connectIntegration(integrationId, { connected: true, connectedAt: new Date().toISOString() });
    setConnecting(null);
  };

  const handleDisconnect = (integrationId) => {
    disconnectIntegration(integrationId);
  };

  const selectedIntegration = allIntegrations.find(i => i.id === showDetail);

  return (
    <motion.div {...pv} className="page-shell">
      {/* Header */}
      <div className="page-header">
        <div className="page-title">
          <div className="eyebrow">
            <Zap size={14} style={{ marginRight: 6, display: 'inline' }} />
            Integration Hub
          </div>
          <h1 className="heading-display">Connect Your Stack</h1>
          <p className="lead-copy">
            Link your tools to create a unified AI C-Suite experience. {connectedCount} connected, {availableCount} available.
          </p>
        </div>
        <div className="flex gap-3">
          <button className="btn btn-secondary">
            <RefreshCw size={16} />
            Sync All
          </button>
          <button className="btn btn-primary">
            <Plus size={16} />
            Request Integration
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Connected', value: connectedCount, icon: Check, color: '#10b981' },
          { label: 'Available', value: availableCount, icon: Plus, color: '#3b82f6' },
          { label: 'Syncing', value: 3, icon: RefreshCw, color: '#f59e0b' },
          { label: 'API Calls Today', value: '12.4K', icon: Zap, color: '#8b5cf6' },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="kpi-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <h3>{stat.label}</h3>
                <Icon size={16} color={stat.color} />
              </div>
              <div className="metric">{stat.value}</div>
            </div>
          );
        })}
      </div>

      {/* Main Content */}
      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 24 }}>
        {/* Sidebar Categories */}
        <div className="section-card" style={{ padding: 0, height: 'fit-content' }}>
          <div style={{ padding: '20px 20px 12px' }}>
            <h3 style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Categories
            </h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {integrationCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 20px',
                  background: selectedCategory === cat.id ? 'var(--surface-2)' : 'transparent',
                  border: 'none',
                  borderLeft: `3px solid ${selectedCategory === cat.id ? '#3b82f6' : 'transparent'}`,
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.2s',
                }}
              >
                <div style={{
                  width: 32,
                  height: 32,
                  borderRadius: 'var(--radius-md)',
                  background: selectedCategory === cat.id ? '#3b82f6' : 'var(--surface-3)',
                  display: 'grid',
                  placeItems: 'center',
                  color: selectedCategory === cat.id ? 'white' : 'var(--text-muted)',
                }}>
                  {cat.integrations[0].icon}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                    {cat.name}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {cat.integrations.filter(i => i.status === 'connected').length} connected
                  </div>
                </div>
                <ChevronRight size={14} color="var(--text-muted)" />
              </button>
            ))}
          </div>
        </div>

        {/* Integration Grid */}
        <div>
          <div style={{ marginBottom: 16 }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 4 }}>
              {integrationCategories.find(c => c.id === selectedCategory)?.name}
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              {integrationCategories.find(c => c.id === selectedCategory)?.description}
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
            {integrationCategories
              .find(c => c.id === selectedCategory)
              ?.integrations.map((integration) => (
                <motion.div
                  key={integration.id}
                  className="card"
                  whileHover={{ y: -4 }}
                  style={{
                    padding: 24,
                    border: integration.status === 'connected' ? `2px solid ${integration.color}` : '1px solid var(--border-color)',
                    position: 'relative',
                  }}
                >
                  {integration.status === 'connected' && (
                    <div style={{
                      position: 'absolute',
                      top: 12,
                      right: 12,
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      background: '#10b981',
                      display: 'grid',
                      placeItems: 'center',
                    }}>
                      <Check size={14} color="white" />
                    </div>
                  )}

                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 16 }}>
                    <div style={{
                      width: 56,
                      height: 56,
                      borderRadius: 'var(--radius-xl)',
                      background: `${integration.color}15`,
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: '1.75rem',
                      border: `2px solid ${integration.color}30`,
                    }}>
                      {integration.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 4 }}>
                        {integration.name}
                      </h3>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                        {integration.description}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                    {integration.features?.map((feature, i) => (
                      <span
                        key={i}
                        style={{
                          padding: '4px 10px',
                          borderRadius: 'var(--radius-full)',
                          background: 'var(--surface-2)',
                          fontSize: '0.75rem',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {feature}
                      </span>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    {integration.status === 'connected' ? (
                      <>
                        <button
                          className="btn btn-ghost"
                          onClick={() => setShowDetail(integration.id)}
                          style={{ flex: 1 }}
                        >
                          <Settings size={14} />
                          Configure
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() => handleDisconnect(integration.id)}
                          style={{ padding: '8px' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </>
                    ) : (
                      <button
                        className="btn btn-primary"
                        onClick={() => handleConnect(integration.id)}
                        disabled={connecting === integration.id}
                        style={{
                          flex: 1,
                          background: integration.color,
                          borderColor: integration.color,
                        }}
                      >
                        {connecting === integration.id ? (
                          <>
                            <RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} />
                            Connecting...
                          </>
                        ) : (
                          <>
                            <Plus size={14} />
                            Connect
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  {integration.status === 'connected' && integration.workspace && (
                    <div style={{
                      marginTop: 12,
                      padding: '8px 12px',
                      background: 'var(--surface-2)',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.8rem',
                      color: 'var(--text-muted)',
                    }}>
                      <Check size={12} style={{ display: 'inline', marginRight: 6, color: '#10b981' }} />
                      Connected to: <strong style={{ color: 'var(--text-primary)' }}>{integration.workspace}</strong>
                    </div>
                  )}
                </motion.div>
              ))}
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {showDetail && selectedIntegration && (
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
            onClick={() => setShowDetail(null)}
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
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
                <div style={{
                  width: 64,
                  height: 64,
                  borderRadius: 'var(--radius-xl)',
                  background: `${selectedIntegration.color}15`,
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: '2rem',
                  border: `2px solid ${selectedIntegration.color}30`,
                }}>
                  {selectedIntegration.icon}
                </div>
                <div>
                  <h2 style={{ margin: 0 }}>{selectedIntegration.name}</h2>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                    <span className="badge success" style={{ fontSize: '0.7rem' }}>Connected</span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      Since {new Date(selectedIntegration.connectedAt || Date.now()).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: 24 }}>
                <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: 12 }}>Connection Settings</h3>
                <div style={{ display: 'grid', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, background: 'var(--surface-2)', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Shield size={16} color="var(--text-muted)" />
                      <span style={{ fontSize: '0.9rem' }}>Auto-sync</span>
                    </div>
                    <div style={{
                      width: 44,
                      height: 24,
                      borderRadius: 12,
                      background: '#10b981',
                      position: 'relative',
                      cursor: 'pointer',
                    }}>
                      <div style={{
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        background: 'white',
                        position: 'absolute',
                        top: 2,
                        right: 2,
                      }} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 12, background: 'var(--surface-2)', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <AlertCircle size={16} color="var(--text-muted)" />
                      <span style={{ fontSize: '0.9rem' }}>Error notifications</span>
                    </div>
                    <div style={{
                      width: 44,
                      height: 24,
                      borderRadius: 12,
                      background: '#10b981',
                      position: 'relative',
                      cursor: 'pointer',
                    }}>
                      <div style={{
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        background: 'white',
                        position: 'absolute',
                        top: 2,
                        right: 2,
                      }} />
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowDetail(null)}>
                  Close
                </button>
                <button className="btn btn-primary" style={{ flex: 1, background: selectedIntegration.color, borderColor: selectedIntegration.color }}>
                  <ExternalLink size={14} />
                  Open in {selectedIntegration.name}
                </button>
              </div>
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
    </motion.div>
  );
}

