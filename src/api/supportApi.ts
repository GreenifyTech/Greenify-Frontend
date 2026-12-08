import api from './axios';

export type SupportStatus = 'open' | 'in_progress' | 'resolved' | 'closed';
export type SupportCategory = 'order' | 'plant' | 'account' | 'payment' | 'other';

export interface SupportReply {
  id: number;
  body: string;
  author_role: 'customer' | 'admin';
  author_name: string;
  created_at: string;
  mine: boolean;
}

export interface SupportTicket {
  id: number;
  subject: string;
  category: SupportCategory;
  body: string;
  status: SupportStatus;
  created_at: string;
  updated_at: string;
  reply_count: number;
  customer_name: string;
  mine: boolean;
}

export interface SupportTicketDetail extends SupportTicket {
  replies: SupportReply[];
}

export const supportApi = {
  createTicket: async (data: { subject: string; category: SupportCategory; body: string }): Promise<SupportTicket> => {
    const response = await api.post<SupportTicket>('/support/tickets', data);
    return response.data;
  },
  myTickets: async (): Promise<SupportTicket[]> => {
    const response = await api.get<SupportTicket[]>('/support/tickets');
    return response.data;
  },
  ticket: async (id: number): Promise<SupportTicketDetail> => {
    const response = await api.get<SupportTicketDetail>(`/support/tickets/${id}`);
    return response.data;
  },
  reply: async (id: number, body: string): Promise<SupportReply> => {
    const response = await api.post<SupportReply>(`/support/tickets/${id}/replies`, { body });
    return response.data;
  },
  close: async (id: number): Promise<SupportTicket> => {
    const response = await api.post<SupportTicket>(`/support/tickets/${id}/close`);
    return response.data;
  },
  adminTickets: async (params: { status?: string; q?: string } = {}): Promise<SupportTicket[]> => {
    const response = await api.get<SupportTicket[]>('/admin/support/tickets', { params });
    return response.data;
  },
  adminTicket: async (id: number): Promise<SupportTicketDetail> => {
    const response = await api.get<SupportTicketDetail>(`/admin/support/tickets/${id}`);
    return response.data;
  },
  adminStatus: async (id: number, status: SupportStatus): Promise<SupportTicket> => {
    const response = await api.patch<SupportTicket>(`/admin/support/tickets/${id}/status`, { status });
    return response.data;
  },
  adminReply: async (id: number, body: string): Promise<SupportReply> => {
    const response = await api.post<SupportReply>(`/admin/support/tickets/${id}/replies`, { body });
    return response.data;
  },
};
