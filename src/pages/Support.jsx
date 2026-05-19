import React from 'react';

export default function Support() {
  return (
    <div className="page-shell">
      <div className="page-header">
        <div className="page-title">
          <div className="eyebrow">Support</div>
          <h1 className="heading-display">Support Desk — Executive View</h1>
          <p className="lead-copy">Ticket queues, SLA compliance, AI resolution rates and top categories.</p>
        </div>
      </div>

      <div className="stats-grid" style={{ marginTop: 18 }}>
        <div className="kpi-card">
          <h3>Open Tickets</h3>
          <div className="metric">90</div>
        </div>
        <div className="kpi-card">
          <h3>AI Resolved</h3>
          <div className="metric">15%</div>
        </div>
        <div className="kpi-card">
          <h3>SLA Compliance</h3>
          <div className="metric">52%</div>
        </div>
        <div className="kpi-card">
          <h3>Avg Resolution</h3>
          <div className="metric">22h 42m</div>
        </div>
      </div>

      <div className="charts" style={{ marginTop: 22 }}>
        <div className="chart-panel">
          <h3>By Status</h3>
          <div className="chart-placeholder">Bar chart placeholder</div>
        </div>
        <div className="chart-panel">
          <h3>Sentiment</h3>
          <div className="chart-placeholder">Pie chart placeholder</div>
        </div>
      </div>
    </div>
  );
}
