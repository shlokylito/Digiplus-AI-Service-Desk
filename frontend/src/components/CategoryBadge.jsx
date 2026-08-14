import React from 'react';

const CATEGORY_STYLES = {
  Network: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', icon: '🌐' },
  Security: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', icon: '🔒' },
  Email: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200', icon: '✉️' },
  Hardware: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200', icon: '🖥️' },
  Software: { bg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-200', icon: '💻' },
  Database: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', icon: '🗄️' },
  General: { bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-200', icon: '📁' },
};

export default function CategoryBadge({ category }) {
  const cat = category || 'General';
  const style = CATEGORY_STYLES[cat] || CATEGORY_STYLES.General;

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium ${style.bg} ${style.text} border ${style.border}`}>
      <span className="text-xs">{style.icon}</span>
      <span>{cat}</span>
    </span>
  );
}
