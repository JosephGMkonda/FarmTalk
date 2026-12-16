import { apiFetch } from './api-client';
import { supabase } from '../../lib/supabase';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

export interface ChatUser {
  id: number;
  username: string;
  email: string;
  avatar_url: string | null;
  bio?: string | null;
  farmType?: string | null;
}

export interface ChatMessage {
  id: number;
  conversation: number;
  sender: number;
  sender_name: string;
  sender_avatar: string | null;
  body: string;
  created_at: string;
  read_at: string | null;
  is_mine: boolean;
}

export interface ChatConversation {
  id: number;
  other_user: ChatUser;
  last_message: ChatMessage | null;
  unread_count: number;
  created_at: string;
  updated_at: string;
}

export class ChatService {
  private async getAuthHeaders(json = true) {
    const { data: { session } } = await supabase.auth.getSession();
    return {
      ...(json ? { 'Content-Type': 'application/json' } : {}),
      ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
    } as Record<string, string>;
  }

  private async parse(res: Response, fallback: string) {
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const detail = (data as any)?.detail || (data as any)?.error ||
        (data && typeof data === 'object'
          ? Object.entries(data as Record<string, unknown>).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : String(v)}`).join('\n')
          : null);
      throw new Error(detail || `${fallback} (${res.status})`);
    }
    return data;
  }

  async getEligibleUserIds(): Promise<number[]> {
    const res = await apiFetch(`${BASE_URL}/chat/eligible/`, { headers: await this.getAuthHeaders(false) });
    const data = await this.parse(res, 'Failed to load chat contacts');
    return Array.isArray((data as any)?.user_ids) ? (data as any).user_ids : [];
  }

  async getContacts(): Promise<ChatUser[]> {
    const res = await apiFetch(`${BASE_URL}/chat/contacts/`, { headers: await this.getAuthHeaders(false) });
    const data = await this.parse(res, 'Failed to load chat contacts');
    return Array.isArray(data) ? data as ChatUser[] : [];
  }

  async listConversations(): Promise<ChatConversation[]> {
    const res = await apiFetch(`${BASE_URL}/chat/conversations/`, { headers: await this.getAuthHeaders(false) });
    const data = await this.parse(res, 'Failed to load conversations');
    if (Array.isArray(data)) return data as ChatConversation[];
    if (data && Array.isArray((data as any).results)) return (data as any).results;
    return [];
  }

  async openConversation(otherUserId: number): Promise<ChatConversation> {
    const res = await apiFetch(`${BASE_URL}/chat/conversations/`, {
      method: 'POST',
      headers: await this.getAuthHeaders(true),
      body: JSON.stringify({ user_id: otherUserId }),
    });
    return this.parse(res, 'Failed to start conversation') as Promise<ChatConversation>;
  }

  async listMessages(conversationId: number): Promise<ChatMessage[]> {
    const res = await apiFetch(`${BASE_URL}/chat/conversations/${conversationId}/messages/`, {
      headers: await this.getAuthHeaders(false),
    });
    const data = await this.parse(res, 'Failed to load messages');
    if (Array.isArray(data)) return data as ChatMessage[];
    if (data && Array.isArray((data as any).results)) return (data as any).results;
    return [];
  }

  async sendMessage(conversationId: number, body: string): Promise<ChatMessage> {
    const res = await apiFetch(`${BASE_URL}/chat/conversations/${conversationId}/messages/`, {
      method: 'POST',
      headers: await this.getAuthHeaders(true),
      body: JSON.stringify({ body }),
    });
    return this.parse(res, 'Failed to send message') as Promise<ChatMessage>;
  }

  async markRead(conversationId: number): Promise<void> {
    const res = await apiFetch(`${BASE_URL}/chat/conversations/${conversationId}/read/`, {
      method: 'POST',
      headers: await this.getAuthHeaders(true),
      body: JSON.stringify({}),
    });
    await this.parse(res, 'Failed to mark messages as read');
  }
}

export default ChatService;

