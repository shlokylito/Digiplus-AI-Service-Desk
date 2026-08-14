import React from 'react';

export default function StatusBadge({ status }) {
  const norm = (status || 'Open').toLowerCase();

  if (norm === 'resolved') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
        <span className="text-xs">🟢</span>
        <span>Resolved</span>
      </span>
    );
  }

  if (norm === 'in progress') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
        <span className="text-xs">🟡</span>
        <span>In Progress</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
      <span className="text-xs">🔴</span>
      <span>Open</span>
    </span>
  );
}
