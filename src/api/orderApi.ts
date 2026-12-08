import api from './axios';
import type { Order, OrderCreatePayload, OrderCreateResponse } from '../types/api';

export const orderApi = {
  placeOrder: async (orderData: OrderCreatePayload): Promise<OrderCreateResponse> => {
    const response = await api.post<OrderCreateResponse>('/orders', orderData);
    return response.data;
  },
  getMyOrders: async (params?: { page?: number; page_size?: number; status?: string }): Promise<Order[]> => {
    const response = await api.get<Order[]>('/orders/me', { params });
    return response.data;
  },
  cancelOrder: async (orderId: number): Promise<Order> => {
    const response = await api.post<Order>(`/orders/${orderId}/cancel`);
    return response.data;
  },
  getOrder: async (orderId: number | string): Promise<Order> => {
    const response = await api.get<Order>(`/orders/${orderId}`);
    return response.data;
  },
  uploadPaymentProof: async (orderId: number, file: File): Promise<Order> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post<Order>(`/orders/${orderId}/upload-proof`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
};
