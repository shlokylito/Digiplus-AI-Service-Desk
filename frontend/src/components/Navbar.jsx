import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, ShieldCheck, Cpu } from 'lucide-react';

export default function Navbar({ onOpenNewModal }) {
  return (
    <header className="bg-white border-b border-slate-200/80 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo / Brand */}
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-700 flex items-center justify-center text-xl shadow-sm">
                🛠️
              </div>
              <div>
                <span className="font-extrabold text-slate-900 text-lg tracking-tight block leading-tight">
                  DigiPlus <span className="text-indigo-600">AI</span>
                </span>
                <span className="text-[10px] text-slate-400 font-medium tracking-wide uppercase">
                  Service Desk • Local Edition
                </span>
              </div>
            </Link>
          </div>

          {/* Quick Info & Action */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="hidden md:flex items-center gap-2 bg-slate-100/80 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-600 border border-slate-200/60">
              <Cpu className="w-3.5 h-3.5 text-indigo-600" />
              <span>TF-IDF NLP Engine: <strong className="text-slate-800">Online</strong></span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>

            <Link
              to="/incidents/new"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm hover:shadow transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Incident</span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
