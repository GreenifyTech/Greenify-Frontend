import api from './axios';
import type {
  ActivityRow, AdminOrderLine, AdminStats, KnowledgeEntry, KnowledgeOverview, AnalyticsSummary, AdminSellerRow, Category, Order, Product, SellerApplicationAdmin, User,
} from '../types/api';

export const adminApi = {
  getKnowledge: async (params: { q?: string; kind?: string } = {}): Promise<KnowledgeOverview> => {
    const response = await api.get<KnowledgeOverview>('/admin/knowledge', { params });
    return response.data;
  },
  saveKnowledge: async (key: string, values: Record<string, string>): Promise<KnowledgeEntry> => {
    const response = await api.put<KnowledgeEntry>(`/admin/knowledge/${key}`, values);
    return response.data;
  },
  resetKnowledge: async (key: string): Promise<KnowledgeEntry> => {
    const response = await api.delete<KnowledgeEntry>(`/admin/knowledge/${key}`);
    return response.data;
  },

  getActivity: async (params: { entity_type?: string; action?: string; q?: string; limit?: number; date_from?: string; date_to?: string } = {}): Promise<ActivityRow[]> => {
    const response = await api.get<ActivityRow[]>('/admin/activity', { params });
    return response.data;
  },

  getStats: async (): Promise<AdminStats> => {
    const response = await api.get<AdminStats>('/admin/stats');
    return response.data;
  },

  getAnalyticsSummary: async (days = 0): Promise<AnalyticsSummary> => {
    const response = await api.get<AnalyticsSummary>('/analytics/summary', { params: { days } });
    return response.data;
  },

  createProduct: async (data: Partial<Product>): Promise<Product> => {
    const response = await api.post<Product>('/products', data);
    return response.data;
  },
  updateProduct: async (id: number, data: Partial<Product>): Promise<Product> => {
    const response = await api.put<Product>(`/products/${id}`, data);
    return response.data;
  },
  deleteProduct: async (id: number): Promise<void> => {
    await api.delete(`/products/${id}`);
  },

  setProductActive: async (id: number, isActive: boolean): Promise<Product> => {
    const response = await api.patch<Product>(`/admin/products/${id}/active`, { is_active: isActive });
    return response.data;
  },
  getOrderLines: async (params?: { status?: string; page?: number; page_size?: number }): Promise<AdminOrderLine[]> => {
    const response = await api.get<AdminOrderLine[]>('/admin/order-lines', { params });
    return response.data;
  },
  getSellers: async (): Promise<AdminSellerRow[]> => {
    const response = await api.get<AdminSellerRow[]>('/admin/sellers');
    return response.data;
  },
  deleteReview: async (id: number): Promise<void> => {
    await api.delete(`/admin/reviews/${id}`);
  },

  getOrders: async (params?: { status?: string; page?: number; page_size?: number }): Promise<Order[]> => {
    const response = await api.get<Order[]>('/admin/orders', { params });
    return response.data;
  },
  getOrder: async (orderId: number | string): Promise<any> => {
    const response = await api.get(`/admin/orders/${orderId}`);
    return response.data;
  },
  updateOrderStatus: async (orderId: number, status: string): Promise<Order> => {
    const response = await api.patch<Order>(`/admin/orders/${orderId}/status`, { status });
    return response.data;
  },

  getSellerApplications: async (params: { status?: string } = {}): Promise<SellerApplicationAdmin[]> => {
    const response = await api.get<SellerApplicationAdmin[]>('/admin/seller-applications', { params });
    return response.data;
  },
  approveSellerApplication: async (id: number): Promise<SellerApplicationAdmin> => {
    const response = await api.post<SellerApplicationAdmin>(`/admin/seller-applications/${id}/approve`);
    return response.data;
  },
  rejectSellerApplication: async (id: number, reason: string): Promise<SellerApplicationAdmin> => {
    const response = await api.post<SellerApplicationAdmin>(`/admin/seller-applications/${id}/reject`, { reason });
    return response.data;
  },
  getUsers: async (): Promise<User[]> => {
    const response = await api.get<User[]>('/admin/users');
    return response.data;
  },
  setUserActive: async (userId: number, isActive: boolean): Promise<User> => {
    const response = await api.patch<User>(`/admin/users/${userId}/active`, { is_active: isActive });
    return response.data;
  },
  updateUserRole: async (userId: number, role: string): Promise<User> => {
    const response = await api.patch<User>(`/users/${userId}/role`, { role });
    return response.data;
  },
};

export type { Category };
