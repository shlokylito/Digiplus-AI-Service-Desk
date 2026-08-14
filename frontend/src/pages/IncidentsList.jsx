import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Plus, ArrowRight, Trash2, CheckCircle2, RotateCcw, AlertCircle } from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import CategoryBadge from '../components/CategoryBadge';
import Modal from '../components/Modal';
import Toast from '../components/Toast';

export default function IncidentsList() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  
  const [toast, setToast] = useState(null);
  const [deleteModalIncident, setDeleteModalIncident] = useState(null);
  const [resolveModalIncident, setResolveModalIncident] = useState(null);
  const [resolutionText, setResolutionText] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchIncidents = async () => {
    try {
      setLoading(true);
      const res = await api.getIncidents({
        search,
        status: statusFilter,
        priority: priorityFilter,
        category: categoryFilter,
        sort: sortBy
      });
      setIncidents(res.data || []);
    } catch (err) {
      console.error('Failed to load incidents:', err);
      setToast({ message: 'Failed to load incidents from server.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, [search, statusFilter, priorityFilter, categoryFilter, sortBy]);

  const handleDelete = async () => {
    if (!deleteModalIncident) return;
    try {
      setActionLoading(true);
      await api.deleteIncident(deleteModalIncident.id);
      setToast({ message: `Incident #${deleteModalIncident.id} deleted successfully.`, type: 'success' });
      setDeleteModalIncident(null);
      fetchIncidents();
    } catch (err) {
      console.error('Delete error:', err);
      setToast({ message: 'Failed to delete incident.', type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleResolve = async (e) => {
    e.preventDefault();
    if (!resolveModalIncident || !resolutionText.trim()) return;
    try {
      setActionLoading(true);
      await api.resolveIncident(resolveModalIncident.id, resolutionText);
      setToast({ message: `Incident #${resolveModalIncident.id} marked as Resolved.`, type: 'success' });
      setResolveModalIncident(null);
      setResolutionText('');
      fetchIncidents();
    } catch (err) {
      console.error('Resolve error:', err);
      setToast({ message: 'Failed to resolve incident.', type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setCategoryFilter('all');
    setSortBy('newest');
  };

  return (
    <div className="space-y-6">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <span>🎫</span>
            <span>Support Incidents</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Search, filter, manage status, and initiate AI text-similarity triage.
          </p>
        </div>

        <Link
          to="/incidents/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Create Incident</span>
        </Link>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, description, or ID..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
            />
          </div>

          {/* Status Filter */}
          <div className="md:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">Status: All</option>
              <option value="Open">🔴 Open</option>
              <option value="In Progress">🟡 In Progress</option>
              <option value="Resolved">🟢 Resolved</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div className="md:col-span-2">
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">Priority: All</option>
              <option value="High">⚠️ High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="md:col-span-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">Category: All</option>
              <option value="Network">🌐 Network</option>
              <option value="Security">🔒 Security</option>
              <option value="Email">✉️ Email</option>
              <option value="Hardware">🖥️ Hardware</option>
              <option value="Software">💻 Software</option>
              <option value="Database">🗄️ Database</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="newest">Sort: Newest</option>
              <option value="oldest">Sort: Oldest</option>
              <option value="priority">Sort: Priority</option>
            </select>
          </div>
        </div>

        {/* Active Filters Reset */}
        {(search || statusFilter !== 'all' || priorityFilter !== 'all' || categoryFilter !== 'all') && (
          <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
            <span>Found {incidents.length} matching incident(s)</span>
            <button
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        )}
      </div>

      {/* Incidents List Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-slate-400 text-sm">
            <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            Loading incidents from local database...
          </div>
        ) : incidents.length === 0 ? (
          <div className="py-16 text-center space-y-3 px-4">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-slate-100 text-2xl">
              🔎
            </div>
            <h3 className="text-sm font-bold text-slate-700">No Incidents Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No support tickets matched your search criteria. Try modifying your filters or create a new incident.
            </p>
            <button
              onClick={resetFilters}
              className="mt-2 text-xs font-semibold text-indigo-600 hover:text-indigo-800 underline"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {incidents.map((incident) => (
              <div
                key={incident.id}
                className="p-5 hover:bg-slate-50/70 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                {/* Main Content */}
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                      #{incident.id}
                    </span>
                    <Link
                      to={`/incidents/${incident.id}`}
                      className="text-sm sm:text-base font-bold text-slate-900 hover:text-indigo-600 transition-colors"
                    >
                      {incident.title}
                    </Link>
                    {incident.aiAnalysis && (
                      <span
                        title="AI Analysis Generated"
                        className="text-[10px] uppercase font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded-full flex items-center gap-1"
                      >
                        <span>🤖</span>
                        <span>Analyzed</span>
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {incident.description}
                  </p>

                  <div className="flex items-center gap-3 pt-1 flex-wrap text-xs text-slate-400">
                    <CategoryBadge category={incident.category} />
                    <span>•</span>
                    <span>Created: {new Date(incident.createdAt).toLocaleDateString()} at {new Date(incident.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    {incident.resolution && (
                      <>
                        <span>•</span>
                        <span className="text-emerald-700 font-medium">Resolution saved</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Badges & Actions */}
                <div className="flex items-center gap-3 self-start md:self-center shrink-0">
                  <PriorityBadge priority={incident.priority} />
                  <StatusBadge status={incident.status} />

                  <div className="flex items-center gap-1 pl-2 border-l border-slate-200">
                    {incident.status !== 'Resolved' && (
                      <button
                        onClick={() => {
                          setResolveModalIncident(incident);
                          setResolutionText('');
                        }}
                        title="Quick Resolve"
                        className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => setDeleteModalIncident(incident)}
                      title="Delete Incident"
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <Link
                      to={`/incidents/${incident.id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 text-slate-700 transition-colors"
                    >
                      <span>Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteModalIncident}
        onClose={() => setDeleteModalIncident(null)}
        title="Delete Incident"
      >
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-slate-600">
            Are you sure you want to delete incident <strong className="text-slate-800">#{deleteModalIncident?.id}: "{deleteModalIncident?.title}"</strong>? This will remove the record from <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-700">incidents.json</code>.
          </p>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              onClick={() => setDeleteModalIncident(null)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={actionLoading}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition-all disabled:opacity-50"
            >
              {actionLoading ? 'Deleting...' : 'Confirm Delete'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Resolve Incident Modal */}
      <Modal
        isOpen={!!resolveModalIncident}
        onClose={() => setResolveModalIncident(null)}
        title="Resolve Incident"
      >
        <form onSubmit={handleResolve} className="space-y-4">
          <div>
            <span className="text-xs text-slate-500 block mb-1">
              Resolving Incident #{resolveModalIncident?.id}
            </span>
            <p className="text-sm font-semibold text-slate-800">
              {resolveModalIncident?.title}
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Resolution Notes <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              rows={4}
              value={resolutionText}
              onChange={(e) => setResolutionText(e.target.value)}
              placeholder="Explain how this issue was diagnosed and resolved..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setResolveModalIncident(null)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading || !resolutionText.trim()}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-all disabled:opacity-50 cursor-pointer"
            >
              {actionLoading ? 'Saving...' : 'Mark as Resolved 🟢'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
