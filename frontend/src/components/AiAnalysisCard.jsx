import React, { useState } from 'react';
import { Sparkles, CheckCircle, ExternalLink, RefreshCw, AlertCircle, ChevronDown, ChevronUp, History } from 'lucide-react';
import CategoryBadge from './CategoryBadge';
import PriorityBadge from './PriorityBadge';
import StatusBadge from './StatusBadge';
import { Link } from 'react-router-dom';

export default function AiAnalysisCard({ analysis, onAnalyze, isAnalyzing, onApplyCategory, onApplyPriority }) {
  const [expandedKB, setExpandedKB] = useState(null);
  const [checkedSteps, setCheckedSteps] = useState({});

  const toggleStep = (index) => {
    setCheckedSteps(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const toggleKB = (id) => {
    setExpandedKB(expandedKB === id ? null : id);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-xl">
            🤖
          </div>
          <div>
            <h3 className="font-bold text-base tracking-tight flex items-center gap-2">
              AI-Assisted Analysis
              <span className="text-[10px] uppercase font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                100% Local NLP
              </span>
            </h3>
            <p className="text-xs text-slate-300">
              TF-IDF Vector Space & Cosine Similarity Knowledge Retrieval
            </p>
          </div>
        </div>

        <button
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
          {isAnalyzing ? 'Analyzing Incident...' : analysis ? 'Re-Analyze Incident' : 'Analyze Incident'}
        </button>
      </div>

      {/* Body */}
      <div className="p-6">
        {isAnalyzing ? (
          <div className="py-12 text-center space-y-4">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 animate-pulse text-2xl">
              ⚙️
            </div>
            <div>
              <h4 className="text-base font-semibold text-slate-800">
                Vectorizing incident text & calculating similarity...
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                Applying tokenization, stopword removal, TF-IDF weighting, and computing Cosine distances against 10 Knowledge Base articles.
              </p>
            </div>
          </div>
        ) : !analysis ? (
          <div className="py-10 text-center space-y-3">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-slate-100 text-2xl">
              🤖
            </div>
            <h4 className="text-sm font-semibold text-slate-700">No Analysis Generated Yet</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Click the <strong className="text-indigo-600 font-semibold">Analyze Incident</strong> button above to run the local TF-IDF similarity engine and retrieve automated troubleshooting guidance.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Summary */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                Incident Summary
              </span>
              <p className="text-sm text-slate-800 leading-relaxed font-medium">
                {analysis.summary}
              </p>
            </div>

            {/* Category & Priority Suggestions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Category Suggestion */}
              <div className="bg-slate-50/70 rounded-xl p-4 border border-slate-200/70 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                    Suggested Category
                  </span>
                  <div className="flex items-center gap-2">
                    <CategoryBadge category={analysis.suggestedCategory} />
                    {onApplyCategory && (
                      <button
                        onClick={() => onApplyCategory(analysis.suggestedCategory)}
                        className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 underline ml-1"
                      >
                        Apply
                      </button>
                    )}
                  </div>
                </div>
                <span className="text-xs text-slate-400">Via KB Vector Match</span>
              </div>

              {/* Priority Suggestion */}
              <div className="bg-slate-50/70 rounded-xl p-4 border border-slate-200/70 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                    Suggested Priority
                  </span>
                  <div className="flex items-center gap-2">
                    <PriorityBadge priority={analysis.suggestedPriority} />
                    {onApplyPriority && (
                      <button
                        onClick={() => onApplyPriority(analysis.suggestedPriority)}
                        className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 underline ml-1"
                      >
                        Apply
                      </button>
                    )}
                  </div>
                </div>
                <span className="text-xs text-slate-400">Via Severity Keywords</span>
              </div>
            </div>

            {/* Probable Cause */}
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-1.5 mb-1.5">
                <span>🔎</span>
                <span>Probable Root Cause</span>
              </h4>
              <p className="text-xs text-indigo-950 font-medium leading-relaxed">
                {analysis.probableCause}
              </p>
            </div>

            {/* Suggested Troubleshooting Steps */}
            {analysis.suggestedSteps && analysis.suggestedSteps.length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5 mb-3">
                  <span>✅</span>
                  <span>Suggested Troubleshooting Checklist</span>
                </h4>
                <div className="space-y-2">
                  {analysis.suggestedSteps.map((step, idx) => (
                    <label
                      key={idx}
                      onClick={() => toggleStep(idx)}
                      className={`flex items-start gap-3 p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                        checkedSteps[idx]
                          ? 'bg-emerald-50/50 border-emerald-200 text-emerald-900 line-through opacity-70'
                          : 'bg-white border-slate-200/80 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={!!checkedSteps[idx]}
                        onChange={() => {}}
                        className="mt-0.5 h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 pointer-events-none"
                      />
                      <span className="leading-normal flex-1">{step}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Relevant Knowledge Base Articles */}
            {analysis.relevantArticles && analysis.relevantArticles.length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5 mb-3">
                  <span>📚</span>
                  <span>Relevant Knowledge Base Articles</span>
                </h4>
                <div className="space-y-3">
                  {analysis.relevantArticles.map((art) => {
                    const matchPercent = Math.round(art.similarity * 100);
                    return (
                      <div
                        key={art.id}
                        className="border border-slate-200/90 rounded-xl p-3.5 bg-white hover:border-slate-300 transition-all"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-base">📚</span>
                            <span className="font-semibold text-xs text-slate-800">
                              {art.title}
                            </span>
                            <CategoryBadge category={art.category} />
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                                matchPercent >= 50
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : matchPercent >= 20
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {matchPercent}% Match
                            </span>
                          </div>
                        </div>

                        {/* Similarity Progress Bar */}
                        <div className="mt-2.5 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              matchPercent >= 50
                                ? 'bg-emerald-500'
                                : matchPercent >= 20
                                ? 'bg-blue-500'
                                : 'bg-slate-400'
                            }`}
                            style={{ width: `${Math.min(Math.max(matchPercent, 5), 100)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Similar Previous Incidents (Optional Enhancement) */}
            {analysis.similarIncidents && analysis.similarIncidents.length > 0 && (
              <div className="pt-2 border-t border-slate-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5 mb-3">
                  <span>🔎</span>
                  <span>Similar Previous Incidents (Duplicate / Pattern Detection)</span>
                </h4>
                <div className="space-y-2">
                  {analysis.similarIncidents.map((sim) => (
                    <Link
                      key={sim.id}
                      to={`/incidents/${sim.id}`}
                      className="block p-3 rounded-xl border border-slate-200/80 bg-slate-50/50 hover:bg-indigo-50/30 hover:border-indigo-200 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-slate-800">
                            #{sim.id} - {sim.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <StatusBadge status={sim.status} />
                          <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md">
                            {Math.round(sim.similarity * 100)}% Match
                          </span>
                        </div>
                      </div>
                      {sim.resolution && (
                        <p className="mt-1.5 text-[11px] text-emerald-800 bg-emerald-50/80 rounded p-1.5 border border-emerald-100">
                          <strong>Past Resolution:</strong> {sim.resolution}
                        </p>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Algorithmic transparency footer */}
            <div className="p-3 bg-slate-100/70 rounded-xl text-[11px] text-slate-500 flex items-center justify-between">
              <span>
                🧠 Local TF-IDF & Cosine Similarity Model • Zero External API Keys
              </span>
              {analysis.analyzedAt && (
                <span>
                  Analyzed at {new Date(analysis.analyzedAt).toLocaleTimeString()}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
