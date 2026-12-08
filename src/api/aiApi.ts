import api from './axios';
import type { DiagnosisAnswer, Lang } from '../types/api';

export const aiApi = {
  diagnose: async (
    symptoms: string,
    options: { lang?: Lang; mode?: 'fast' | 'model' } = {},
  ): Promise<DiagnosisAnswer> => {
    const response = await api.post<DiagnosisAnswer>('/ai/diagnose', {
      symptoms,
      lang: options.lang ?? 'en',
      mode: options.mode ?? 'model',
    });
    return response.data;
  },
};
