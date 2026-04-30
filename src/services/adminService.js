import api from './api';

export const getAllUsers = async () => {
  const response = await api.get('/users');
  return response.data;
};

export const deleteUser = async (id) => {
  const response = await api.delete(`/users/${id}`);
  return response.data;
};

export const getAllSubmissions = async () => {
  const response = await api.get('/submissions/all');
  return response.data;
};

export const getAllGrants = async () => {
  const response = await api.get('/grants/all');
  return response.data;
};

export const createDepartment = async (name) => {
  const response = await api.post('/departments', { name });
  return response.data;
};

export const deleteGrant = async (id) => {
  const response = await api.delete(`/grants/${id}`);
  return response.data;
};

export const deleteSubmission = async (id) => {
  const response = await api.delete(`/submissions/${id}`);
  return response.data;
};

export const createGrant = async (grantData) => {
  const response = await api.post('/grants', grantData);
  return response.data;
};

export const getSettings = async () => {
  const response = await api.get('/settings');
  return response.data;
};

export const updateSettings = async (settingsData) => {
  const response = await api.put('/settings', settingsData);
  return response.data;
};
