const fs = require('fs').promises;
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const INCIDENTS_FILE = path.join(DATA_DIR, 'incidents.json');
const KNOWLEDGE_FILE = path.join(DATA_DIR, 'knowledge.json');

/**
 * Ensure data directory and files exist
 */
async function ensureDataFiles() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
  } catch (err) {
    console.error('Error creating data directory:', err.message);
  }
}

/**
 * Read all incidents from JSON file
 */
async function getIncidents() {
  await ensureDataFiles();
  try {
    const data = await fs.readFile(INCIDENTS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading incidents.json:', error.message);
    // If file doesn't exist or is invalid JSON, return empty array
    return [];
  }
}

/**
 * Save incidents array to JSON file
 */
async function saveIncidents(incidents) {
  await ensureDataFiles();
  try {
    await fs.writeFile(INCIDENTS_FILE, JSON.stringify(incidents, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error writing incidents.json:', error.message);
    throw new Error('Failed to persist incident data to local database.');
  }
}

/**
 * Find incident by ID
 */
async function getIncidentById(id) {
  const incidents = await getIncidents();
  return incidents.find(inc => String(inc.id) === String(id)) || null;
}

/**
 * Create a new incident
 */
async function createIncident({ title, description, category, priority }) {
  const incidents = await getIncidents();
  
  // Calculate next ID
  const numericIds = incidents
    .map(i => parseInt(i.id, 10))
    .filter(n => !isNaN(n));
  const nextId = numericIds.length > 0 ? String(Math.max(...numericIds) + 1) : "1";

  const now = new Date().toISOString();
  const newIncident = {
    id: nextId,
    title: title.trim(),
    description: description.trim(),
    category: category || "General",
    priority: priority || "Medium",
    status: "Open",
    resolution: "",
    aiAnalysis: null,
    createdAt: now,
    updatedAt: now
  };

  incidents.unshift(newIncident); // Add to beginning
  await saveIncidents(incidents);
  return newIncident;
}

/**
 * Update an existing incident
 */
async function updateIncident(id, updateData) {
  const incidents = await getIncidents();
  const index = incidents.findIndex(inc => String(inc.id) === String(id));
  
  if (index === -1) {
    return null;
  }

  const current = incidents[index];
  const updatedIncident = {
    ...current,
    ...updateData,
    id: current.id, // Preserve immutable ID
    createdAt: current.createdAt, // Preserve creation timestamp
    updatedAt: new Date().toISOString()
  };

  incidents[index] = updatedIncident;
  await saveIncidents(incidents);
  return updatedIncident;
}

/**
 * Delete an incident by ID
 */
async function deleteIncident(id) {
  const incidents = await getIncidents();
  const index = incidents.findIndex(inc => String(inc.id) === String(id));
  
  if (index === -1) {
    return false;
  }

  incidents.splice(index, 1);
  await saveIncidents(incidents);
  return true;
}

/**
 * Read all knowledge base articles
 */
async function getKnowledgeBase() {
  await ensureDataFiles();
  try {
    const data = await fs.readFile(KNOWLEDGE_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading knowledge.json:', error.message);
    return [];
  }
}

/**
 * Get knowledge article by ID
 */
async function getKnowledgeById(id) {
  const articles = await getKnowledgeBase();
  return articles.find(art => String(art.id) === String(id)) || null;
}

module.exports = {
  getIncidents,
  saveIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  deleteIncident,
  getKnowledgeBase,
  getKnowledgeById
};
