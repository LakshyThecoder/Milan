/**
 * Executive Sidebar - Context-Aware C-Suite Navigation
 * 
 * Each C-Suite officer gets their own specialized sidebar:
 * - CEO: Strategic overview, all officers, war room
 * - CFO: Financial tools, reports, forecasts
 * - CSO: Pipeline, deals, CRM, sales tools
 * - CMO: Marketing, content, campaigns, analytics
 * - CTO: Infrastructure, deployments, security, tech stack
 */

import React, { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  // CEO
  Crown, Target, Globe, TrendingUp, Users, Zap,
  // CFO
  DollarSign, Wallet, PieChart, BarChart3, Receipt, CreditCard,
  // CSO
  Target as TargetIcon, Briefcase, Phone, Mail, MessageSquare, Award,
  // CMO
  Megaphone, FileText, Search, CalendarDays, Mail as MailIcon,
  // CTO
  Cpu, Code, Shield, Activity, Server, GitBranch,
  // Common
  ChevronLeft, ChevronRight, Sparkles, ArrowLeft, LayoutDashboard
} from 'lucide-react';

// Sidebar configurations for each executive
const EXECUTIVE_SIDEbars = {
  ceo: {
    title: 'CEO Office',
    subtitle: 'Strategic Command',
    color: '#FFD700',
    icon: Crown,
    sections: [
      {
        title: 'Command Center',
        items: [
          { path: '/ceo', label: 'Executive Dashboard', icon: LayoutDashboard },
          { path: '/war-room', label: 'War Room', icon: Users, badge: 'LIVE' },
          { path: '/onboarding', label: 'Business Setup', icon: Sparkles },
        ]
      },
      {
        title: 'C-Suite Officers',
        items: [
          { path: '/cfo', label: 'CFO - Finance', icon: DollarSign, badge: '$' },
          { path: '/cso', label: 'CSO - Sales', icon: TargetIcon, badge: '47' },
          { path: '/brand', label: 'CMO - Marketing', icon: Megaphone, badge: '3.2K' },
          { path: '/cto', label: 'CTO - Technology', icon: Cpu, badge: '99.9%' },
        ]
      },
      {
        title: 'Strategy',
        items: [
          { path: '/workflow', label: 'AI Workflows', icon: Zap },
          { path: '/analytics', label: 'Growth Analytics', icon: TrendingUp },
          { path: '/competitors', label: 'Competitor Intel', icon: Globe },
        ]
      }
    ]
  },
  
  cfo: {
    title: 'CFO Office',
    subtitle: 'Financial Control',
    color: '#00D4AA',
    icon: DollarSign,
    sections: [
      {
        title: 'Financial Overview',
        items: [
          { path: '/cfo', label: 'Finance Dashboard', icon: LayoutDashboard },
          { path: '/cfo/cash-flow', label: 'Cash Flow', icon: Wallet },
          { path: '/cfo/runway', label: 'Runway Analysis', icon: TrendingUp },
          { path: '/cfo/forecast', label: 'Forecasts', icon: BarChart3 },
        ]
      },
      {
        title: 'Reports',
        items: [
          { path: '/cfo/pnl', label: 'P&L Statement', icon: Receipt },
          { path: '/cfo/budget', label: 'Budget vs Actual', icon: PieChart },
          { path: '/cfo/unit-economics', label: 'Unit Economics', icon: CreditCard },
        ]
      },
      {
        title: 'Back to CEO',
        items: [
          { path: '/ceo', label: 'CEO Dashboard', icon: Crown },
        ]
      }
    ]
  },
  
  cso: {
    title: 'CSO Office',
    subtitle: 'Revenue Command',
    color: '#FF6B6B',
    icon: TargetIcon,
    sections: [
      {
        title: 'Sales Command',
        items: [
          { path: '/cso', label: 'Sales Dashboard', icon: LayoutDashboard },
          { path: '/cso/pipeline', label: 'Pipeline', icon: TrendingUp, badge: '$1.8M' },
          { path: '/cso/deals', label: 'Active Deals', icon: Briefcase, badge: '47' },
          { path: '/cso/forecast', label: 'Forecast', icon: BarChart3 },
        ]
      },
      {
        title: 'Engagement',
        items: [
          { path: '/cso/leads', label: 'Lead Queue', icon: Users, badge: '156' },
          { path: '/cso/calls', label: 'Call Log', icon: Phone },
          { path: '/cso/email', label: 'Email Sequences', icon: Mail },
          { path: '/cso/chat', label: 'Live Chat', icon: MessageSquare },
        ]
      },
      {
        title: 'Performance',
        items: [
          { path: '/cso/leaderboard', label: 'Leaderboard', icon: Award },
        ]
      },
      {
        title: 'Back to CEO',
        items: [
          { path: '/ceo', label: 'CEO Dashboard', icon: Crown },
        ]
      }
    ]
  },
  
  cmo: {
    title: 'CMO Office',
    subtitle: 'Growth Engine',
    color: '#635BFF',
    icon: Megaphone,
    sections: [
      {
        title: 'Marketing Command',
        items: [
          { path: '/brand', label: 'Marketing Dashboard', icon: LayoutDashboard },
          { path: '/cmo-intelligence', label: 'Intelligence Hub', icon: Sparkles },
          { path: '/campaigns', label: 'Campaigns', icon: Megaphone, badge: '6' },
          { path: '/analytics', label: 'Analytics', icon: BarChart3 },
        ]
      },
      {
        title: 'Content',
        items: [
          { path: '/content', label: 'Content Factory', icon: FileText },
          { path: '/social', label: 'Social Calendar', icon: CalendarDays },
          { path: '/seo', label: 'SEO Command', icon: Search },
          { path: '/email', label: 'Email Studio', icon: MailIcon },
        ]
      },
      {
        title: 'Back to CEO',
        items: [
          { path: '/ceo', label: 'CEO Dashboard', icon: Crown },
        ]
      }
    ]
  },
  
  cto: {
    title: 'CTO Office',
    subtitle: 'Technology Stack',
    color: '#00A3E0',
    icon: Cpu,
    sections: [
      {
        title: 'Tech Operations',
        items: [
          { path: '/cto', label: 'Tech Dashboard', icon: LayoutDashboard },
          { path: '/cto/monitoring', label: 'Monitoring', icon: Activity, badge: '99.9%' },
          { path: '/cto/deployments', label: 'Deployments', icon: GitBranch },
          { path: '/cto/infrastructure', label: 'Infrastructure', icon: Server },
        ]
      },
      {
        title: 'Development',
        items: [
          { path: '/cto/code', label: 'Code Quality', icon: Code },
          { path: '/cto/security', label: 'Security Posture', icon: Shield, badge: 'A+' },
          { path: '/cto/tech-debt', label: 'Tech Debt', icon: Activity },
        ]
      },
      {
        title: 'Back to CEO',
        items: [
          { path: '/ceo', label: 'CEO Dashboard', icon: Crown },
        ]
      }
    ]
  }
};

// Default sidebar for non-executive pages
const DEFAULT_SIDEBAR = {
  title: 'ApexOS',
  subtitle: 'AI C-Suite',
  color: '#635BFF',
  icon: Sparkles,
  sections: [
    {
      title: 'Navigation',
      items: [
        { path: '/ceo', label: 'CEO Dashboard', icon: Crown },
        { path: '/cfo', label: 'CFO Office', icon: DollarSign },
        { path: '/cso', label: 'CSO Office', icon: TargetIcon },
        { path: '/brand', label: 'CMO Office', icon: Megaphone },
        { path: '/cto', label: 'CTO Office', icon: Cpu },
      ]
    }
  ]
};

export default function ExecutiveSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [tooltip, setTooltip] = useState(null);
  
  // Determine which executive sidebar to show
  const path = location.pathname;
  let config = DEFAULT_SIDEBAR;
  
  if (path.startsWith('/ceo')) config = EXECUTIVE_SIDEbars.ceo;
  else if (path.startsWith('/cfo')) config = EXECUTIVE_SIDEbars.cfo;
  else if (path.startsWith('/cso')) config = EXECUTIVE_SIDEbars.cso;
  else if (path.startsWith('/brand') || path.startsWith('/cmo')) config = EXECUTIVE_SIDEbars.cmo;
  else if (path.startsWith('/cto')) config = EXECUTIVE_SIDEbars.cto;
  
  const Icon = config.icon;
  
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

  return (
    <aside className={`sidebar${collapsed ? ' collapsed' : ''}`} style={{
      background: '#0A0F1C',
      borderRight: '1px solid rgba(255,255,255,0.08)',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      width: collapsed ? '64px' : '240px',
      transition: 'width 0.3s ease',
      position: 'fixed',
      left: 0,
      top: 0,
      zIndex: 100
    }}>
      {/* Brand Header */}
      <div style={{
        padding: '20px 16px',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div style={{
          width: 40, height: 40, borderRadius: '10px',
          background: config.color,
          display: 'grid', placeItems: 'center',
          flexShrink: 0
        }}>
          <Icon size={20} color="white" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.2 }}
              style={{ overflow: 'hidden' }}
            >
              <div style={{ fontSize: '1rem', fontWeight: 700, color: '#F5F7FA' }}>
                {config.title}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#7D8794' }}>
                {config.subtitle}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 12px' }}>
        {config.sections.map((section, idx) => (
          <div key={idx} style={{ marginBottom: '24px' }}>
            {!collapsed && (
              <div style={{
                fontSize: '0.65rem',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: '#7D8794',
                padding: '0 12px 8px',
                borderBottom: '1px solid rgba(255,255,255,0.05)',
                marginBottom: '8px'
              }}>
                {section.title}
              </div>
            )}
            <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {section.items.map(item => {
                const ItemIcon = item.icon;
                const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
                
                return (
                  <div key={item.path} style={{ position: 'relative' }}
                    onMouseEnter={() => collapsed && setTooltip(item.label)}
                    onMouseLeave={() => setTooltip(null)}
                  >
                    <NavLink
                      to={item.path}
                      end
                      style={({ isActive }) => ({
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: collapsed ? '10px' : '10px 12px',
                        borderRadius: '8px',
                        textDecoration: 'none',
                        color: isActive ? '#F5F7FA' : '#7D8794',
                        background: isActive ? `${config.color}20` : 'transparent',
                        border: isActive ? `1px solid ${config.color}40` : '1px solid transparent',
                        transition: 'all 0.2s',
                        justifyContent: collapsed ? 'center' : 'flex-start'
                      })}
                    >
                      <ItemIcon size={18} strokeWidth={isActive ? 2.5 : 2} />
                      {!collapsed && (
                        <>
                          <span style={{ fontSize: '0.875rem', fontWeight: 500, flex: 1 }}>
                            {item.label}
                          </span>
                          {item.badge && (
                            <span style={{
                              padding: '2px 6px',
                              borderRadius: '4px',
                              background: config.color,
                              color: 'white',
                              fontSize: '0.65rem',
                              fontWeight: 600
                            }}>
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </NavLink>
                    
                    {/* Tooltip */}
                    <AnimatePresence>
                      {collapsed && tooltip === item.label && (
                        <motion.div
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          style={{
                            position: 'absolute',
                            left: 'calc(100% + 10px)',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            background: '#1a1f2e',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '6px',
                            padding: '6px 12px',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            color: '#F5F7FA',
                            whiteSpace: 'nowrap',
                            zIndex: 1000,
                            boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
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
      </div>

      {/* Footer */}
      <div style={{
        padding: '16px 12px',
        borderTop: '1px solid rgba(255,255,255,0.08)'
      }}>
        <button
          onClick={toggleCollapse}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'flex-start',
            gap: '8px',
            padding: '8px',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '6px',
            color: '#7D8794',
            fontSize: '0.8rem',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          {collapsed ? <ChevronRight size={16} /> : <><ChevronLeft size={16} /> <span>Collapse</span></>}
        </button>
        
        {!collapsed && (
          <div style={{
            marginTop: '12px',
            padding: '12px',
            background: 'rgba(255,255,255,0.03)',
            borderRadius: '8px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '0.7rem', color: '#7D8794', marginBottom: '4px' }}>
              AI Executive Assistant
            </div>
            <div style={{ fontSize: '0.75rem', color: config.color, fontWeight: 600 }}>
              Powered by Vultr AI
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
