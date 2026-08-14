const express = require('express');
const router = express.Router();
const db = require('../utils/database');
const aiService = require('../services/aiService');

/**
 * GET /api/incidents
 * Retrieve all incidents with optional search, status, priority, and category filters
 */
router.get('/', async (req, res) => {
  try {
    let incidents = await db.getIncidents();
    const { search, status, priority, category, sort } = req.query;

    // Filter by search term across title and description
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      incidents = incidents.filter(inc =>
        (inc.title && inc.title.toLowerCase().includes(q)) ||
        (inc.description && inc.description.toLowerCase().includes(q)) ||
        (inc.id && String(inc.id) === q)
      );
    }

    // Filter by status (Open, In Progress, Resolved)
    if (status && status !== 'all') {
      incidents = incidents.filter(inc =>
        inc.status.toLowerCase() === status.toLowerCase()
      );
    }

    // Filter by priority (High, Medium, Low)
    if (priority && priority !== 'all') {
      incidents = incidents.filter(inc =>
        inc.priority.toLowerCase() === priority.toLowerCase()
      );
    }

    // Filter by category
    if (category && category !== 'all') {
      incidents = incidents.filter(inc =>
        inc.category.toLowerCase() === category.toLowerCase()
      );
    }

    // Sorting
    if (sort === 'oldest') {
      incidents.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    } else if (sort === 'priority') {
      const pOrder = { high: 3, medium: 2, low: 1 };
      incidents.sort((a, b) => (pOrder[b.priority.toLowerCase()] || 0) - (pOrder[a.priority.toLowerCase()] || 0));
    } else {
      // Default: newest first
      incidents.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    res.json({
      success: true,
      count: incidents.length,
      data: incidents
    });
  } catch (error) {
    console.error('Error fetching incidents:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve incidents from database.'
    });
  }
});

/**
 * GET /api/incidents/:id
 * Retrieve single incident details
 */
router.get('/:id', async (req, res) => {
  try {
    const incident = await db.getIncidentById(req.params.id);
    if (!incident) {
      return res.status(404).json({
        success: false,
        message: `Incident with ID '${req.params.id}' was not found.`
      });
    }

    res.json({
      success: true,
      data: incident
    });
  } catch (error) {
    console.error('Error fetching incident:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve incident details.'
    });
  }
});

/**
 * POST /api/incidents
 * Create a new incident with validation
 */
router.post('/', async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;

    // Validation
    const errors = [];
    if (!title || typeof title !== 'string' || !title.trim()) {
      errors.push('Title is required and cannot be empty.');
    }
    if (!description || typeof description !== 'string' || !description.trim()) {
      errors.push('Description is required and cannot be empty.');
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed.',
        errors
      });
    }

    const newIncident = await db.createIncident({
      title,
      description,
      category: category || 'General',
      priority: priority || 'Medium'
    });

    res.status(201).json({
      success: true,
      message: 'Incident created successfully.',
      data: newIncident
    });
  } catch (error) {
    console.error('Error creating incident:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create new incident in database.'
    });
  }
});

/**
 * PUT /api/incidents/:id
 * Update incident details (title, description, category, priority, status)
 */
router.put('/:id', async (req, res) => {
  try {
    const { title, description, category, priority, status } = req.body;

    const existing = await db.getIncidentById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: `Incident with ID '${req.params.id}' not found.`
      });
    }

    const updatePayload = {};
    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({ success: false, message: 'Title cannot be empty.' });
      }
      updatePayload.title = title.trim();
    }
    if (description !== undefined) {
      if (!description.trim()) {
        return res.status(400).json({ success: false, message: 'Description cannot be empty.' });
      }
      updatePayload.description = description.trim();
    }
    if (category !== undefined) updatePayload.category = category;
    if (priority !== undefined) updatePayload.priority = priority;
    if (status !== undefined) {
      const validStatuses = ['Open', 'In Progress', 'Resolved'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
        });
      }
      updatePayload.status = status;
    }

    const updated = await db.updateIncident(req.params.id, updatePayload);

    res.json({
      success: true,
      message: 'Incident updated successfully.',
      data: updated
    });
  } catch (error) {
    console.error('Error updating incident:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update incident.'
    });
  }
});

/**
 * DELETE /api/incidents/:id
 * Delete an incident
 */
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await db.deleteIncident(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: `Incident with ID '${req.params.id}' not found.`
      });
    }

    res.json({
      success: true,
      message: `Incident '${req.params.id}' deleted successfully.`
    });
  } catch (error) {
    console.error('Error deleting incident:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete incident from database.'
    });
  }
});

/**
 * POST /api/incidents/:id/analyze
 * Run local TF-IDF & Cosine Similarity analysis on the incident
 */
router.post('/:id/analyze', async (req, res) => {
  try {
    const incident = await db.getIncidentById(req.params.id);
    if (!incident) {
      return res.status(404).json({
        success: false,
        message: `Incident with ID '${req.params.id}' not found.`
      });
    }

    const [knowledgeBase, allIncidents] = await Promise.all([
      db.getKnowledgeBase(),
      db.getIncidents()
    ]);

    // Perform real NLP TF-IDF Cosine similarity analysis
    const aiAnalysis = aiService.analyzeIncident(incident, knowledgeBase, allIncidents);

    // Persist the analysis into the incident record
    const updated = await db.updateIncident(req.params.id, {
      aiAnalysis
    });

    res.json({
      success: true,
      message: 'NLP analysis completed successfully.',
      data: updated
    });
  } catch (error) {
    console.error('Error analyzing incident:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to execute local AI/NLP analysis.'
    });
  }
});

/**
 * POST /api/incidents/:id/resolve
 * Resolve an incident with resolution notes
 */
router.post('/:id/resolve', async (req, res) => {
  try {
    const { resolution } = req.body;
    const incident = await db.getIncidentById(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: `Incident with ID '${req.params.id}' not found.`
      });
    }

    if (!resolution || typeof resolution !== 'string' || !resolution.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Resolution notes are required when resolving an incident.'
      });
    }

    const updated = await db.updateIncident(req.params.id, {
      status: 'Resolved',
      resolution: resolution.trim()
    });

    res.json({
      success: true,
      message: 'Incident resolved successfully.',
      data: updated
    });
  } catch (error) {
    console.error('Error resolving incident:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to resolve incident in database.'
    });
  }
});

module.exports = router;
