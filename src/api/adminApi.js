import api from './axios';

export const adminApi = {
  // Dashboard Stats
  getStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  },

  // Analytics Summary
  getAnalyticsSummary: async (days = 0) => {
    const response = await api.get('/analytics/summary', { params: { days } });
    return response.data;
  },

  // Products
  createProduct: async (data) => {
    const response = await api.post('/products', data);
    return response.data;
  },
  updateProduct: async (id, data) => {
    const response = await api.put(`/products/${id}`, data);
    return response.data;
  },
  deleteProduct: async (id) => {
    const response = await api.delete(`/products/${id}`);
    return response.data;
  },

  setProductActive: async (id, isActive) => {
    const response = await api.patch(`/admin/products/${id}/active`, { is_active: isActive });
    return response.data;
  },
  getOrderLines: async (params) => {
    const response = await api.get('/admin/order-lines', { params });
    return response.data;
  },
  getSellers: async () => {
    const response = await api.get('/admin/sellers');
    return response.data;
  },
  deleteReview: async (id) => {
    const response = await api.delete(`/admin/reviews/${id}`);
    return response.data;
  },

  // Orders
  getOrders: async (params) => {
    const response = await api.get('/admin/orders', { params });
    return response.data;
  },
  updateOrderStatus: async (orderId, status) => {
    const response = await api.patch(`/admin/orders/${orderId}/status`, { status });
    return response.data;
  },
  approvePayment: async (orderId) => {
    const response = await api.patch(`/admin/orders/${orderId}/approve-payment`);
    return response.data;
  },

  // Users
  getUsers: async () => {
    const response = await api.get('/admin/users');
    return response.data;
  },
  setUserActive: async (userId, isActive) => {
    const response = await api.patch(`/admin/users/${userId}/active`, { is_active: isActive });
    return response.data;
  },
  updateUserRole: async (userId, role) => {
    const response = await api.patch(`/users/${userId}/role`, { role });
    return response.data;
  }
};
