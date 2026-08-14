import axios from 'axios';

// Create Axios client with base URL pointing to /api (or port 5000 in fallback)
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

export const api = {
  // Incidents API
  async getIncidents(params = {}) {
    const response = await apiClient.get('/incidents', { params });
    return response.data;
  },

  async getIncidentById(id) {
    const response = await apiClient.get(`/incidents/${id}`);
    return response.data;
  },

  async createIncident(incidentData) {
    const response = await apiClient.post('/incidents', incidentData);
    return response.data;
  },

  async updateIncident(id, updateData) {
    const response = await apiClient.put(`/incidents/${id}`, updateData);
    return response.data;
  },

  async deleteIncident(id) {
    const response = await apiClient.delete(`/incidents/${id}`);
    return response.data;
  },

  async analyzeIncident(id) {
    const response = await apiClient.post(`/incidents/${id}/analyze`);
    return response.data;
  },

  async resolveIncident(id, resolution) {
    const response = await apiClient.post(`/incidents/${id}/resolve`, { resolution });
    return response.data;
  },

  // Knowledge Base API
  async getKnowledgeBase(params = {}) {
    const response = await apiClient.get('/knowledge', { params });
    return response.data;
  },

  async getKnowledgeById(id) {
    const response = await apiClient.get(`/knowledge/${id}`);
    return response.data;
  },

  // Health check
  async checkHealth() {
    const response = await apiClient.get('/health');
    return response.data;
  }
};

export default api;
