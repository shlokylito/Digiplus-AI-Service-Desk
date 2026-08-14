import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Ticket, BookOpen, PlusCircle, Server, Info } from 'lucide-react';

export default function Sidebar() {
  const navItems = [
    { to: '/', label: 'Dashboard', emoji: '🛠️', icon: LayoutDashboard },
    { to: '/incidents', label: 'Incidents', emoji: '🎫', icon: Ticket },
    { to: '/incidents/new', label: 'New Incident', emoji: '➕', icon: PlusCircle },
    { to: '/knowledge', label: 'Knowledge Base', emoji: '📚', icon: BookOpen },
  ];

  return (
    <aside className="w-64 shrink-0 hidden md:block">
      <div className="sticky top-20 space-y-6">
        {/* Navigation Links */}
        <nav className="bg-white rounded-2xl border border-slate-200/80 p-3 shadow-sm space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`
              }
            >
              <span className="text-base">{item.emoji}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Local Storage & Architecture Info Box */}
        <div className="bg-gradient-to-b from-slate-50 to-indigo-50/30 rounded-2xl border border-slate-200/80 p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
            <Server className="w-4 h-4 text-indigo-600" />
            <span>Local Environment</span>
          </div>

          <div className="space-y-2 text-xs text-slate-600">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Database:</span>
              <span className="font-semibold text-slate-700 font-mono text-[11px]">JSON Files</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Persistence:</span>
              <span className="font-semibold text-emerald-700">Disk Active</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">AI / NLP:</span>
              <span className="font-semibold text-indigo-700">TF-IDF Vector</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">API Key Req:</span>
              <span className="font-semibold text-emerald-700">None (0.00$)</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
