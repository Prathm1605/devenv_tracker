import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

const extractErrorMessage = (error) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.message) {
    return error.message;
  }
  return 'An unexpected API error occurred';
};

const unwrapData = (payload) => {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return payload.data;
  }
  return payload;
};

const cleanParams = (params = {}) => {
  const cleaned = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'all') {
      cleaned[key] = value;
    }
  });
  return cleaned;
};

export const fetchServices = async (params = {}) => {
  try {
    const response = await api.get('/services', { params: cleanParams(params) });
    const data = unwrapData(response.data);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
};

export const fetchServiceById = async (id) => {
  try {
    const response = await api.get(`/services/${id}`);
    return unwrapData(response.data);
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
};

export const createService = async (payload) => {
  try {
    const response = await api.post('/services', payload);
    return unwrapData(response.data);
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
};

export const deleteService = async (id) => {
  try {
    const response = await api.delete(`/services/${id}`);
    return response.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
};

export const fetchDeployments = async (params = {}) => {
  try {
    const response = await api.get('/deployments', { params: cleanParams(params) });
    const data = unwrapData(response.data);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
};

export const createDeployment = async (payload) => {
  try {
    const response = await api.post('/deployments', payload);
    return unwrapData(response.data);
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
};

export default api;
