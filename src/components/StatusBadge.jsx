import React from 'react';
import { STATUS_COLOR, formatStatus } from '../lib/formatters';

export default function StatusBadge({ status }) {
  const color = STATUS_COLOR[status] || '#6b7280';
  return (
    <span
      className="status-badge"
      style={{ background: color + '22', color, borderColor: color + '55' }}
    >
      {formatStatus(status)}
    </span>
  );
}
