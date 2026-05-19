import React from 'react';

export default function CustomerSuccess() {
  return (
    <div className="page-shell">
      <div className="page-header">
        <div className="page-title">
          <div className="eyebrow">Customer Success</div>
          <h1 className="heading-display">CSuite — Customer Success Overview</h1>
          <p className="lead-copy">Live health, playbooks, and account-level insights for executives.</p>
        </div>
      </div>

      <div className="stats-grid" style={{ marginTop: 18 }}>
        <div className="kpi-card">
          <h3>Current ARR</h3>
          <div className="metric">$36.5M</div>
        </div>
        <div className="kpi-card">
          <h3>Net Retention</h3>
          <div className="metric">102%</div>
        </div>
        <div className="kpi-card">
          <h3>At Risk ARR</h3>
          <div className="metric">$3.0M</div>
        </div>
        <div className="kpi-card">
          <h3>Expansion Pipeline</h3>
          <div className="metric">$5.8M</div>
        </div>
      </div>

      <div className="charts" style={{ marginTop: 22 }}>
        <div className="chart-panel">
          <h3>Retention Trends</h3>
          <div className="chart-placeholder">Line chart placeholder</div>
        </div>
        <div className="chart-panel">
          <h3>ARR Movement</h3>
          <div className="chart-placeholder">Bar / area placeholder</div>
        </div>
      </div>
    </div>
  );
}
