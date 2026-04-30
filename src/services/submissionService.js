import api from './api';

export const createSubmission = async (formData) => {
  const response = await api.post('/submissions', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

export const getStudentSubmissions = async () => {
  const response = await api.get('/submissions/student');
  return response.data;
};

export const getDepartmentSubmissions = async () => {
  const response = await api.get('/submissions/department');
  return response.data;
};

export const reviewSubmission = async (id, reviewData) => {
  const response = await api.put(`/submissions/${id}/review`, reviewData);
  return response.data;
};
