import api from './axios';

export interface ShippingTerms {
  configured: boolean;
  fee: number | null;
  free_over: number | null;
  rates?: { fee: number; governorates: string[] }[];
  no_free_shipping: boolean;
  days_min: number | null;
  days_max: number | null;
  governorates: string[];
}

export const shippingApi = {
  get: async (): Promise<ShippingTerms> => (await api.get<ShippingTerms>('/shipping')).data,
  adminGet: async (): Promise<ShippingTerms> => (await api.get<ShippingTerms>('/admin/shipping')).data,
  // Only the fields given are written; null clears one back to "not set".
  adminSave: async (changes: Partial<ShippingTerms>): Promise<ShippingTerms> =>
    (await api.put<ShippingTerms>('/admin/shipping', changes)).data,
};
