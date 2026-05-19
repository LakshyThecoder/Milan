/**
 * CEO Master Dashboard - Executive Command Center
 * 
 * The central hub that aggregates all C-Suite officer data.
 * Each officer runs autonomously and reports up to the CEO.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Crown, DollarSign, Target, Megaphone, Cpu,
  TrendingUp, TrendingDown, AlertCircle, CheckCircle,
  ArrowRight, Zap, Users, BarChart3, Activity,
  Clock, MessageSquare, Bell, Briefcase, PieChart,
  ChevronRight, RefreshCw, Plus
} from 'lucide-react';

// Mock executive data - will be replaced with API calls
const EXECUTIVE_DATA = {
  cfo: {
    status: 'healthy',
    metrics: {
      arr: '$2.4M',
      arrGrowth: '+23%',
      runway: '14 months',
      burnRate: '$58K/mo',
      cash: '$812K',
      mrr: '$198K'
    },
    alerts: [
      { type: 'success', message: 'Cash flow positive this month', time: '2h ago' },
      { type: 'warning', message: 'Q2 forecast needs review', time: '1d ago' }
    ],
    tasks: 8
  },
  cso: {
    status: 'active',
    metrics: {
      pipeline: '$1.8M',
      deals: 47,
      winRate: '34%',
      avgDeal: '$45K',
      leads: 156,
      forecast: '$380K'
    },
    alerts: [
      { type: 'success', message: 'Enterprise deal closing Friday', time: '1h ago' },
      { type: 'info', message: '3 hot leads need follow-up', time: '4h ago' }
    ],
    tasks: 12
  },
  cmo: {
    status: 'active',
    metrics: {
      leads: '3.2K',
      leadGrowth: '+45%',
      conversion: '24%',
      impressions: '1.2M',
      engagement: '8.4%',
      campaigns: 6
    },
    alerts: [
      { type: 'success', message: 'Campaign exceeded targets by 40%', time: '30m ago' },
      { type: 'info', message: 'New competitor campaign detected', time: '2h ago' }
    ],
    tasks: 15
  },
  cto: {
    status: 'healthy',
    metrics: {
      uptime: '99.9%',
      responseTime: '45ms',
      deployments: 12,
      bugs: 3,
      critical: 0,
      security: 'A+'
    },
    alerts: [
      { type: 'success', message: 'Zero critical incidents this week', time: '5h ago' }
    ],
    tasks: 6
  }
};

const COMPANY_HEALTH = {
  overall: 'excellent',
  score: 94,
  revenue: { current: '$2.4M', target: '$3M', progress: 80 },
  growth: { current: '23%', target: '30%', progress: 77 },
  runway: { months: 14, status: 'safe' }
};

const RECENT_REPORTS = [
  { officer: 'cfo', title: 'Monthly Financial Report', summary: 'Cash flow positive. Runway extended.', time: '3h ago', priority: 'normal' },
  { officer: 'cso', title: 'Pipeline Alert: 3 Enterprise Deals', summary: '$250K total value in final stages.', time: '1h ago', priority: 'high' },
  { officer: 'cmo', title: 'Marketing Campaign Results', summary: '340 qualified leads, 40% above target.', time: '30m ago', priority: 'normal' },
  { officer: 'cto', title: 'Infrastructure Performance', summary: '99.9% uptime. Zero security incidents.', time: '5h ago', priority: 'low' }
];

const OFFICER_CONFIG = {
  cfo: { title: 'Chief Financial Officer', icon: DollarSign, color: '#00D4AA', bg: 'from-emerald-500/20 to-teal-500/10' },
  cso: { title: 'Chief Sales Officer', icon: Target, color: '#FF6B6B', bg: 'from-red-500/20 to-pink-500/10' },
  cmo: { title: 'Chief Marketing Officer', icon: Megaphone, color: '#635BFF', bg: 'from-violet-500/20 to-purple-500/10' },
  cto: { title: 'Chief Technology Officer', icon: Cpu, color: '#00A3E0', bg: 'from-sky-500/20 to-cyan-500/10' }
};

export default function CEOMaster() {
  const navigate = useNavigate();
  const [selectedOfficer, setSelectedOfficer] = useState(null);
  const [showWarRoom, setShowWarRoom] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleOfficerClick = (officer) => {
    navigate(`/${officer}`);
  };

  const handleWarRoom = () => {
    navigate('/war-room');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0A0F1C', color: '#F5F7FA', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* Header */}
      <header style={{ padding: '24px 32px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: 48, height: 48, borderRadius: '12px',
              background: 'linear-gradient(135deg, #FFD700, #FFA500)',
              display: 'grid', placeItems: 'center'
            }}>
              <Crown size={24} color="#1a1a2e" />
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700 }}>CEO Dashboard</h1>
              <p style={{ margin: 0, fontSize: '0.875rem', color: '#7D8794' }}>Executive Command Center</p>
            </div>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleRefresh}
              style={{
                padding: '10px 16px', borderRadius: '8px',
                background: 'rgba(255,255,255,0.1)', border: 'none', color: '#F5F7FA',
                display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer'
              }}
            >
              <RefreshCw size={16} style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
              Refresh
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleWarRoom}
              style={{
                padding: '12px 24px', borderRadius: '10px',
                background: 'linear-gradient(135deg, #635BFF, #8B5CF6)', border: 'none', color: 'white',
                fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer'
              }}
            >
              <Zap size={18} />
              War Room
            </motion.button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ padding: '32px' }}>
        {/* Company Health Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            background: 'linear-gradient(135deg, rgba(99,91,255,0.15), rgba(139,92,246,0.1))',
            borderRadius: '16px', padding: '24px', marginBottom: '32px',
            border: '1px solid rgba(99,91,255,0.3)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Activity size={24} color="#635BFF" />
              <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>Company Health</h2>
            </div>
            <div style={{
              padding: '6px 12px', borderRadius: '20px',
              background: COMPANY_HEALTH.overall === 'excellent' ? 'rgba(0,212,170,0.2)' : 'rgba(255,107,107,0.2)',
              color: COMPANY_HEALTH.overall === 'excellent' ? '#00D4AA' : '#FF6B6B',
              fontSize: '0.875rem', fontWeight: 600
            }}>
              {COMPANY_HEALTH.overall === 'excellent' ? '✓ Excellent' : '⚠ Needs Attention'}
            </div>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px' }}>
            <div>
              <p style={{ margin: '0 0 8px', fontSize: '0.875rem', color: '#7D8794' }}>Health Score</p>
              <p style={{ margin: 0, fontSize: '2rem', fontWeight: 700, color: '#00D4AA' }}>{COMPANY_HEALTH.score}/100</p>
            </div>
            <div>
              <p style={{ margin: '0 0 8px', fontSize: '0.875rem', color: '#7D8794' }}>Revenue Progress</p>
              <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 600 }}>{COMPANY_HEALTH.revenue.progress}%</p>
              <p style={{ margin: '4px 0 0', fontSize: '0.75rem', color: '#7D8794' }}>of ${COMPANY_HEALTH.revenue.target} goal</p>
            </div>
            <div>
              <p style={{ margin: '0 0 8px', fontSize: '0.875rem', color: '#7D8794' }}>Growth Rate</p>
              <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 600, color: '#00D4AA' }}>{COMPANY_HEALTH.growth.current}</p>
            </div>
            <div>
              <p style={{ margin: '0 0 8px', fontSize: '0.875rem', color: '#7D8794' }}>Runway</p>
              <p style={{ margin: 0, fontSize: '1.5rem', fontWeight: 600 }}>{COMPANY_HEALTH.runway.months} months</p>
            </div>
          </div>
        </motion.div>

        {/* Executive Cards Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '24px', marginBottom: '32px' }}>
          {Object.entries(EXECUTIVE_DATA).map(([key, data], index) => {
            const config = OFFICER_CONFIG[key];
            const Icon = config.icon;
            
            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => handleOfficerClick(key)}
                whileHover={{ scale: 1.02, cursor: 'pointer' }}
                style={{
                  background: `linear-gradient(135deg, ${config.color}15, ${config.color}05)`,
                  borderRadius: '16px', padding: '24px',
                  border: `1px solid ${config.color}30`,
                  position: 'relative', overflow: 'hidden'
                }}
              >
                {/* Officer Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: '10px',
                      background: config.color, display: 'grid', placeItems: 'center'
                    }}>
                      <Icon size={22} color="white" />
                    </div>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 600, textTransform: 'uppercase' }}>{key}</h3>
                      <p style={{ margin: 0, fontSize: '0.75rem', color: '#7D8794' }}>{config.title}</p>
                    </div>
                  </div>
                  <div style={{
                    padding: '4px 10px', borderRadius: '12px',
                    background: data.status === 'healthy' ? 'rgba(0,212,170,0.2)' : 'rgba(99,91,255,0.2)',
                    color: data.status === 'healthy' ? '#00D4AA' : '#635BFF',
                    fontSize: '0.75rem', fontWeight: 600
                  }}>
                    {data.status === 'healthy' ? '✓ Healthy' : '● Active'}
                  </div>
                </div>

                {/* Key Metrics */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '20px' }}>
                  {Object.entries(data.metrics).slice(0, 3).map(([metric, value]) => (
                    <div key={metric}>
                      <p style={{ margin: '0 0 4px', fontSize: '0.75rem', color: '#7D8794', textTransform: 'capitalize' }}>
                        {metric.replace(/([A-Z])/g, ' $1').trim()}
                      </p>
                      <p style={{ margin: 0, fontSize: '1.125rem', fontWeight: 600, color: config.color }}>
                        {value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Alerts Preview */}
                {data.alerts.slice(0, 2).map((alert, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    padding: '8px 12px', borderRadius: '8px',
                    background: alert.type === 'success' ? 'rgba(0,212,170,0.1)' : 
                               alert.type === 'warning' ? 'rgba(255,171,0,0.1)' : 'rgba(99,91,255,0.1)',
                    marginBottom: '8px'
                  }}>
                    {alert.type === 'success' && <CheckCircle size={14} color="#00D4AA" />}
                    {alert.type === 'warning' && <AlertCircle size={14} color="#FFAB00" />}
                    {alert.type === 'info' && <Bell size={14} color="#635BFF" />}
                    <span style={{ fontSize: '0.8rem', color: '#F5F7FA' }}>{alert.message}</span>
                    <span style={{ fontSize: '0.7rem', color: '#7D8794', marginLeft: 'auto' }}>{alert.time}</span>
                  </div>
                ))}

                {/* Action Button */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Briefcase size={14} color="#7D8794" />
                    <span style={{ fontSize: '0.8rem', color: '#7D8794' }}>{data.tasks} active tasks</span>
                  </div>
                  <motion.div
                    whileHover={{ x: 4 }}
                    style={{ display: 'flex', alignItems: 'center', gap: '4px', color: config.color, fontSize: '0.875rem', fontWeight: 600 }}
                  >
                    View Dashboard <ChevronRight size={16} />
                  </motion.div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Recent Executive Reports */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          style={{
            background: 'rgba(255,255,255,0.03)', borderRadius: '16px', padding: '24px',
            border: '1px solid rgba(255,255,255,0.1)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <MessageSquare size={20} color="#635BFF" />
              <h2 style={{ margin: 0, fontSize: '1.125rem', fontWeight: 600 }}>Recent Executive Reports</h2>
            </div>
            <span style={{ fontSize: '0.875rem', color: '#7D8794' }}>Auto-generated by AI</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {RECENT_REPORTS.map((report, index) => {
              const config = OFFICER_CONFIG[report.officer];
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '16px',
                    padding: '16px', borderRadius: '12px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.05)'
                  }}
                >
                  <div style={{
                    width: 36, height: 36, borderRadius: '8px',
                    background: config.color, display: 'grid', placeItems: 'center'
                  }}>
                    <config.icon size={18} color="white" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{report.title}</span>
                      {report.priority === 'high' && (
                        <span style={{ padding: '2px 6px', borderRadius: '4px', background: 'rgba(255,107,107,0.2)', color: '#FF6B6B', fontSize: '0.65rem', fontWeight: 600 }}>HIGH</span>
                      )}
                    </div>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#7D8794' }}>{report.summary}</p>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: '#7D8794' }}>{report.time}</span>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </main>
    </div>
  );
}
