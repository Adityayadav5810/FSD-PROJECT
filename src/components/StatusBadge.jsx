import React from 'react';

/**
 * Renders a consistent status badge for Available, Allocated, Pending, and Completed states.
 */
function StatusBadge({ status }) {
  const normalized = String(status || '').toLowerCase();

  let badgeClass = 'badge-default';
  if (normalized === 'available' || normalized === 'completed') {
    badgeClass = normalized === 'available' ? 'badge-available' : 'badge-completed';
  } else if (normalized === 'allocated') {
    badgeClass = 'badge-allocated';
  } else if (normalized === 'pending') {
    badgeClass = 'badge-pending';
  }

  return <span className={`status-badge ${badgeClass}`}>{status}</span>;
}

export default StatusBadge;

