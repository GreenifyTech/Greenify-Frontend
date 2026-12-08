import api from './axios';
import type { Review, ReviewList } from '../types/api';

export const reviewApi = {
  list: async (productId: number | string, params?: { page?: number; page_size?: number }): Promise<ReviewList> => {
    const response = await api.get<ReviewList>(`/products/${productId}/reviews`, { params });
    return response.data;
  },
  submit: async (
    productId: number | string,
    payload: { rating: number; title?: string; body?: string },
  ): Promise<Review> => {
    const response = await api.post<Review>(`/products/${productId}/reviews`, payload);
    return response.data;
  },
  remove: async (productId: number | string): Promise<void> => {
    await api.delete(`/products/${productId}/reviews`);
  },
};
