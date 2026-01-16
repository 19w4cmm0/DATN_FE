// src/services/api.js
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api/document';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});
// Analyze text only (no upload)
export const analyzeText = async (text) => {
  try {
    const response = await api.post('/analyzeText', { text });
    return response.data.analysis;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Upload file
export const uploadFile = async (file, userId = 'anonymous') => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('userId', userId);

  try {
    const response = await api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Upload text (paste)
export const uploadText = async (text, name) => {
  try {
    const response = await api.post('/upload', {
      text, name
    }, { withCredentials: true });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Update document
export const updateDocument = async (documentId, content, name) => {
  try {
    const response = await api.put(`/${documentId}`, {
      content, name
    });
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Get document by ID
export const getDocument = async (documentId) => {
  try {
    const response = await api.get(`/document/${documentId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Get all documents for a user
export const getUserDocuments = async () => {
  try {
    const response = await api.get('/getByUser', { withCredentials: true});
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

export default api;

// Delete document by ID
export const deleteDocument = async (documentId) => {
  try {
    const response = await api.delete(`/${documentId}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};
