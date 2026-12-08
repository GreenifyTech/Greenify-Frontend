import api from './axios';

export interface ShippingTerms {
  configured: boolean;
  fee: number | null;
  free_over: number | null;
  no_free_shipping: boolean;
  days_min: number | null;
  days_max: number | null;
  governorates: string[];
}

export const shippingApi = {
  get: async (): Promise<ShippingTerms> => (await api.get<ShippingTerms>('/shipping')).data,
};
