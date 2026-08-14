const express = require('express');
const cors = require('cors');
const path = require('path');
const incidentRoutes = require('./routes/incidentRouter');
const knowledgeRoutes = require('./routes/knowledgeRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for frontend communication
app.use(cors());

// Parse JSON request bodies
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.url}`);
  next();
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'DigiPlus AI Service Desk API',
    mode: 'Local NLP (No API Key)',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/incidents', incidentRoutes);
app.use('/api/knowledge', knowledgeRoutes);

// Global 404 Handler for API routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `API Route '${req.originalUrl}' not found.`
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal server error occurred.',
    error: process.env.NODE_ENV === 'production' ? null : err.message
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🛠️  DigiPlus AI Service Desk Backend Server Running`);
  console.log(`📡 URL: http://localhost:${PORT}`);
  console.log(`🤖 AI Mode: Pure Local TF-IDF & Cosine Similarity`);
  console.log(`💾 Storage: Local JSON (backend/data/)`);
  console.log(`====================================================`);
});
