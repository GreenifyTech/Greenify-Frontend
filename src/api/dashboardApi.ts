import api from './axios';

export interface DashFigure {
  value: number | null;
  previous: number | null;
  change_pct: number | null;
  reason: string | null;
}

export interface DashboardData {
  window: { key: string; days: number; start: string; end: string };
  compare: { start: string; end: string };
  today: { pending_orders: number; out_of_stock: number; stale_tickets: number };
  figures: Record<string, DashFigure>;
  trend: { date: string; revenue: number; orders: number }[];
  sparkline_ready: boolean;
  funnel: { stage: string; count: number; step_rate: number | null; reason: string | null }[];
  mix: { name: string; name_ar: string | null; revenue: number; share: number }[];
  movers: { top: { name: string; name_ar: string | null; units: number }[]; slow: { name: string; name_ar: string | null; units: number }[]; ranked: boolean };
  thresholds: Record<string, number>;
  sample: { included: boolean; rows_in_window: number; rows_available: number };
}

export interface ReportBlock<T> {
  rows: T[];
  total?: number;
  reason: string | null;
}

export interface DashboardReports {
  window: string;
  searches: ReportBlock<{ query: string; count: number }>;
  products: ReportBlock<{ name: string; name_ar: string | null; units: number }>;
  questions: {
    total: number;
    groups: {
      condition: string;
      condition_ar: string;
      no_match: boolean;
      count: number;
      share: number;
      example: string;
    }[];
    reason: string | null;
  };
}

export const dashboardApi = {
  reports: async (window: string): Promise<DashboardReports> => {
    const response = await api.get<DashboardReports>('/admin/dashboard/reports', { params: { window } });
    return response.data;
  },
  get: async (window: string, includeSample = false): Promise<DashboardData> => {
    const response = await api.get<DashboardData>('/admin/dashboard', {
      params: { window, include_sample: includeSample },
    });
    return response.data;
  },
};
