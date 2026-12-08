import api from './axios';
import type { Product, ProductList, ProductQuery, SellerOrderLine, SellerOverview } from '../types/api';

export const sellerApi = {
  getOverview: async (): Promise<SellerOverview> => {
    const response = await api.get<SellerOverview>('/seller/overview');
    return response.data;
  },
  getProducts: async (params?: ProductQuery): Promise<ProductList> => {
    const response = await api.get<ProductList>('/seller/products', { params });
    return response.data;
  },
  createProduct: async (formData: FormData): Promise<Product> => {
    const response = await api.post<Product>('/seller/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
  updateProduct: async (id: number, formData: FormData): Promise<Product> => {
    const response = await api.put<Product>(`/seller/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
  deleteProduct: async (id: number): Promise<void> => {
    await api.delete(`/seller/products/${id}`);
  },
  getOrders: async (params?: { status?: string }): Promise<SellerOrderLine[]> => {
    const response = await api.get<SellerOrderLine[]>('/seller/orders', { params });
    return response.data;
  },
  setLineStatus: async (itemId: number, status: string): Promise<SellerOrderLine> => {
    const response = await api.patch<SellerOrderLine>(`/seller/orders/${itemId}`, { status });
    return response.data;
  },
};
