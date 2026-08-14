const express = require('express');
const router = express.Router();
const db = require('../utils/database');

/**
 * GET /api/knowledge
 * Retrieve all knowledge base articles with optional search and category filters
 */
router.get('/', async (req, res) => {
    if (category && category !== 'all') {
      articles = articles.filter(art =>
        art.category.toLowerCase() === category.toLowerCase()
      );
    }

    res.json({
      success: true,
      count: articles.length,
      data: articles
    });
  } catch (error) {
    console.error('Error fetching knowledge base:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve knowledge base articles.'
    });
  }
});

/**
 * GET /api/knowledge/:id
 * Retrieve a specific knowledge base article
 */
router.get('/:id', async (req, res) => {
  try {
    const article = await db.getKnowledgeById(req.params.id);
    if (!article) {
      return res.status(404).json({
        success: false,
        message: `Knowledge article '${req.params.id}' was not found.`
      });
    }

    res.json({
      success: true,
      data: article
    });
  } catch (error) {
    console.error('Error fetching knowledge article:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve knowledge article.'
    });
  }
});

module.exports = router;
