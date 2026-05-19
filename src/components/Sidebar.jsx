import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Megaphone, FileText, CalendarDays,
  Search, TrendingUp, Zap, Settings, Globe, Mic,
  BrainCircuit, BarChart3, Mail, Target, ChevronLeft,
  ChevronRight, Cpu, Activity, Sparkles,
  Crown, DollarSign, Briefcase, Users, PieChart,
  MessageSquare, Telescope, Workflow
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const sections = [
  {
    title: 'Command Center',
    items: [
      { path: '/dashboard',    label: 'Founder Dashboard',  icon: LayoutDashboard },
      { path: '/workflow',     label: 'Workflow Engine',    icon: Workflow,      badge: 'VULTR' },
      { path: '/inbox',        label: 'Agent Inbox',        icon: Mail,          badge: '5' },
      { path: '/collaboration', label: 'War Room',          icon: Users,         badge: 'LIVE' },
      { path: '/onboarding',   label: 'Setup Business',     icon: BrainCircuit,  badge: 'NEW' },
    ],
  },
  {
    title: 'C-Suite Agents',
    items: [
      { path: '/ceo',          label: 'CEO - Strategy',     icon: Crown,         badge: 'EXEC' },
      { path: '/cfo',          label: 'CFO - Finance',      icon: DollarSign,    badge: 'EXEC' },
      { path: '/cso',          label: 'CSO - Sales',        icon: Target,        badge: 'EXEC' },
      { path: '/brand',        label: 'CMO - Marketing',    icon: Megaphone,     badge: 'EXEC' },
    ],
  },
  {
    title: 'Marketing Suite',
    items: [
      { path: '/content',      label: 'Content Factory',    icon: FileText },
      { path: '/seo',          label: 'SEO Command',        icon: Search },
      { path: '/social',       label: 'Social Calendar',    icon: CalendarDays },
      { path: '/campaigns',    label: 'Campaign Builder',   icon: Briefcase },
      { path: '/email',        label: 'Email Sequences',    icon: Mail },
    ],
  },
  {
    title: 'Intelligence',
    items: [
      { path: '/cmo-intelligence', label: 'CMO Intelligence',   icon: Telescope, badge: 'AI' },
      { path: '/analytics',    label: 'Growth Analytics',   icon: BarChart3 },
      { path: '/competitors',  label: 'Competitor Watch',   icon: TrendingUp },
    ],
  },
  {
    title: 'Tools & Setup',
    items: [
      { path: '/voice',        label: 'Voice Command',      icon: Mic },
      { path: '/integrations', label: 'Integrations Hub',   icon: Zap, badge: '14' },
      { path: '/settings',     label: 'Settings',           icon: Settings },
    ],
  },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [tooltip, setTooltip] = useState(null);

  /* persist collapse state */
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

  /* Keyboard shortcut: [ to toggle */
  useEffect(() => {
    function onKey(e) {
      if (e.key === '[' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); toggleCollapse(); }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <aside className={`sidebar${collapsed ? ' collapsed' : ''}`}>
      {/* Brand */}
      <div className="sidebar-brand">
        <div className="brand-mark">
          <Megaphone size={18} color="#fff" strokeWidth={2.5} />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.2 }}
              style={{ overflow: 'hidden', whiteSpace: 'nowrap' }}
            >
              <div className="brand-title">CMO.AI</div>
              <div className="brand-subtitle">AI Marketing OS</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Nav sections */}
      {sections.map(section => (
        <div className="sidebar-section" key={section.title}>
          {!collapsed && (
            <div className="sidebar-section-title">{section.title}</div>
          )}
          <nav className="sidebar-nav">
            {section.items.map(item => {
              const Icon = item.icon;
              return (
                <div key={item.path} style={{ position: 'relative' }}
                  onMouseEnter={() => collapsed && setTooltip(item.label)}
                  onMouseLeave={() => setTooltip(null)}
                >
                  <NavLink
                    to={item.path}
                    end
                    className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon size={16} strokeWidth={1.8} style={{ flexShrink: 0 }} />
                    {!collapsed && (
                      <>
                        <span>{item.label}</span>
                        {item.badge && <span className="nav-badge" data-badge={item.badge}>{item.badge}</span>}
                      </>
                    )}
                  </NavLink>
                  {/* Tooltip when collapsed */}
                  <AnimatePresence>
                    {collapsed && tooltip === item.label && (
                      <motion.div
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -6 }}
                        transition={{ duration: 0.12 }}
                        style={{
                          position: 'absolute', left: 'calc(100% + 10px)',
                          top: '50%', transform: 'translateY(-50%)',
                          background: 'var(--surface-4)',
                          border: '1px solid var(--border-bright)',
                          borderRadius: 'var(--radius-sm)',
                          padding: '6px 12px',
                          fontSize: '0.8rem', fontWeight: 600,
                          color: 'var(--text-primary)',
                          whiteSpace: 'nowrap', zIndex: 100,
                          boxShadow: 'var(--shadow-md)',
                          pointerEvents: 'none',
                        }}
                      >
                        {item.label}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </nav>
        </div>
      ))}

      {/* Footer */}
      <div className="sidebar-footer">
        {/* Collapse toggle */}
        <button className="sidebar-collapse-btn" onClick={toggleCollapse} title="Toggle sidebar [⌘[]">
          {collapsed
            ? <ChevronRight size={14} />
            : <><ChevronLeft size={14} /><span>Collapse</span></>
          }
        </button>

        {/* Live agent status */}
        <div className="sidebar-agent-card">
          <div className="agent-pulse">
            <div className="pulse-dot" />
            <span className="agent-label">
              {collapsed ? '' : '5 C-Suite Agents Active'}
            </span>
          </div>
          {!collapsed && (
            <div className="agent-status">Your AI Co-Founders</div>
          )}
          {!collapsed && (
            <div style={{ marginTop: 10, display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4 }}>
              {[
                { icon: Crown,      color: '#8b5cf6', label: 'CEO' },
                { icon: DollarSign, color: '#10b981', label: 'CFO' },
                { icon: Target,     color: '#f59e0b', label: 'CSO' },
                { icon: Megaphone,  color: '#3b82f6', label: 'CMO' },
                { icon: Cpu,        color: '#ec4899', label: 'AI' },
              ].map(({ icon: Icon, color, label }) => (
                <div key={label} title={label} style={{
                  padding: '6px 0', borderRadius: 6,
                  background: `${color}14`,
                  border: `1px solid ${color}28`,
                  display: 'grid', placeItems: 'center',
                }}>
                  <Icon size={10} color={color} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
