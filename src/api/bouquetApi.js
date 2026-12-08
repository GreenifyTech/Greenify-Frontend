import api from './axios';

export const bouquetApi = {
  quote: async (flowerTypes, totalQuantity) => {
    const { data } = await api.post('/bouquets/quote', { flower_types: flowerTypes, total_quantity: totalQuantity });
    return data;
  },
  createBouquet: async (data) => {
    const response = await api.post('/bouquets', data);
    return response.data;
  },
  uploadReference: async (file) => {
    const form = new FormData();
    form.append('file', file);
    const response = await api.post('/bouquets/reference-image', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
  getMyBouquets: async () => {
    const response = await api.get('/bouquets/me');
    return response.data;
  },
  deleteBouquet: async (id) => {
    const response = await api.delete(`/bouquets/${id}`);
    return response.data;
  }
};
