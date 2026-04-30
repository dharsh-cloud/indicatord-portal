import api from './api';

export const getInstitutionalAnalytics = async () => {
  const response = await api.get('/analytics/institutional');
  return response.data;
};

export const getDepartmentAnalytics = async () => {
  const response = await api.get('/analytics/department');
  return response.data;
};

export const getDepartments = async () => {
  const response = await api.get('/departments');
  return response.data;
};
