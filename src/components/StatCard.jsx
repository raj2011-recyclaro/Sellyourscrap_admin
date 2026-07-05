import React from 'react';

export default function StatCard({ label, value, accent, icon: Icon }) {
  return (
    <div className="stat-card" style={accent ? { borderTopColor: accent } : {}}>
      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        {Icon && <Icon size={18} style={{ color: accent || 'var(--accent)' }} />}
      </div>
      <strong className="stat-value">{value ?? '—'}</strong>
    </div>
  );
}
