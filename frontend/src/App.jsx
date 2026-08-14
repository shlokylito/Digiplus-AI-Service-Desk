import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import IncidentsList from './pages/IncidentsList';
import IncidentDetail from './pages/IncidentDetail';
import IncidentForm from './pages/IncidentForm';
import KnowledgeBase from './pages/KnowledgeBase';

export default function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar >

        <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex gap-8">
          {/* Left Navigation Sidebar */}
          <Sidebar />

          {/* Main Dynamic Viewport */}
          <main className="flex-1 min-w-0">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/incidents" element={<IncidentsList />} />
              <Route path="/incidents/new" element={<IncidentForm />} />
              <Route path="/incidents/:id" element={<IncidentDetail />} />
              <Route path="/incidents/:id/edit" element={<IncidentForm />} />
              <Route path="/knowledge" element={<KnowledgeBase />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>

        {/* Global Footer */}
        <footer className="bg-white border-t border-slate-200/80 py-6 mt-12 text-center text-xs text-slate-500">
          <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-medium">
              <span>🛠️ DigiPlus AI Service Desk</span>
              <span>•</span>
              <span className="text-emerald-600 font-semibold">100% Local NLP (Zero External APIs)</span>
            </div>
            <div className="text-slate-400">
              TF-IDF & Cosine Similarity Engine • Local JSON Database
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}
