import api from './axios';
import type {
  Bouquet,
  BouquetAdmin,
  BouquetFlower,
  BouquetPayload,
  BouquetQuote,
  ReferenceUpload,
} from '../types/api';

export const bouquetApi = {
  // The species and the price of one stem, as the shop charges them.
  flowers: async (): Promise<BouquetFlower[]> => {
    const { data } = await api.get<BouquetFlower[]>('/bouquets/flowers');
    return data;
  },
  quote: async (flowerTypes: string[], totalQuantity: number): Promise<BouquetQuote> => {
    const { data } = await api.post<BouquetQuote>('/bouquets/quote', {
      flower_types: flowerTypes,
      total_quantity: totalQuantity,
    });
    return data;
  },
  createBouquet: async (data: BouquetPayload): Promise<Bouquet> => {
    const response = await api.post<Bouquet>('/bouquets/', data);
    return response.data;
  },
  uploadReference: async (file: File): Promise<ReferenceUpload> => {
    const form = new FormData();
    form.append('file', file);
    const response = await api.post<ReferenceUpload>('/bouquets/reference-image', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
  getMyBouquets: async (): Promise<Bouquet[]> => {
    const response = await api.get<Bouquet[]>('/bouquets/me');
    return response.data;
  },
  deleteBouquet: async (id: number): Promise<void> => {
    await api.delete(`/bouquets/${id}`);
  },
  adminList: async (params: { status?: string; q?: string } = {}): Promise<BouquetAdmin[]> => {
    const { data } = await api.get<BouquetAdmin[]>('/admin/bouquets', { params });
    return data;
  },
  adminGet: async (id: number): Promise<BouquetAdmin> => {
    const { data } = await api.get<BouquetAdmin>(`/admin/bouquets/${id}`);
    return data;
  },
  adminStatus: async (id: number, status: string): Promise<BouquetAdmin> => {
    const { data } = await api.patch<BouquetAdmin>(`/admin/bouquets/${id}/status`, { status });
    return data;
  },
  adminReply: async (id: number, message: string): Promise<BouquetAdmin> => {
    const { data } = await api.post<BouquetAdmin>(`/admin/bouquets/${id}/reply`, { message });
    return data;
  },
};
