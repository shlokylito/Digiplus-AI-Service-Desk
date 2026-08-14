import React from 'react';

export default function PriorityBadge({ priority }) {
  const norm = (priority || 'Medium').toLowerCase();

  if (norm === 'high' || norm === 'critical') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800 border border-red-200">
        <span>⚠️</span>
        <span>High</span>
      </span>
    );
  }

  if (norm === 'medium') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
        <span>Medium</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
      <span>Low</span>
    </span>
  );
}
