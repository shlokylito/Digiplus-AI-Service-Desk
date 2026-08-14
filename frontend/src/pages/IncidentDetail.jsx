import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Edit3, Trash2, CheckCircle2, Clock, PlayCircle, AlertTriangle, ShieldCheck, Share2 } from 'lucide-react';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import CategoryBadge from '../components/CategoryBadge';
import AiAnalysisCard from '../components/AiAnalysisCard';
import Modal from '../components/Modal';
import Toast from '../components/Toast';

export default function IncidentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [toast, setToast] = useState(null);

  // Modals
  const [isResolveModalOpen, setIsResolveModalOpen] = useState(false);
  const [resolutionText, setResolutionText] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchIncident = async () => {
    try {
      setLoading(true);
      const res = await api.getIncidentById(id);
      setIncident(res.data);
      if (res.data.resolution) {
        setResolutionText(res.data.resolution);
      }
    } catch (err) {
      console.error('Error fetching incident:', err);
      setToast({ message: 'Incident not found or server error.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncident();
  }, [id]);

  // Status transitions
  const handleStatusChange = async (newStatus) => {
    if (newStatus === 'Resolved') {
      setIsResolveModalOpen(true);
      return;
    }

    try {
      setActionLoading(true);
      const res = await api.updateIncident(id, { status: newStatus });
      setIncident(res.data);
      setToast({ message: `Status updated to ${newStatus}.`, type: 'success' });
    } catch (err) {
      console.error('Error updating status:', err);
      setToast({ message: 'Failed to update status.', type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  // Submit resolution
  const handleResolveSubmit = async (e) => {
    e.preventDefault();
    if (!resolutionText.trim()) return;

    try {
      setActionLoading(true);
      const res = await api.resolveIncident(id, resolutionText);
      setIncident(res.data);
      setIsResolveModalOpen(false);
      setToast({ message: 'Incident marked as Resolved! 🟢', type: 'success' });
    } catch (err) {
      console.error('Error resolving incident:', err);
      setToast({ message: 'Failed to resolve incident.', type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  // Trigger AI Analysis
  const handleRunAiAnalysis = async () => {
    try {
      setIsAnalyzing(true);
      const res = await api.analyzeIncident(id);
      setIncident(res.data);
      setToast({ message: 'Local TF-IDF & Cosine Similarity analysis completed! 🤖', type: 'success' });
    } catch (err) {
      console.error('Error running AI analysis:', err);
      setToast({ message: 'Failed to complete local NLP analysis.', type: 'error' });
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Apply AI Category Suggestion
  const handleApplyCategory = async (category) => {
    try {
      const res = await api.updateIncident(id, { category });
      setIncident(res.data);
      setToast({ message: `Category updated to '${category}'.`, type: 'success' });
    } catch (err) {
      console.error('Error applying category:', err);
    }
  };

  // Apply AI Priority Suggestion
  const handleApplyPriority = async (priority) => {
    try {
      const res = await api.updateIncident(id, { priority });
      setIncident(res.data);
      setToast({ message: `Priority updated to '${priority}'.`, type: 'success' });
    } catch (err) {
      console.error('Error applying priority:', err);
    }
  };

  // Delete Incident
  const handleDelete = async () => {
    try {
      setActionLoading(true);
      await api.deleteIncident(id);
      navigate('/incidents');
    } catch (err) {
      console.error('Error deleting incident:', err);
      setToast({ message: 'Failed to delete incident.', type: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-400">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        Loading incident details...
      </div>
    );
  }

  if (!incident) {
    return (
      <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-sm space-y-4">
        <div className="text-3xl">⚠️</div>
        <h2 className="text-lg font-bold text-slate-800">Incident Not Found</h2>
        <p className="text-xs text-slate-500">The incident you requested does not exist in local database.</p>
        <Link
          to="/incidents"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white"
        >
          Back to Incidents
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Top Navigation & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          to="/incidents"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Incidents</span>
        </Link>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <Link
            to={`/incidents/${incident.id}/edit`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit</span>
          </Link>
          <button
            onClick={() => setIsDeleteModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50/50 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Incident Main Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
        {/* Header with Title and Status */}
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                Incident #{incident.id}
              </span>
              <CategoryBadge category={incident.category} />
              <PriorityBadge priority={incident.priority} />
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {incident.title}
            </h1>

            <div className="flex items-center gap-3 text-xs text-slate-400 pt-1">
              <span>Opened: {new Date(incident.createdAt).toLocaleString()}</span>
              <span>•</span>
              <span>Updated: {new Date(incident.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>

          {/* Status Workflow Pill Selector */}
          <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Current Lifecycle State
            </span>
            <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200/80">
              <button
                onClick={() => handleStatusChange('Open')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  incident.status === 'Open'
                    ? 'bg-white text-rose-700 shadow-sm font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🔴 Open
              </button>
              <button
                onClick={() => handleStatusChange('In Progress')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  incident.status === 'In Progress'
                    ? 'bg-white text-amber-700 shadow-sm font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🟡 In Progress
              </button>
              <button
                onClick={() => handleStatusChange('Resolved')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  incident.status === 'Resolved'
                    ? 'bg-white text-emerald-700 shadow-sm font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                🟢 Resolved
              </button>
            </div>
          </div>
        </div>

        {/* Description Section */}
        <div className="space-y-2">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Incident Description & Context
          </h2>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-800 text-sm leading-relaxed whitespace-pre-wrap">
            {incident.description}
          </div>
        </div>

        {/* Resolution Notes Section (if resolved) */}
        {incident.status === 'Resolved' && (
          <div className="space-y-2">
            <h2 className="text-xs font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1.5">
              <span>✅</span>
              <span>Official Resolution Notes</span>
            </h2>
            <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 text-emerald-950 text-sm leading-relaxed whitespace-pre-wrap">
              {incident.resolution || 'Incident was marked as resolved without specific notes.'}
            </div>
          </div>
        )}
      </div>

      {/* 🤖 AI-Assisted Recommendation Card */}
      <AiAnalysisCard
        analysis={incident.aiAnalysis}
        onAnalyze={handleRunAiAnalysis}
        isAnalyzing={isAnalyzing}
        onApplyCategory={handleApplyCategory}
        onApplyPriority={handleApplyPriority}
      />

      {/* Resolve Incident Modal */}
      <Modal
        isOpen={isResolveModalOpen}
        onClose={() => setIsResolveModalOpen(false)}
        title="Resolve Support Incident"
      >
        <form onSubmit={handleResolveSubmit} className="space-y-4">
          <div>
            <span className="text-xs text-slate-500 block mb-1">
              Resolving Incident #{incident.id}
            </span>
            <p className="text-sm font-semibold text-slate-800">
              {incident.title}
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Resolution Description <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              rows={4}
              value={resolutionText}
              onChange={(e) => setResolutionText(e.target.value)}
              placeholder="Detail the troubleshooting steps applied and final fix..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsResolveModalOpen(false)}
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

      {/* Delete Incident Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Incident Deletion"
      >
        <div className="space-y-4">
          <p className="text-xs sm:text-sm text-slate-600">
            Are you sure you want to permanently delete incident <strong className="text-slate-800">#{incident.id}</strong>?
          </p>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={actionLoading}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition-all disabled:opacity-50"
            >
              {actionLoading ? 'Deleting...' : 'Delete Incident'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
