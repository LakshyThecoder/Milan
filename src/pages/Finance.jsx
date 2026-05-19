import React from 'react';
import { motion } from 'framer-motion';
import Icon from '../components/Icon';

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35 } },
  exit: { opacity: 0, y: -20 }
};

export default function Finance() {
  const stats = [
    { label: 'Cash Balance', value: '$142,500', icon: 'wallet', color: '0EA5E9' },
    { label: 'Burn Rate', value: '$12,400/mo', icon: 'fire', color: 'F59E0B' },
    { label: 'Runway', value: '11.4 Months', icon: 'time', color: '10B981' },
    { label: 'MRR', value: '$14,200', icon: 'chart', color: '8B5CF6' }
  ];

  const insights = [
    { title: 'Cost optimization', detail: 'Identified $450/mo in unused SaaS subscriptions.' },
    { title: 'Cash flow alert', detail: 'Annual insurance premium of $12,000 due next week.' },
    { title: 'Revenue drift', detail: 'Marketing pipeline is pacing 18% above forecast.' }
  ];

  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="page-shell">
      <div className="page-header">
        <div className="page-title">
          <p className="eyebrow">Financials</p>
          <h1 className="heading-display">CFO insights for runway, spend, and cash health</h1>
          <p className="lead-copy">Financial operations dashboard tailored for the executive team and AI-driven finance agents.</p>
        </div>
        <button className="button button-primary">Run forecast</button>
      </div>

      <div className="stats-grid">
        {stats.map((item, index) => (
          <div className="kpi-card" key={index}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <div>
                <h3>{item.label}</h3>
                <div className="metric">{item.value}</div>
              </div>
              <div style={{ width: 48, height: 48, borderRadius: 16, display: 'grid', placeItems: 'center', background: `#${item.color}15` }}>
                <Icon name={item.icon} size={22} color={item.color} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="charts">
        <div className="chart-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <h2>Cash versus spend</h2>
              <p style={{ color: 'var(--text-secondary)' }}>Monitor actual spend and runway against forecasted cash flow.</p>
            </div>
            <div className="badge success">Healthy</div>
          </div>
          <div className="chart-placeholder">Cash flow area chart</div>
        </div>
        <div className="chart-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <h2>Spend breakdown</h2>
              <p style={{ color: 'var(--text-secondary)' }}>Category allocation for the current quarter.</p>
            </div>
            <div className="badge neutral">Q2 2026</div>
          </div>
          <div className="chart-placeholder">Expense category pie</div>
        </div>
      </div>

      <div className="segment-grid">
        {insights.map((item, index) => (
          <div className="segment-card" key={index}>
            <h3>{item.title}</h3>
            <p style={{ color: 'var(--text-secondary)' }}>{item.detail}</p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
