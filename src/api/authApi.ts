import api from './axios';
import type { LoginResponse, RegisterPayload, User, UserProfile } from '../types/api';

export const authApi = {
  login: async (credentials: { email: string; password: string }): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/auth/login', credentials);
    return response.data;
  },
  register: async (userData: RegisterPayload): Promise<User> => {
    const response = await api.post<User>('/auth/register', userData);
    return response.data;
  },
  getProfile: async (): Promise<UserProfile> => {
    const response = await api.get<UserProfile>('/profile/me');
    return response.data;
  },
  forgotPassword: async (email: string): Promise<{ message?: string }> => {
    const response = await api.post<{ message?: string }>('/auth/forgot-password', { email });
    return response.data;
  },
};
