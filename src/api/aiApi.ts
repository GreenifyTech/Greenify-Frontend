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
    const response = await api.post<DiagnosisAnswer>('/ai/diagnose', {
      symptoms,
      lang: options.lang ?? currentLang(),
      mode: options.mode ?? 'model',
    });
    return response.data;
  },
};
