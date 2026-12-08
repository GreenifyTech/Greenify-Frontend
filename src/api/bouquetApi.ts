import api from './axios';
import type { Bouquet, BouquetPayload, BouquetQuote, ReferenceUpload } from '../types/api';

export const bouquetApi = {
  quote: async (flowerTypes: string[], totalQuantity: number): Promise<BouquetQuote> => {
    const { data } = await api.post<BouquetQuote>('/bouquets/quote', {
      flower_types: flowerTypes,
      total_quantity: totalQuantity,
    });
    return data;
  },
  createBouquet: async (data: BouquetPayload): Promise<Bouquet> => {
    const response = await api.post<Bouquet>('/bouquets', data);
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
};
