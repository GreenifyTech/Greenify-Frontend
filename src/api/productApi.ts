import api from './axios';
import type {
  Category, Product, ProductFacets, ProductList, ProductQuery, PublicStats,
} from '../types/api';

export const productApi = {
  getAllProducts: async (params?: ProductQuery): Promise<ProductList> => {
    const response = await api.get<ProductList>('/products', { params });
    return response.data;
  },
  getProduct: async (id: number | string): Promise<Product> => {
    const response = await api.get<Product>(`/products/${id}`);
    return response.data;
  },
  getProductById: async (id: number | string): Promise<Product> => {
    const response = await api.get<Product>(`/products/${id}`);
    return response.data;
  },
  getStats: async (): Promise<PublicStats> => {
    const response = await api.get<PublicStats>('/stats');
    return response.data;
  },
  getCategories: async (): Promise<Category[]> => {
    const response = await api.get<Category[]>('/categories');
    return response.data;
  },
  createCategory: async (data: { name: string; name_ar?: string; description?: string; parent_id?: number }): Promise<Category> => {
    const response = await api.post<Category>('/categories', data);
    return response.data;
  },
  updateCategory: async (id: number, data: Partial<Category>): Promise<Category> => {
    const response = await api.put<Category>(`/categories/${id}`, data);
    return response.data;
  },
  getLiveViewers: async (id: number | string): Promise<{ viewers: number }> => {
    const response = await api.get<{ viewers: number }>(`/products/${id}/live-viewers`);
    return response.data;
  },
};

export const getFacets = async (params?: ProductQuery): Promise<ProductFacets> => {
  const response = await api.get<ProductFacets>('/products/facets', { params });
  return response.data;
};
