import api from './axios';

export const sellerApi = {
  getOverview: async () => {
    const response = await api.get('/seller/overview');
    return response.data;
  },
  getProducts: async (params) => {
    const response = await api.get('/seller/products', { params });
    return response.data;
  },
  createProduct: async (formData) => {
    const response = await api.post('/seller/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
  updateProduct: async (id, formData) => {
    const response = await api.put(`/seller/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
  deleteProduct: async (id) => {
    await api.delete(`/seller/products/${id}`);
  },
  getOrders: async (params) => {
    const response = await api.get('/seller/orders', { params });
    return response.data;
  },
  setLineStatus: async (itemId, status) => {
    const response = await api.patch(`/seller/orders/${itemId}`, { status });
    return response.data;
  },
};
