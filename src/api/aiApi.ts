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
};
