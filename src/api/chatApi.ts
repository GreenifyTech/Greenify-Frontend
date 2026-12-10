import api from './axios';

// The assistant keeps one conversation per customer, so a refresh, a different
// page or a new day reopens the same thread instead of starting over.
export interface ChatThread {
  id: number;
  channel: string;
  title: string;
  message_count: number;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface ChatMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  lang?: string | null;
  payload?: unknown;
  created_at?: string | null;
}

const CHANNEL = 'assistant';

export const chatApi = {
  threads: async (): Promise<ChatThread[]> => {
    const response = await api.get('/chat/threads', { params: { channel: CHANNEL, limit: 10 } });
    return response.data?.threads ?? [];
  },

  createThread: async (title?: string): Promise<ChatThread> => {
    const response = await api.post('/chat/threads', {
      channel: CHANNEL,
      title: (title || '').trim().slice(0, 120) || undefined,
    });
    return response.data;
  },

  messages: async (threadId: number): Promise<ChatMessage[]> => {
    const response = await api.get(`/chat/threads/${threadId}/messages`, { params: { limit: 50 } });
    return response.data?.messages ?? [];
  },

  addMessage: async (
    threadId: number,
    body: { role: 'user' | 'assistant'; content: string; lang?: string; payload?: unknown },
  ): Promise<ChatMessage> => {
    const response = await api.post(`/chat/threads/${threadId}/messages`, body);
    return response.data;
  },
};
