import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus, RefreshCw, AlertTriangle, CheckCircle2, Clock, Activity } from 'lucide-react';
import api from '../services/api';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import CategoryBadge from '../components/CategoryBadge';

export default function Dashboard() {
  const [incidents, setIncidents] = useState(null);
  const [knowledge, setKnowledge] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [incidentsRes, knowledgeRes] = await Promise.all([
        api.getIncidents(),
        api.getKnowledgeBase()
      ]);
      setIncidents(incidentsRes.data || []);
      setKnowledge(knowledgeRes.data || []);
    } catch (err) {
      console.error('Dashboard load error:', err);
      setError('Failed to connect to local backend database. Ensure backend server is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Compute metrics
  const total = incidents.length;
  const openCount = incidents.filter(i => i.status.toLowerCase() === 'open').length;
  const inProgressCount = incidents.filter(i => i.status.toLowerCase() === 'in progress').length;
  const resolvedCount = incidents.filter(i => i.status.toLowerCase() === 'resolved').length;
  const highPriorityCount = incidents.filter(i => i.priority.toLowerCase() === 'high').length;

  // Category breakdown
  const categoryCounts = incidents.reduce((acc, inc) => {
    acc[inc.category] = (acc[inc.category] || 0) + 1;
    return acc;
  }, {});

  const recentIncidents = incidents.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <span>🛠️</span>
            <span>Service Desk Dashboard</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time incident metrics, category breakdown, and local NLP-assisted triage.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Link
            to="/incidents/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Incident</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl text-sm flex items-center gap-2">
          <span>❌</span>
          <span>{error}</span>
        </div>
      )}

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total Incidents"
          value={total}
          emoji="📊"
          color="blue"
          subtext="In Local DB"
        />
        <StatCard
          title="Open"
          value={openCount}
          emoji="🔴"
          color="red"
          subtext="Requires Triage"
        />
        <StatCard
          title="In Progress"
          value={inProgressCount}
          emoji="🟡"
          color="amber"
          subtext="Under Investigation"
        />
        <StatCard
          title="Resolved"
          value={resolvedCount}
          emoji="🟢"
          color="emerald"
          subtext="Completed"
        />
        <StatCard
          title="High Priority"
          value={highPriorityCount}
          emoji="⚠️"
          color="purple"
          subtext="Urgent Attention"
        />
      </div>

      {/* Two Column Layout: Recent Incidents & Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Incidents (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <span>🎫</span>
              <span>Recent Support Incidents</span>
            </h2>
            <Link
              to="/incidents"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-400 text-sm">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-indigo-500" />
              Loading incidents...
            </div>
          ) : recentIncidents.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-sm">
              No incidents found. Create your first support ticket!
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentIncidents.map((incident) => (
                <div
                  key={incident.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 p-2 rounded-xl transition-colors"
                >
                  <div className="space-y-1 max-w-lg">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-slate-400">
                        #{incident.id}
                      </span>
                      <Link
                        to={`/incidents/${incident.id}`}
                        className="text-sm font-semibold text-slate-900 hover:text-indigo-600 line-clamp-1 transition-colors"
                      >
                        {incident.title}
                      </Link>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-1">
                      {incident.description}
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <CategoryBadge category={incident.category} />
                      <span className="text-[11px] text-slate-400">
                        {new Date(incident.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-center">
                    <PriorityBadge priority={incident.priority} />
                    <StatusBadge status={incident.status} />
                    <Link
                      to={`/incidents/${incident.id}`}
                      className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Sidebar: Category Distribution & KB Quick Links */}
        <div className="space-y-6">
          {/* Category Distribution */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <span>📊</span>
              <span>Category Breakdown</span>
            </h2>

            <div className="space-y-3">
              {Object.entries(categoryCounts).map(([cat, count]) => {
                const pct = Math.round((count / (total || 1)) * 100);
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                      <span className="flex items-center gap-1.5">
                        <CategoryBadge category={cat} />
                      </span>
                      <span>{count} ({pct}%)</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-indigo-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Knowledge Base Overview Box */}
          <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-xl">📚</span>
              <h3 className="font-bold text-sm">Knowledge Base Ready</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {knowledge.length} technical support articles indexed locally into TF-IDF vector space for instant cosine similarity matching.
            </p>
            <Link
              to="/knowledge"
              className="inline-flex items-center justify-center w-full py-2.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-colors"
            >
              Browse Knowledge Base
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
