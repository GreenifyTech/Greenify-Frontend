import type { AxiosError } from 'axios';

import api from './axios';
import type { DiagnosisAnswer, Lang } from '../types/api';

// One place decides the language of a doctor question, so the doctor page and
// the floating doctor can never disagree: an explicit lang wins, otherwise the
// site's own language is used.
const currentLang = (): Lang => {
  if (typeof localStorage === 'undefined') return 'en';
  return localStorage.getItem('lang') === 'ar' ? 'ar' : 'en';
};

export interface AssistantProduct {
  id: number;
  name: string;
  name_ar?: string | null;
  price: number;
  stock: number;
  image_url?: string | null;
  category?: string | null;
}

export interface AssistantAction {
  id: string;
  label: string;
  prompt?: string;
  to?: string;
}

export interface AssistantAnswer {
  answer: string;
  source: string;
  health_handoff: boolean;
  products: AssistantProduct[];
  quick_actions: AssistantAction[];
}

export interface AssistantTurn {
  role: 'user' | 'assistant';
  text: string;
}

export const aiApi = {
  diagnose: async (
    symptoms: string,
    options: { lang?: Lang; mode?: 'fast' | 'model' } = {},
  ): Promise<DiagnosisAnswer> => {
    try {
      const response = await api.post<DiagnosisAnswer>(
        '/ai/diagnose',
        {
          symptoms,
          lang: options.lang ?? currentLang(),
          mode: options.mode ?? 'model',
        },
        { skipAuthRedirect: true },
      );
      return response.data;
    } catch (error) {
      const status = (error as AxiosError).response?.status;
      if (status === 401 || status === 403) {
        // The doctor answers signed-in customers only; the screen that asked
        // shows the way in rather than the page jumping away.
        const refusal = new Error('auth_required') as Error & { code?: string };
        refusal.code = 'auth';
        throw refusal;
      }
      throw error;
    }
  },

  // The photo path: the picture goes up with the words, and the answer comes
  // back with one real product from our own catalogue.
  diagnosePhoto: async (formData: FormData): Promise<DiagnosisAnswer> => {
    try {
      const response = await api.post<DiagnosisAnswer>('/ai/diagnose-photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        skipAuthRedirect: true,
      });
      return response.data;
    } catch (error) {
      const status = (error as AxiosError).response?.status;
      if (status === 401 || status === 403) {
        const refusal = new Error('auth_required') as Error & { code?: string };
        refusal.code = 'auth';
        throw refusal;
      }
      throw error;
    }
  },

  // The general shop assistant: a short reply, the real catalogue rows it may
  // mention, and the quick actions the shop can honestly offer.
  assistant: async (
    message: string,
    options: { lang?: Lang; history?: AssistantTurn[] } = {},
  ): Promise<AssistantAnswer> => {
    try {
      const response = await api.post<AssistantAnswer>(
        '/ai/assistant',
        {
          message,
          lang: options.lang ?? currentLang(),
          history: options.history ?? [],
        },
        { skipAuthRedirect: true },
      );
      return response.data;
    } catch (error) {
      const status = (error as AxiosError).response?.status;
      if (status === 401 || status === 403) {
        const refusal = new Error('auth_required') as Error & { code?: string };
        refusal.code = 'auth';
        throw refusal;
      }
      throw error;
    }
  },
};
