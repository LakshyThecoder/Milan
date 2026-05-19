import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search, Bell, Mic, Plus, Zap, X, LayoutDashboard, FileText,
  CalendarDays, Globe, Target, BarChart3, Settings, TrendingUp,
  Command, ChevronRight, CheckCircle2, AlertTriangle, Sparkles, User
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const pageTitles = {
  '/dashboard':    'CMO Dashboard',
  '/onboarding':   'Business Setup',
  '/brand':        'Brand Intelligence',
  '/content':      'Content Factory',
  '/seo':          'SEO Command',
  '/social':       'Social Calendar',
  '/campaigns':    'Campaign Builder',
  '/email':        'Email Sequences',
  '/analytics':    'Growth Analytics',
  '/competitors':  'Competitor Watch',
  '/voice':        'Voice Command',
  '/integrations': 'Integrations',
  '/settings':     'Settings',
};

const CMD_ITEMS = [
  { group: 'Navigate', label: 'CMO Dashboard',      path: '/dashboard',    icon: LayoutDashboard, shortcut: 'G D' },
  { group: 'Navigate', label: 'Content Factory',    path: '/content',      icon: FileText,        shortcut: 'G C' },
  { group: 'Navigate', label: 'Social Calendar',    path: '/social',       icon: CalendarDays,    shortcut: 'G S' },
  { group: 'Navigate', label: 'Brand Intelligence', path: '/brand',        icon: Globe },
  { group: 'Navigate', label: 'Campaign Builder',   path: '/campaigns',    icon: Target },
  { group: 'Navigate', label: 'Growth Analytics',   path: '/analytics',    icon: BarChart3 },
  { group: 'Navigate', label: 'Settings',           path: '/settings',     icon: Settings },
  { group: 'Actions',  label: 'Generate blog post', path: '/content',      icon: Zap },
  { group: 'Actions',  label: 'Run SEO audit',      path: '/seo',          icon: Search },
  { group: 'Actions',  label: 'Analyze competitors',path: '/competitors',  icon: TrendingUp },
  { group: 'Actions',  label: 'New voice command',  path: '/voice',        icon: Mic },
];

const NOTIFICATIONS = [
  { id: 1, icon: CheckCircle2, color: '#10b981', bg: 'rgba(16,185,129,0.12)', title: 'Content generated', desc: '3 LinkedIn posts ready for review', time: '2m ago', unread: true },
  { id: 2, icon: Sparkles,     color: '#3b82f6', bg: 'rgba(59,130,246,0.12)', title: 'SEO alert', desc: 'Keyword "ai crm" jumped to position #7', time: '18m ago', unread: true },
  { id: 3, icon: AlertTriangle,color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', title: 'Competitor activity', desc: 'HubSpot published 3 new posts', time: '1h ago', unread: true },
  { id: 4, icon: CheckCircle2, color: '#8b5cf6', bg: 'rgba(139,92,246,0.12)', title: 'Campaign report ready', desc: 'Google Ads weekly performance summary', time: '4h ago', unread: false },
  { id: 5, icon: Sparkles,     color: '#06b6d4', bg: 'rgba(6,182,212,0.12)',  title: 'AI weekly digest', desc: 'Your marketing report for the week is ready', time: 'Yesterday', unread: false },
];

export default function Topbar() {
  const location  = useLocation();
  const navigate  = useNavigate();
  const title     = pageTitles[location.pathname] || 'CMO.AI';
  const isDemo    = localStorage.getItem('demo-mode') === 'true';
  const user      = (() => { try { return JSON.parse(localStorage.getItem('user') || '{}'); } catch { return {}; } })();
  const initials  = user.name ? user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : 'AG';

  const [cmdOpen,   setCmdOpen]   = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [query,     setQuery]     = useState('');
  const [focused,   setFocused]   = useState(0);
  const [notifs,    setNotifs]    = useState(NOTIFICATIONS);
  const inputRef = useRef(null);
  const unreadCount = notifs.filter(n => n.unread).length;

  /* ── Cmd+K to open palette ── */
  useEffect(() => {
    function onKey(e) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setCmdOpen(v => !v); setQuery(''); setFocused(0); }
      if (e.key === 'Escape') { setCmdOpen(false); setNotifOpen(false); }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  /* Auto-focus input */
  useEffect(() => { if (cmdOpen) setTimeout(() => inputRef.current?.focus(), 50); }, [cmdOpen]);

  const filtered = CMD_ITEMS.filter(i =>
    !query || i.label.toLowerCase().includes(query.toLowerCase()) || i.group.toLowerCase().includes(query.toLowerCase())
  );

  /* Arrow key nav */
  useEffect(() => {
    if (!cmdOpen) return;
    function onArrow(e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setFocused(v => Math.min(v + 1, filtered.length - 1)); }
      if (e.key === 'ArrowUp')   { e.preventDefault(); setFocused(v => Math.max(v - 1, 0)); }
      if (e.key === 'Enter' && filtered[focused]) { navigate(filtered[focused].path); setCmdOpen(false); }
    }
    window.addEventListener('keydown', onArrow);
    return () => window.removeEventListener('keydown', onArrow);
  }, [cmdOpen, filtered, focused, navigate]);

  function markAllRead() { setNotifs(prev => prev.map(n => ({ ...n, unread: false }))); }

  /* Group filtered items */
  const groups = [...new Set(filtered.map(i => i.group))];

  return (
    <>
      <div className="topbar">
        <div className="topbar-left">
          {/* Live / Demo badge */}
          {isDemo ? (
            <div className="topbar-badge" style={{ background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)', color: '#c4b5fd' }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#8b5cf6', display: 'inline-block', animation: 'pulse-ring 2s infinite' }} />
              DEMO MODE
            </div>
          ) : (
            <div className="topbar-badge">
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent-emerald)', display: 'inline-block', animation: 'pulse-ring 2s infinite' }} />
              AI Active
            </div>
          )}

          {/* Page title */}
          <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
            {title}
          </span>

          {/* Cmd+K search trigger */}
          <button
            className="topbar-search"
            onClick={() => { setCmdOpen(true); setQuery(''); }}
            style={{ cursor: 'text', maxWidth: 360 }}
          >
            <Search size={14} color="var(--text-muted)" />
            <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem', flex: 1, textAlign: 'left' }}>
              Ask anything or navigate...
            </span>
            <span className="topbar-kbd">⌘K</span>
          </button>
        </div>

        <div className="topbar-right">
          <Link to="/voice" className="topbar-icon-btn" title="Voice Command (V)">
            <Mic size={16} />
          </Link>

          <button
            className="topbar-icon-btn"
            onClick={() => { setNotifOpen(v => !v); setCmdOpen(false); }}
            title="Notifications"
          >
            <Bell size={16} />
            {unreadCount > 0 && <span className="notif-dot" />}
          </button>

          <Link to="/campaigns" className="btn btn-primary btn-sm" style={{ gap: 6 }}>
            <Plus size={13} strokeWidth={2.5} />
            New Campaign
          </Link>

          <div
            className="profile-pill"
            style={{ cursor: 'pointer', fontSize: '0.72rem', letterSpacing: '0.05em', background: isDemo ? 'rgba(139,92,246,0.2)' : undefined }}
            title={user.name || 'Your profile'}
          >
            {initials}
          </div>
        </div>
      </div>

      {/* ── Command Palette ── */}
      <AnimatePresence>
        {cmdOpen && (
          <motion.div
            className="cmd-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={e => e.target === e.currentTarget && setCmdOpen(false)}
          >
            <motion.div
              className="cmd-box"
              initial={{ opacity: 0, scale: 0.96, y: -12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -12 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="cmd-input-row">
                <Search size={16} color="var(--text-muted)" />
                <input
                  ref={inputRef}
                  className="cmd-input"
                  placeholder="Search pages, actions, agents..."
                  value={query}
                  onChange={e => { setQuery(e.target.value); setFocused(0); }}
                />
                <button className="btn btn-ghost btn-icon" onClick={() => setCmdOpen(false)} style={{ padding: 4 }}>
                  <X size={14} />
                </button>
              </div>

              <div className="cmd-results">
                {groups.map(group => (
                  <div key={group}>
                    <div className="cmd-group-label">{group}</div>
                    {filtered.filter(i => i.group === group).map((item, idx) => {
                      const Icon = item.icon;
                      const globalIdx = filtered.indexOf(item);
                      return (
                        <div
                          key={item.label}
                          className={`cmd-item${globalIdx === focused ? ' focused' : ''}`}
                          onMouseEnter={() => setFocused(globalIdx)}
                          onClick={() => { navigate(item.path); setCmdOpen(false); }}
                        >
                          <div className="cmd-item-icon">
                            <Icon size={14} color="var(--text-secondary)" />
                          </div>
                          {item.label}
                          {item.shortcut && <kbd>{item.shortcut}</kbd>}
                          <ChevronRight size={13} color="var(--text-dim)" style={{ marginLeft: item.shortcut ? 0 : 'auto' }} />
                        </div>
                      );
                    })}
                  </div>
                ))}
                {filtered.length === 0 && (
                  <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    No results for "{query}"
                  </div>
                )}
              </div>

              <div className="cmd-footer">
                <span className="cmd-footer-hint"><kbd>↑↓</kbd> navigate</span>
                <span className="cmd-footer-hint"><kbd>↵</kbd> open</span>
                <span className="cmd-footer-hint"><kbd>Esc</kbd> close</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Notifications Drawer ── */}
      <AnimatePresence>
        {notifOpen && (
          <>
            <motion.div
              style={{ position: 'fixed', inset: 0, zIndex: 49 }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setNotifOpen(false)}
            />
            <motion.div
              className="notif-drawer"
              initial={{ opacity: 0, scale: 0.95, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="notif-header">
                <span>Notifications</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      style={{ fontSize: '0.75rem', color: 'var(--accent-blue)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
                    >
                      Mark all read
                    </button>
                  )}
                  <button className="btn btn-ghost btn-icon" onClick={() => setNotifOpen(false)} style={{ padding: 4 }}>
                    <X size={14} />
                  </button>
                </div>
              </div>
              <div className="notif-list">
                {notifs.map(n => {
                  const Icon = n.icon;
                  return (
                    <div
                      key={n.id}
                      className={`notif-item${n.unread ? ' unread' : ''}`}
                      onClick={() => setNotifs(prev => prev.map(x => x.id === n.id ? { ...x, unread: false } : x))}
                    >
                      <div className="notif-icon" style={{ background: n.bg }}>
                        <Icon size={15} color={n.color} />
                      </div>
                      <div className="notif-text">
                        <div className="notif-title">{n.title}</div>
                        <div className="notif-desc">{n.desc}</div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4, flexShrink: 0 }}>
                        <span className="notif-time">{n.time}</span>
                        {n.unread && <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--accent-blue)', display: 'block' }} />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
