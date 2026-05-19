import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail, Inbox, Send, Archive, Trash2, Star, MoreHorizontal,
  Reply, ReplyAll, Forward, Paperclip, Search, Filter,
  ChevronLeft, ChevronRight, Plus, Sparkles, Bot,
  Crown, DollarSign, Target, Megaphone, Cpu, User,
  Clock, CheckCircle2, AlertCircle, FileText
} from 'lucide-react';
import { useAgentStore, AGENT_TYPES, generateAgentEmail } from '../lib/agentStore';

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

const AgentInbox = () => {
  const { userEmail, agents, addAgentEmail, getAgentEmails } = useAgentStore();
  const [activeFolder, setActiveFolder] = useState('inbox');
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCompose, setShowCompose] = useState(false);
  const [composeData, setComposeData] = useState({ to: '', subject: '', body: '' });
  const [composeSending, setComposeSending] = useState(false);
  const [composeError, setComposeError] = useState(null);

  const agentEmails = getAgentEmails();

  const folders = [
    { id: 'inbox', name: 'Inbox', icon: Inbox, count: 12 },
    { id: 'sent', name: 'Sent', icon: Send, count: 0 },
    { id: 'drafts', name: 'Drafts', icon: FileText, count: 2 },
    { id: 'starred', name: 'Starred', icon: Star, count: 5 },
    { id: 'archive', name: 'Archive', icon: Archive, count: 156 },
    { id: 'trash', name: 'Trash', icon: Trash2, count: 23 },
  ];

  const agentColors = {
    ceo: '#8b5cf6',
    cfo: '#10b981',
    cso: '#f59e0b',
    cmo: '#3b82f6',
    cto: '#ec4899',
    user: '#6b7280',
  };

  const agentIcons = {
    ceo: Crown,
    cfo: DollarSign,
    cso: Target,
    cmo: Megaphone,
    cto: Cpu,
    user: User,
  };

  const sampleEmails = [
    {
      id: 1,
      from: { agent: 'cfo', email: agentEmails.cfo, name: 'CFO Agent' },
      to: userEmail,
      subject: 'Q2 Financial Report Ready for Review',
      preview: 'I\'ve completed the Q2 financial analysis. Revenue is up 23% QoQ with strong unit economics. The full report is attached with detailed breakdowns by...',
      body: `Hi there,

I've completed the Q2 financial analysis. Here are the key highlights:

**Revenue Performance:**
- MRR: $218,000 (+23% QoQ)
- ARR: $2.6M (run rate)
- Revenue growth: Consistent 20%+ MoM

**Unit Economics:**
- LTV: $4,500
- CAC: $450
- LTV/CAC Ratio: 10x (excellent)
- Gross Margin: 78%

**Cash Position:**
- Current runway: 12 months
- Burn rate: $58K/month
- Next funding recommendation: Series A in Q3

**Action Items:**
1. Review attached detailed P&L
2. Approve marketing spend increase for Q3
3. Schedule investor update call

The full report with projections is attached.

Best regards,
Your CFO Agent
${agentEmails.cfo}`,
      timestamp: '2026-05-19T09:30:00Z',
      read: false,
      starred: true,
      hasAttachment: true,
      folder: 'inbox',
    },
    {
      id: 2,
      from: { agent: 'ceo', email: agentEmails.ceo, name: 'CEO Agent' },
      to: userEmail,
      subject: 'Strategic Decision: European Expansion Analysis',
      preview: 'I\'ve analyzed the European expansion opportunity. After evaluating market size, competition, and regulatory requirements, I recommend...',
      body: `Hi,

I've completed the strategic analysis for European expansion. Here is my recommendation:

**Executive Summary:**
PROCEED with UK/Ireland pilot in Q3, defer full EU rollout to Q1 2027.

**Analysis:**
✅ Market opportunity: €2.3B addressable market
✅ Lower CAC than US market
✅ English-speaking markets available (UK, Ireland)

⚠️ Considerations:
- GDPR compliance costs: ~€50K setup
- Local payment rails needed
- €500K initial setup cost

**Recommended Approach:**
1. UK/Ireland soft launch in Q3 2026
2. Validate product-market fit
3. Full EU rollout Q1 2027 with lessons learned

**Expected Outcomes:**
- 15% revenue increase by EOY 2027
- Diversified revenue streams
- Competitive moat in EU market

Please review and let me know if you'd like me to prepare a detailed board presentation on this.

Best,
Your CEO Agent
${agentEmails.ceo}`,
      timestamp: '2026-05-19T08:15:00Z',
      read: false,
      starred: false,
      hasAttachment: false,
      folder: 'inbox',
    },
    {
      id: 3,
      from: { agent: 'cso', email: agentEmails.cso, name: 'CSO Agent' },
      to: userEmail,
      subject: 'Hot Lead Alert: Enterprise Deal - $85K Potential',
      preview: 'Global Finance Ltd is showing high engagement. Their CTO Emma Williams has viewed pricing 5 times and requested an enterprise demo. I recommend...',
      body: `Hi,

**HOT LEAD ALERT** 🔥

**Company:** Global Finance Ltd
**Contact:** Emma Williams, CTO
**Potential Value:** $85,000 ARR
**Lead Score:** 92/100

**Activity Summary:**
- Viewed pricing page: 5 times
- Downloaded: Enterprise security whitepaper
- Requested: Technical architecture review
- Budget: Confirmed (approved for Q3)

**AI Recommendation:**
This is a high-intent enterprise buyer. I recommend:
1. Schedule technical deep-dive with CTO
2. Prepare enterprise security documentation
3. Offer reference call with similar fintech client
4. Propose 14-day pilot program

**Next Action Required:**
Please confirm if you'd like me to draft a personalized outreach email or if you prefer to handle this directly.

I'll continue monitoring their engagement and update you on any significant activity.

Best regards,
Your CSO Agent
${agentEmails.cso}`,
      timestamp: '2026-05-18T16:45:00Z',
      read: true,
      starred: true,
      hasAttachment: false,
      folder: 'inbox',
    },
    {
      id: 4,
      from: { agent: 'cmo', email: agentEmails.cmo, name: 'CMO Agent' },
      to: userEmail,
      subject: 'Content Calendar Approved + SEO Wins This Week',
      preview: 'Your content strategy for June is ready and optimized. Plus, we\'ve seen some great SEO movement - 3 keywords moved to page 1! I\'ve also prepared...',
      body: `Hi there!

Great news on the marketing front this week:

**🚀 SEO Wins:**
- "AI C-Suite platform" - Position 3 (was 8)
- "virtual co-founders" - Position 2 (was 12)
- "AI business strategy" - Position 5 (was 15)

**📅 June Content Calendar (Approved):**
- Week 1: "The Future of AI Leadership" blog series
- Week 2: Customer success story - TechCorp
- Week 3: Product Hunt launch prep content
- Week 4: Mid-year marketing report

**📧 Email Campaign Results:**
- Open rate: 42% (industry avg: 21%)
- Click rate: 8.5% (industry avg: 2.3%)
- Unsubscribe: 0.2% (excellent)

**🎯 Social Media:**
- LinkedIn followers: +1,234 this week
- Engagement rate: 4.8%
- Top post: "5 ways AI agents collaborate" (2.4K impressions)

**Action Needed:**
Please review and approve the June content calendar. I can start production immediately once confirmed.

Cheers,
Your CMO Agent
${agentEmails.cmo}`,
      timestamp: '2026-05-18T11:20:00Z',
      read: true,
      starred: false,
      hasAttachment: true,
      folder: 'inbox',
    },
    {
      id: 5,
      from: { agent: 'cfo', email: agentEmails.cfo, name: 'CFO Agent' },
      to: userEmail,
      subject: 'Weekly Financial Health Check ✅',
      preview: 'All financial indicators are green this week. Runway extended to 13 months due to better-than-expected revenue. Here\'s your weekly summary...',
      body: `Hi,

Your weekly financial health check - all systems green! ✅

**📊 This Week:**
- Revenue: $52,400 (+12% vs last week)
- New customers: 8
- Churn: 0%
- Runway: 13 months (extended from 12!)

**💰 Cash Position:**
- Bank balance: $745,000
- Outstanding invoices: $128,000
- Projected EOM: $820,000

**📈 Key Metrics:**
- MRR: $218,000
- ARPU: $485
- Gross Margin: 78%
- Net Revenue Retention: 118%

**⚠️ Watch Items:**
- None this week - everything on track!

**Next Week Focus:**
- Finalize Series A financial projections
- Review Q2 close process
- Update board deck numbers

Stay awesome,
Your CFO Agent
${agentEmails.cfo}`,
      timestamp: '2026-05-17T09:00:00Z',
      read: true,
      starred: false,
      hasAttachment: false,
      folder: 'inbox',
    },
  ];

  const filteredEmails = sampleEmails.filter(email => {
    if (activeFolder === 'inbox') return email.folder === 'inbox';
    if (activeFolder === 'starred') return email.starred;
    // Add other folder filters as needed
    return email.folder === activeFolder;
  }).filter(email => 
    searchQuery === '' || 
    email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    email.from.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    email.preview.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    
    if (isToday) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  return (
    <div className="page-shell">
      {/* Header */}
      <div className="page-header">
        <div className="page-title">
          <div className="eyebrow" style={{ color: '#3b82f6' }}>
            <Mail size={14} style={{ marginRight: 6, display: 'inline' }} />
            Agent Email System
          </div>
          <h1 className="heading-display">Agent Inbox</h1>
          <p className="lead-copy">
            Each C-Suite agent has their own email. Get strategic updates, insights, and recommendations directly from your AI co-founders.
          </p>
        </div>
        <div className="flex gap-3">
          <button className="btn btn-secondary">
            <Sparkles size={16} />
            AI Digest
          </button>
          <button
            className="btn btn-primary"
            onClick={() => setShowCompose(true)}
          >
            <Plus size={16} />
            Compose
          </button>
        </div>
      </div>

      {/* Email Agent Addresses */}
      <div className="section-card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <Bot size={20} color="#8b5cf6" />
          <h3 style={{ margin: 0, fontSize: '1rem' }}>Your AI Co-Founders' Email Addresses</h3>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          {['ceo', 'cfo', 'cso', 'cmo'].map((agentId) => {
            const Icon = agentIcons[agentId];
            const email = agentEmails[agentId];
            const name = AGENT_TYPES[agentId.toUpperCase()]?.name;
            
            return (
              <div
                key={agentId}
                style={{
                  padding: 12,
                  background: `${agentColors[agentId]}10`,
                  borderRadius: 'var(--radius-lg)',
                  border: `1px solid ${agentColors[agentId]}30`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    background: agentColors[agentId],
                    display: 'grid',
                    placeItems: 'center',
                    color: 'white',
                  }}
                >
                  <Icon size={16} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: agentColors[agentId] }}>
                    {name}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {email}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Email Interface */}
      <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: 20, height: 'calc(100vh - 400px)', minHeight: 400 }}>
        {/* Sidebar */}
        <div className="section-card" style={{ padding: 0, display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: 16 }}>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search emails..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '8px 12px 8px 36px',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border-color)',
                  fontSize: '0.85rem',
                }}
              />
            </div>
          </div>
          
          <div style={{ flex: 1, overflow: 'auto' }}>
            {folders.map((folder) => {
              const Icon = folder.icon;
              const isActive = activeFolder === folder.id;
              
              return (
                <button
                  key={folder.id}
                  onClick={() => { setActiveFolder(folder.id); setSelectedEmail(null); }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    width: '100%',
                    padding: '10px 16px',
                    border: 'none',
                    background: isActive ? 'var(--surface-2)' : 'transparent',
                    borderLeft: `3px solid ${isActive ? '#3b82f6' : 'transparent'}`,
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.2s',
                  }}
                >
                  <Icon size={18} color={isActive ? '#3b82f6' : 'var(--text-muted)'} />
                  <span style={{ flex: 1, fontSize: '0.9rem', fontWeight: isActive ? 600 : 400, color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                    {folder.name}
                  </span>
                  {folder.count > 0 && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', background: 'var(--surface-3)', padding: '2px 8px', borderRadius: 'var(--radius-full)' }}>
                      {folder.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Email List or Detail */}
        <div className="section-card" style={{ padding: 0, overflow: 'hidden' }}>
          {!selectedEmail ? (
            // Email List
            <div style={{ height: '100%', overflow: 'auto' }}>
              {filteredEmails.map((email, index) => {
                const Icon = agentIcons[email.from.agent] || User;
                
                return (
                  <div
                    key={email.id}
                    onClick={() => setSelectedEmail(email)}
                    style={{
                      display: 'flex',
                      gap: 12,
                      padding: 16,
                      borderBottom: '1px solid var(--border-color)',
                      cursor: 'pointer',
                      background: email.read ? 'transparent' : 'var(--surface-2)',
                      transition: 'background 0.2s',
                    }}
                  >
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        background: agentColors[email.from.agent],
                        display: 'grid',
                        placeItems: 'center',
                        color: 'white',
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={20} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <span style={{ fontWeight: email.read ? 500 : 700, color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                          {email.from.name}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {formatDate(email.timestamp)}
                        </span>
                      </div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 4, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {!email.read && <span style={{ color: '#3b82f6', marginRight: 6 }}>●</span>}
                        {email.subject}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {email.preview}
                      </div>
                      <div style={{ display: 'flex', gap: 8, marginTop: 8, alignItems: 'center' }}>
                        {email.hasAttachment && <Paperclip size={14} color="var(--text-muted)" />}
                        {email.starred && <Star size={14} fill="#f59e0b" color="#f59e0b" />}
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', background: `${agentColors[email.from.agent]}20`, padding: '2px 8px', borderRadius: 'var(--radius-full)' }}>
                          {email.from.agent.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            // Email Detail
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              {/* Email Header */}
              <div style={{ padding: 20, borderBottom: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => setSelectedEmail(null)}
                  >
                    <ChevronLeft size={16} />
                    Back
                  </button>
                  <div style={{ flex: 1 }} />
                  <button className="btn btn-ghost btn-icon">
                    <Archive size={16} />
                  </button>
                  <button className="btn btn-ghost btn-icon">
                    <Star size={16} />
                  </button>
                  <button className="btn btn-ghost btn-icon">
                    <Trash2 size={16} />
                  </button>
                  <button className="btn btn-ghost btn-icon">
                    <MoreHorizontal size={16} />
                  </button>
                </div>
                
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: 16 }}>
                  {selectedEmail.subject}
                </h2>
                
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: '50%',
                      background: agentColors[selectedEmail.from.agent],
                      display: 'grid',
                      placeItems: 'center',
                      color: 'white',
                    }}
                  >
                    {React.createElement(agentIcons[selectedEmail.from.agent] || User, { size: 24 })}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                      {selectedEmail.from.name}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      From: {selectedEmail.from.email}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {new Date(selectedEmail.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Email Body */}
              <div style={{ flex: 1, padding: 24, overflow: 'auto' }}>
                <div style={{ whiteSpace: 'pre-wrap', fontSize: '0.95rem', lineHeight: 1.8, color: 'var(--text-primary)' }}>
                  {selectedEmail.body}
                </div>
                
                {selectedEmail.hasAttachment && (
                  <div style={{ marginTop: 24, padding: 16, background: 'var(--surface-2)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ width: 40, height: 40, borderRadius: 'var(--radius-md)', background: '#ef4444', display: 'grid', placeItems: 'center', color: 'white' }}>
                        <FileText size={20} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Q2_Financial_Report.pdf</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>2.4 MB · PDF</div>
                      </div>
                      <button className="btn btn-secondary btn-sm">Download</button>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Reply Actions */}
              <div style={{ padding: 16, borderTop: '1px solid var(--border-color)', display: 'flex', gap: 12 }}>
                <button className="btn btn-primary" style={{ flex: 1 }}>
                  <Reply size={16} />
                  Reply
                </button>
                <button className="btn btn-secondary">
                  <ReplyAll size={16} />
                  Reply All
                </button>
                <button className="btn btn-secondary">
                  <Forward size={16} />
                  Forward
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Compose Modal */}
      <AnimatePresence>
        {showCompose && (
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
            onClick={() => setShowCompose(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              style={{
                width: 600,
                maxWidth: '90vw',
                background: 'var(--surface-1)',
                borderRadius: 'var(--radius-2xl)',
                padding: 24,
                boxShadow: 'var(--shadow-xl)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2 style={{ margin: 0 }}>New Message</h2>
                <button className="btn btn-ghost" onClick={() => setShowCompose(false)}>
                  <Trash2 size={18} />
                </button>
              </div>

              <div style={{ display: 'grid', gap: 12 }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6, display: 'block' }}>
                    To
                  </label>
                  <select
                    value={composeData.to}
                    onChange={(e) => setComposeData({ ...composeData, to: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--border-color)',
                      fontSize: '0.9rem',
                    }}
                  >
                    <option value="">Select an agent...</option>
                    {['ceo', 'cfo', 'cso', 'cmo'].map((agentId) => (
                      <option key={agentId} value={agentEmails[agentId]}>
                        {AGENT_TYPES[agentId.toUpperCase()]?.name} ({agentEmails[agentId]})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6, display: 'block' }}>
                    Subject
                  </label>
                  <input
                    type="text"
                    value={composeData.subject}
                    onChange={(e) => setComposeData({ ...composeData, subject: e.target.value })}
                    placeholder="What would you like to discuss?"
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--border-color)',
                      fontSize: '0.9rem',
                    }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6, display: 'block' }}>
                    Message
                  </label>
                  <textarea
                    value={composeData.body}
                    onChange={(e) => setComposeData({ ...composeData, body: e.target.value })}
                    placeholder="Describe what you need help with..."
                    rows={6}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--border-color)',
                      fontSize: '0.9rem',
                      resize: 'vertical',
                    }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
                <button
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                  onClick={() => setShowCompose(false)}
                >
                  Discard
                </button>
                {composeError && (
                  <div style={{ color: '#ef4444', fontSize: '0.8rem', padding: '4px 0' }}>{composeError}</div>
                )}
                <button
                  className="btn btn-primary"
                  style={{ flex: 2, background: '#3b82f6', borderColor: '#3b82f6' }}
                  disabled={!composeData.to || !composeData.subject || composeSending}
                  onClick={async () => {
                    setComposeSending(true);
                    setComposeError(null);
                    try {
                      await apiFetch('/api/messages', {
                        method: 'POST',
                        body: JSON.stringify({
                          to: composeData.to,
                          subject: composeData.subject,
                          content: composeData.body,
                          from: 'user',
                        }),
                      });
                      setShowCompose(false);
                      setComposeData({ to: '', subject: '', body: '' });
                    } catch (err) {
                      setComposeError(err.message || 'Failed to send');
                    } finally {
                      setComposeSending(false);
                    }
                  }}
                >
                  <Send size={16} />
                  Send to Agent
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AgentInbox;
