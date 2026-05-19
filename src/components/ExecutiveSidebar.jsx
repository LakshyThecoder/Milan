/**
 * Executive Sidebar - Agent-Focused Navigation
 * Shows Chat / Inbox / Tasks / Analytics + agent Capabilities for the active agent.
 */

import React, { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Crown, DollarSign, Target, Megaphone, Cpu,
  MessageSquare, Inbox, CheckSquare, BarChart3,
  Zap, ChevronLeft, ChevronRight, Globe, Crosshair, Wand2
} from 'lucide-react';
// Per-agent configuration
const AGENT_CONFIGS = {
  ceo: {
    id: 'ceo',
    name: 'CEO',
    fullName: 'Chief Executive Officer',
    tagline: 'Strategic, decisive, visionary',
    color: '#8b5cf6',
    icon: Crown,
    dashboardPath: '/ceo',
    capabilities: [
      'Company Vision', 'OKR Strategy', 'Board Deck', 'Risk Analysis',
      'Fundraising', 'M&A Strategy', 'Leadership', 'Competitive Intel',
    ],
  },
  cfo: {
    id: 'cfo',
    name: 'CFO',
    fullName: 'Chief Financial Officer',
    tagline: 'Analytical, precise, numbers-driven',
    color: '#10b981',
    icon: DollarSign,
    dashboardPath: '/cfo',
    capabilities: [
      'Cash Flow', 'Fundraising', 'Unit Economics', 'Forecasting',
      'Burn Rate', 'Cap Table', 'P&L Review', 'Budget Planning',
    ],
  },
  cso: {
    id: 'cso',
    name: 'CSO',
    fullName: 'Chief Sales Officer',
    tagline: 'Revenue-focused, pipeline-driven',
    color: '#f59e0b',
    icon: Target,
    dashboardPath: '/cso',
    capabilities: [
      'Pipeline Build', 'Lead Scoring', 'Deal Closing', 'Sales Playbook',
      'CRM Strategy', 'Forecasting', 'Win/Loss', 'SDR Coaching',
    ],
  },
  cmo: {
    id: 'cmo',
    name: 'CMO',
    fullName: 'Chief Marketing Officer',
    tagline: 'Growth-focused, brand-driven',
    color: '#3b82f6',
    icon: Megaphone,
    dashboardPath: '/cmo',
    capabilities: [
      'Brand Strategy', 'Content Marketing', 'SEO', 'Paid Ads',
      'Email Campaigns', 'Social Media', 'Analytics', 'Competitor Intel',
    ],
  },
  cto: {
    id: 'cto',
    name: 'CTO',
    fullName: 'Chief Technology Officer',
    tagline: 'Technical, scalable, secure',
    color: '#ec4899',
    icon: Cpu,
    dashboardPath: '/cto',
    capabilities: [
      'Architecture', 'DevOps', 'Security Audit', 'Tech Roadmap',
      'Hiring Plan', 'Code Quality', 'Infrastructure', 'AI Strategy',
    ],
  },
};

// Which agent config to use for a given pathname
function resolveAgent(pathname) {
  if (pathname === '/dashboard' || pathname.startsWith('/ceo') || pathname.startsWith('/war-room') || pathname.startsWith('/collaboration') || pathname.startsWith('/inbox')) return AGENT_CONFIGS.ceo;
  if (pathname.startsWith('/cfo')) return AGENT_CONFIGS.cfo;
  if (pathname.startsWith('/cso')) return AGENT_CONFIGS.cso;
  if (pathname.startsWith('/cmo') || pathname.startsWith('/brand') || pathname.startsWith('/content') || pathname.startsWith('/seo') || pathname.startsWith('/social') || pathname.startsWith('/email') || pathname.startsWith('/campaigns') || pathname.startsWith('/analytics') || pathname.startsWith('/competitors') || pathname.startsWith('/cmo-intelligence') || pathname.startsWith('/competitor-analysis') || pathname.startsWith('/website-audit') || pathname.startsWith('/launch-pad')) return AGENT_CONFIGS.cmo;
  if (pathname.startsWith('/cto') || pathname.startsWith('/integrations') || pathname.startsWith('/workflow') || pathname.startsWith('/voice')) return AGENT_CONFIGS.cto;
  return AGENT_CONFIGS.ceo; // fallback
}

// Primary nav items — same for every agent, just paths change per agent
function getNavItems(agent) {
  return [
    { label: 'Chat', icon: MessageSquare, path: agent.dashboardPath, tab: 'ask' },
    { label: 'Inbox', icon: Inbox, path: '/inbox' },
    { label: 'Tasks', icon: CheckSquare, path: agent.dashboardPath, tab: 'tasks' },
    { label: 'Analytics', icon: BarChart3, path: agent.dashboardPath, tab: 'analytics' },
  ];
}

export default function ExecutiveSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const agent = resolveAgent(location.pathname);
  const Icon = agent.icon;

  // Agent switcher: show all 5 agents at the top
  const allAgents = Object.values(AGENT_CONFIGS);

  useEffect(() => {
    const saved = localStorage.getItem('sidebar-collapsed');
    if (saved === 'true') setCollapsed(true);
  }, []);

  function toggleCollapse() {
    setCollapsed(v => {
      localStorage.setItem('sidebar-collapsed', String(!v));
      return !v;
    });
  }

  const navItems = getNavItems(agent);

  return (
    <aside style={{
      background: '#0A0F1C',
      borderRight: '1px solid rgba(255,255,255,0.08)',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      width: collapsed ? '64px' : '220px',
      transition: 'width 0.25s ease',
      position: 'fixed',
      left: 0, top: 0,
      zIndex: 100,
      overflow: 'hidden',
    }}>

      {/* ── Agent Header ── */}
      <div style={{
        padding: collapsed ? '16px 12px' : '20px 16px',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        display: 'flex', alignItems: 'center', gap: 12,
      }}>
        <div style={{
          width: 40, height: 40, borderRadius: 10, flexShrink: 0,
          background: `linear-gradient(135deg, ${agent.color}, ${agent.color}bb)`,
          display: 'grid', placeItems: 'center', boxShadow: `0 0 0 3px ${agent.color}22`,
        }}>
          <Icon size={20} color="white" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} style={{ overflow: 'hidden', minWidth: 0 }}>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#F5F7FA', whiteSpace: 'nowrap' }}>{agent.name} Office</div>
              <div style={{ fontSize: '0.72rem', color: '#6b7280', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 140 }}>{agent.tagline}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Agent Switcher ── */}
      {!collapsed && (
        <div style={{ padding: '12px 14px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: 8, justifyContent: 'space-between' }}>
          {allAgents.map(a => {
            const AIcon = a.icon;
            const isActive = agent.id === a.id;
            return (
              <button key={a.id} onClick={() => navigate(a.dashboardPath)} title={a.name}
                style={{
                  width: 32, height: 32, borderRadius: 8, border: isActive ? `2px solid ${a.color}` : '2px solid transparent',
                  background: isActive ? `${a.color}22` : 'rgba(255,255,255,0.04)',
                  display: 'grid', placeItems: 'center', cursor: 'pointer', transition: 'all 0.15s', flexShrink: 0,
                }}>
                <AIcon size={14} color={isActive ? a.color : '#6b7280'} />
              </button>
            );
          })}
        </div>
      )}

      {/* ── Primary Nav ── */}
      <div style={{ padding: '12px 10px 0', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {navItems.map(item => {
          const ItemIcon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <NavLink key={item.label} to={item.path}
              style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: collapsed ? '11px 0' : '11px 14px',
                borderRadius: 9, textDecoration: 'none',
                color: isActive ? '#fff' : '#9ca3af',
                background: isActive ? `${agent.color}22` : 'transparent',
                fontWeight: isActive ? 600 : 400,
                fontSize: '0.9rem',
                transition: 'all 0.15s',
                justifyContent: collapsed ? 'center' : 'flex-start',
              }}
              onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#fff'; }}
              onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#9ca3af'; } }}
            >
              <ItemIcon size={18} color={isActive ? agent.color : undefined} strokeWidth={isActive ? 2.5 : 1.8} />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </div>

      {/* ── Power Tools (CMO / CEO only) ── */}
      {!collapsed && (agent.id === 'cmo' || agent.id === 'ceo') && (
        <div style={{ padding: '12px 10px 0', display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={{ fontSize: '0.63rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#4b5563', padding: '4px 14px 6px' }}>Power Tools</div>
          {[
            { label: 'Competitor Intel', icon: Crosshair, path: '/competitor-analysis' },
            { label: 'Website Audit', icon: Globe, path: '/website-audit' },
            { label: 'Launch Pad', icon: Wand2, path: '/launch-pad' },
          ].map(item => {
            const ItemIcon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <NavLink key={item.label} to={item.path}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '9px 14px', borderRadius: 9, textDecoration: 'none',
                  color: isActive ? '#fff' : '#9ca3af',
                  background: isActive ? `${agent.color}22` : 'transparent',
                  fontWeight: isActive ? 600 : 400, fontSize: '0.85rem',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#fff'; } }}
                onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#9ca3af'; } }}
              >
                <ItemIcon size={16} color={isActive ? agent.color : undefined} strokeWidth={isActive ? 2.5 : 1.8} />
                {item.label}
              </NavLink>
            );
          })}
        </div>
      )}

      {/* ── Capabilities ── */}
      {!collapsed && (
        <div style={{ padding: '12px 14px 0', flex: 1, overflowY: 'auto' }}>
          <div style={{
            fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase',
            letterSpacing: '0.1em', color: '#4b5563', marginBottom: 10,
          }}>
            Capabilities
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {agent.capabilities.map(cap => (
              <button key={cap} onClick={() => navigate(agent.dashboardPath)}
                style={{
                  padding: '5px 10px', borderRadius: 20,
                  background: `${agent.color}14`,
                  border: `1px solid ${agent.color}30`,
                  color: agent.color, fontSize: '0.75rem',
                  fontWeight: 500, cursor: 'pointer', transition: 'all 0.15s',
                  display: 'flex', alignItems: 'center', gap: 5,
                  whiteSpace: 'nowrap',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = `${agent.color}28`; e.currentTarget.style.borderColor = `${agent.color}60`; }}
                onMouseLeave={e => { e.currentTarget.style.background = `${agent.color}14`; e.currentTarget.style.borderColor = `${agent.color}30`; }}
              >
                <Zap size={10} />
                {cap}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Footer ── */}
      <div style={{ padding: '14px 10px', borderTop: '1px solid rgba(255,255,255,0.07)', marginTop: 'auto' }}>
        <button onClick={toggleCollapse} style={{
          width: '100%', display: 'flex', alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'flex-start',
          gap: 8, padding: '8px 10px',
          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 8, color: '#6b7280', fontSize: '0.8rem',
          cursor: 'pointer', transition: 'all 0.15s',
        }}>
          {collapsed ? <ChevronRight size={15} /> : <><ChevronLeft size={15} /> <span>Collapse</span></>}
        </button>
        {!collapsed && (
          <div style={{ marginTop: 10, padding: '10px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: 8, textAlign: 'center' }}>
            <div style={{ fontSize: '0.68rem', color: '#4b5563', marginBottom: 2 }}>AI Executive Assistant</div>
            <div style={{ fontSize: '0.75rem', color: agent.color, fontWeight: 600 }}>Powered by Vultr AI</div>
          </div>
        )}
      </div>
    </aside>
  );
}
