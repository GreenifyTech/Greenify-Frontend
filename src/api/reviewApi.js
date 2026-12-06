import api from './axios';

export const reviewApi = {
  list: async (productId, params) => {
    const response = await api.get(`/products/${productId}/reviews`, { params });
    return response.data;
  },
  submit: async (productId, payload) => {
    const response = await api.post(`/products/${productId}/reviews`, payload);
    return response.data;
  },
  remove: async (productId) => {
    await api.delete(`/products/${productId}/reviews`);
  },
};
