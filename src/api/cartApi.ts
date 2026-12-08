import api from './axios';
import type { Cart } from '../types/api';

export const cartApi = {
  getCart: async (): Promise<Cart> => {
    const response = await api.get<Cart>('/cart');
    return response.data;
  },
  addItem: async (productId: number | string, quantity = 1): Promise<Cart> => {
    const response = await api.post<Cart>('/cart/add', {
      product_id: Number(productId),
      quantity: Number(quantity),
    });
    return response.data;
  },
  updateItem: async (itemId: number, quantity: number): Promise<Cart> => {
    const response = await api.put<Cart>(`/cart/${itemId}`, { quantity: Number(quantity) });
    return response.data;
  },
  removeItem: async (itemId: number): Promise<Cart> => {
    const response = await api.delete<Cart>(`/cart/${itemId}`);
    return response.data;
  },
  clearCart: async (): Promise<Cart> => {
    const response = await api.delete<Cart>('/cart');
    return response.data;
  },
};
