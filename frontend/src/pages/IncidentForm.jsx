import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';
import api from '../services/api';
import Toast from '../components/Toast';

export default function IncidentForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Network');
  const [priority, setPriority] = useState('Medium');
  const [status, setStatus] = useState('Open');

  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEdit);
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (isEdit) {
      const loadIncident = async () => {
        try {
          setFetchLoading(true);
          const res = await api.getIncidentById(id);
          const data = res.data;
          setTitle(data.title || '');
          setDescription(data.description || '');
          setCategory(data.category || 'General');
          setPriority(data.priority || 'Medium');
          setStatus(data.status || 'Open');
        } catch (err) {
          console.error('Failed to load incident for editing:', err);
          setToast({ message: 'Failed to load incident details.', type: 'error' });
        } finally {
          setFetchLoading(false);
        }
      };
      loadIncident();
    }
  }, [id, isEdit]);

  const validate = () => {
    const errs = {};
    if (!title.trim()) {
      errs.title = 'Incident title is required.';
    } else if (title.trim().length < 5) {
      errs.title = 'Title must be at least 5 characters.';
    }

    if (!description.trim()) {
      errs.description = 'Incident description is required.';
    } else if (description.trim().length < 10) {
      errs.description = 'Description must be at least 10 characters.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setLoading(true);
      if (isEdit) {
        await api.updateIncident(id, {
          title,
          description,
          category,
          priority,
          status
        });
        setToast({ message: 'Incident updated successfully!', type: 'success' });
        setTimeout(() => navigate(`/incidents/${id}`), 400);
      } else {
        const res = await api.createIncident({
          title,
          description,
          category,
          priority
        });
        const createdId = res.data?.id;
        setToast({ message: 'Incident created successfully!', type: 'success' });
        setTimeout(() => navigate(createdId ? `/incidents/${createdId}` : '/incidents'), 400);
      }
    } catch (err) {
      console.error('Failed to save incident:', err);
      const serverMsg = err.response?.data?.message || 'Failed to save incident to database.';
      setToast({ message: serverMsg, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="py-20 text-center text-slate-400">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        Loading incident form...
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Back navigation */}
      <div>
        <Link
          to={isEdit ? `/incidents/${id}` : '/incidents'}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isEdit ? 'Back to Incident' : 'Back to Incidents'}</span>
        </Link>
      </div>

      {/* Form Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="border-b border-slate-100 pb-4">
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <span>{isEdit ? '✏️' : '➕'}</span>
            <span>{isEdit ? `Edit Incident #${id}` : 'Create Support Incident'}</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {isEdit
              ? 'Update the incident attributes. Changes persist directly to local JSON storage.'
              : 'Submit a new technical support issue for automated local NLP triage and resolution.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Incident Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Cisco AnyConnect VPN fails authentication on remote network"
              className={`w-full px-4 py-2.5 bg-slate-50 border rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:bg-white transition-all ${
                errors.title
                  ? 'border-rose-400 focus:ring-rose-400 bg-rose-50/30'
                  : 'border-slate-200 focus:ring-indigo-500'
              }`}
            />
            {errors.title && (
              <p className="text-xs text-rose-600 mt-1 font-medium flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.title}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Detailed Description & Error Logs <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide full context, error messages, affected systems, and steps to reproduce..."
              className={`w-full p-4 bg-slate-50 border rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:bg-white transition-all ${
                errors.description
                  ? 'border-rose-400 focus:ring-rose-400 bg-rose-50/30'
                  : 'border-slate-200 focus:ring-indigo-500'
              }`}
            />
            {errors.description && (
              <p className="text-xs text-rose-600 mt-1 font-medium flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.description}
              </p>
            )}
          </div>

          {/* Category & Priority Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Category */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Initial Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Network">🌐 Network</option>
                <option value="Security">🔒 Security</option>
                <option value="Email">✉️ Email</option>
                <option value="Hardware">🖥️ Hardware</option>
                <option value="Software">💻 Software</option>
                <option value="Database">🗄️ Database</option>
                <option value="General">📁 General</option>
              </select>
              <p className="text-[11px] text-slate-400 mt-1">
                Can be updated automatically via AI analysis.
              </p>
            </div>

            {/* Priority */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Initial Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">⚠️ High (Urgent / Outage)</option>
              </select>
              <p className="text-[11px] text-slate-400 mt-1">
                Severity heuristic can suggest changes during triage.
              </p>
            </div>
          </div>

          {/* Status (if edit mode) */}
          {isEdit && (
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Open">🔴 Open</option>
                <option value="In Progress">🟡 In Progress</option>
                <option value="Resolved">🟢 Resolved</option>
              </select>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-100">
            <Link
              to={isEdit ? `/incidents/${id}` : '/incidents'}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{loading ? 'Saving...' : isEdit ? 'Update Incident' : 'Create Incident'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
