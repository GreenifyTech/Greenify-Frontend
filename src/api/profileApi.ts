import api from './axios';
import type { UserProfile } from '../types/api';

export const profileApi = {
  getMe: async (): Promise<UserProfile> => {
    const response = await api.get<UserProfile>('/profile/me');
    return response.data;
  },
  updateMe: async (data: Partial<UserProfile>): Promise<UserProfile> => {
    const response = await api.put<UserProfile>('/profile/me', data);
    return response.data;
  },
  uploadImage: async (file: File): Promise<{ profile_image: string }> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post<{ profile_image: string }>('/profile/me/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
};
