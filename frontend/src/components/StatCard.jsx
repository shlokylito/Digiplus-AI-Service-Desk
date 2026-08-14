import React from 'react';

export default function StatCard({ title, value, emoji, icon: Icon, color, subtext }) {
  const colorMap = {
    blue: 'border-l-blue-500 text-blue-600 bg-blue-50/40',
    red: 'border-l-rose-500 text-rose-600 bg-rose-50/40',
    amber: 'border-l-amber-500 text-amber-600 bg-amber-50/40',
    emerald: 'border-l-emerald-500 text-emerald-600 bg-emerald-50/40',
    purple: 'border-l-purple-500 text-purple-600 bg-purple-50/40',
  };

  return (
    <div className={`bg-white rounded-xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-shadow border-l-4 ${colorMap[color] || 'border-l-slate-400'}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {title}
        </span>
        <div className="text-xl">
          {emoji ? <span>{emoji}</span> : Icon && <Icon className="w-5 h-5" />}
        </div>
      </div>
      <div className="mt-3 flex items-baseline justify-between">
        <span className="text-3xl font-bold tracking-tight text-slate-800">
          {value}
        </span>
        {subtext && (
          <span className="text-xs font-medium text-slate-400">
            {subtext}
          </span>
        )}
      </div>
    </div>
  );
}
