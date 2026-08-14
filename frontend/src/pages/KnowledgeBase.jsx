import React, { useState, useEffect } from 'react';
import { Search, BookOpen, ExternalLink, Filter, RotateCcw } from 'lucide-react';
import api from '../services/api';
import CategoryBadge from '../components/CategoryBadge';
import Modal from '../components/Modal';

export default function KnowledgeBase() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedArticle, setSelectedArticle] = useState(null);

  const fetchKnowledge = async () => {
    try {
      setLoading(true);
      const res = await api.getKnowledgeBase({
        search,
        category: categoryFilter
      });
      setArticles(res.data || []);
    } catch (err) {
      console.error('Failed to load KB articles:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKnowledge();
  }, [search, categoryFilter]);

  const categories = ['all', 'Network', 'Security', 'Email', 'Hardware', 'Software', 'Database'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
            <span>📚</span>
            <span>Knowledge Base</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Standard Operating Procedures and Technical Runbooks indexed for local TF-IDF similarity search.
          </p>
        </div>

        <div className="text-xs text-slate-400 font-medium">
          {articles.length} Indexed Article(s)
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="md:col-span-8 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search knowledge base by keyword, symptom, or procedure..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
            />
          </div>

          {/* Category Filter */}
          <div className="md:col-span-4">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Categories</option>
              <option value="Network">🌐 Network</option>
              <option value="Security">🔒 Security</option>
              <option value="Email">✉️ Email</option>
              <option value="Hardware">🖥️ Hardware</option>
              <option value="Software">💻 Software</option>
              <option value="Database">🗄️ Database</option>
            </select>
          </div>
        </div>

        {/* Quick Category Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-slate-400 font-semibold uppercase text-[10px] shrink-0">Tags:</span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1 rounded-lg font-medium transition-all shrink-0 cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat === 'all' ? 'All' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Articles Grid */}
      {loading ? (
        <div className="py-20 text-center text-slate-400">
          <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          Loading knowledge base articles...
        </div>
      ) : articles.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-sm space-y-3">
          <div className="text-3xl">🔎</div>
          <h3 className="text-sm font-bold text-slate-700">No Knowledge Articles Found</h3>
          <p className="text-xs text-slate-500">Try changing your search terms or category filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {articles.map((art) => (
            <div
              key={art.id}
              onClick={() => setSelectedArticle(art)}
              className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                    {art.id.toUpperCase()}
                  </span>
                  <CategoryBadge category={art.category} />
                </div>

                <h3 className="font-bold text-base text-slate-900 group-hover:text-indigo-600 transition-colors">
                  {art.title}
                </h3>

                <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                  {art.content}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Standard Operating Procedure</span>
                <span className="font-semibold text-indigo-600 flex items-center gap-1 group-hover:underline">
                  <span>View Steps</span>
                  <ExternalLink className="w-3 h-3" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Article Detail Modal */}
      <Modal
        isOpen={!!selectedArticle}
        onClose={() => setSelectedArticle(null)}
        title={selectedArticle ? `${selectedArticle.title}` : 'Knowledge Article'}
        maxWidth="max-w-2xl"
      >
        {selectedArticle && (
          <div className="space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                  Doc ID: {selectedArticle.id.toUpperCase()}
                </span>
                <CategoryBadge category={selectedArticle.category} />
              </div>
              <span className="text-xs text-slate-400">Indexed in TF-IDF Corpus</span>
            </div>

            <div className="prose prose-sm max-w-none">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Standard Resolution Procedure
              </h4>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/70 text-slate-800 text-xs sm:text-sm whitespace-pre-wrap leading-relaxed">
                {selectedArticle.content}
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                onClick={() => setSelectedArticle(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
