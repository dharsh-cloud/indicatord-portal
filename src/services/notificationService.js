import api from './api';

export const getNotifications = async () => {
  const response = await api.get('/feedback');
  return response.data;
};

export const markAsRead = async (id) => {
  const response = await api.put(`/feedback/${id}/read`);
  return response.data;
};
