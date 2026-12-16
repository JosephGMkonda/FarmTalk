import { apiFetch } from './api-client';
import { supabase } from '../../lib/supabase';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

export interface SuggestedUser {
  id: number;
  username: string;
  email: string;
  avatar_url?: string | null;
  follower_count: number;
}

export interface AppUser {
  id: number;
  username: string;
  email: string;
  avatar_url: string | null;
  bio: string | null;
  farmType: string | null;
  follower_count: number;
  following_count: number;
  is_following: boolean;
  follow_id: number | null;
  can_message: boolean;
}

export interface FollowRecord {
  id: number;
  follower: number;
  follower_name: string;
  following: number;
  following_name: string;
  created_at: string;
}

export class FollowService {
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
        (data && typeof data === 'object' ? Object.entries(data as Record<string, unknown>).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : String(v)}`).join('\n') : null);
      throw new Error(detail || `${fallback} (${res.status})`);
    }
    return data;
  }

  async getSuggestedUsers(): Promise<SuggestedUser[]> {
    const res = await apiFetch(`${BASE_URL}/Follow/suggested/`, { headers: await this.getAuthHeaders(false) });
    const data = await this.parse(res, 'Failed to load suggested users');
    return Array.isArray(data) ? data : [];
  }

  async listAllUsers(options: { followingOnly?: boolean; search?: string } = {}): Promise<AppUser[]> {
    const params = new URLSearchParams();
    if (options.followingOnly) params.append('following', 'true');
    if (options.search?.trim()) params.append('search', options.search.trim());
    const suffix = params.toString() ? `?${params.toString()}` : '';
    const res = await apiFetch(`${BASE_URL}/Follow/all-users/${suffix}`, {
      headers: await this.getAuthHeaders(false),
    });
    const data = await this.parse(res, 'Failed to load users');
    return Array.isArray(data) ? data : [];
  }

  async getMyFollowing(): Promise<FollowRecord[]> {
    const res = await apiFetch(`${BASE_URL}/Follow/`, { headers: await this.getAuthHeaders(false) });
    const data = await this.parse(res, 'Failed to load following');
    if (Array.isArray(data)) return data;
    if (data && Array.isArray((data as any).results)) return (data as any).results;
    return [];
  }

  async followUser(userId: number): Promise<FollowRecord> {
    const res = await apiFetch(`${BASE_URL}/Follow/`, {
      method: 'POST',
      headers: await this.getAuthHeaders(true),
      body: JSON.stringify({ following: userId }),
    });
    return this.parse(res, 'Failed to follow user') as Promise<FollowRecord>;
  }

  async unfollow(followId: number): Promise<void> {
    const res = await apiFetch(`${BASE_URL}/Follow/${followId}/`, {
      method: 'DELETE',
      headers: await this.getAuthHeaders(false),
    });
    if (!res.ok && res.status !== 204) {
      const data = await res.json().catch(() => null);
      const detail = (data as any)?.detail || `Failed to unfollow (${res.status})`;
      throw new Error(detail);
    }
  }
}

export default FollowService;

