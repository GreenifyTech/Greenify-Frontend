import api from './axios';
import type { LoginResponse, RegisterPayload, User, UserProfile } from '../types/api';

export const authApi = {
  login: async (credentials: { email: string; password: string }): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/auth/login', credentials);
    return response.data;
  },
  me: async (): Promise<User> => {
    const response = await api.get<User>('/auth/me');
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
  // The answer says whether a code was actually sent. The screen must show that,
  // not assume it: with no mailbox connected the shop refuses and says so.
  requestPasswordReset: async (
    email: string,
  ): Promise<{ status: string; delivery: boolean; expires_minutes: number | null }> => {
    const response = await api.post('/auth/password-reset/request', { email });
    return response.data;
  },
  // The link's way in: the token is the whole credential, so no address travels.
  confirmPasswordResetToken: async (payload: {
    token: string;
    new_password: string;
  }): Promise<{ status: string }> => {
    const response = await api.post('/auth/password-reset/confirm-token', payload);
    return response.data;
  },
  confirmPasswordReset: async (payload: {
    email: string;
    code: string;
    new_password: string;
  }): Promise<{ status: string }> => {
    const response = await api.post('/auth/password-reset/confirm', payload);
    return response.data;
  },
};
