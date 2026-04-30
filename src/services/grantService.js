import api from './api';

export const getStudentGrants = async () => {
  const response = await api.get('/grants/student');
  return response.data;
};

export const createGrant = async (grantData) => {
  const response = await api.post('/grants', grantData);
  return response.data;
};

export const getAllGrants = async () => {
  const response = await api.get('/grants/all');
  return response.data;
};

export const deleteGrant = async (id) => {
  const response = await api.delete(`/grants/${id}`);
  return response.data;
};
