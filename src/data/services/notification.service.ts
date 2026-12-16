import { apiFetch } from './api-client';
import { supabase } from '../../lib/supabase';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

export interface ApiNotification {
  id: number;
  recipient: number;
  sender: { id: number; username: string; email: string; avatar_url?: string | null } | null;
  notif_type: 'like' | 'comment' | 'follow' | 'system' | string;
  message: string;
  link: string | null;
  read: boolean;
  created_at: string;
}

export class NotificationService {
  private async getAuthHeaders(json = false) {
    const { data: { session } } = await supabase.auth.getSession();
    return {
      ...(json ? { 'Content-Type': 'application/json' } : {}),
      ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
    } as Record<string, string>;
  }

  private async parse(res: Response, fallback: string) {
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const detail = (data as any)?.detail || (data as any)?.error || `${fallback} (${res.status})`;
      throw new Error(detail);
    }
    return data;
  }

  async list(): Promise<ApiNotification[]> {
    const res = await apiFetch(`${BASE_URL}/notifications/`, { headers: await this.getAuthHeaders() });
    const data = await this.parse(res, 'Failed to load notifications');
    if (Array.isArray(data)) return data;
    if (data && Array.isArray((data as any).results)) return (data as any).results;
    return [];
  }

  async unreadCount(): Promise<number> {
    const res = await apiFetch(`${BASE_URL}/notifications/unread-count/`, { headers: await this.getAuthHeaders() });
    const data = await this.parse(res, 'Failed to load unread count');
    return Number((data as any)?.unread_count || 0);
  }

  async markAllRead(): Promise<void> {
    const res = await apiFetch(`${BASE_URL}/notifications/mark_all_as_read/`, {
      method: 'POST',
      headers: await this.getAuthHeaders(true),
      body: JSON.stringify({}),
    });
    await this.parse(res, 'Failed to mark notifications as read');
  }

  async markRead(id: number): Promise<void> {
    const res = await apiFetch(`${BASE_URL}/notifications/${id}/mark_as_read/`, {
      method: 'POST',
      headers: await this.getAuthHeaders(true),
      body: JSON.stringify({}),
    });
    await this.parse(res, 'Failed to mark notification as read');
  }
}

export default NotificationService;

