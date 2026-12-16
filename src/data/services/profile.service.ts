import { apiFetch } from './api-client';
import { supabase } from '../../lib/supabase';
import * as ImageManipulator from 'expo-image-manipulator';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

export interface ApiProfile {
  id: number;
  username: string;
  email: string;
  bio: string;
  avatar_url: string;
  phone_number: string;
  farmType: string;
  location: string;
  experience: string;
  interests: string;
  profile_completed: boolean;
}

export interface ProfileResponse {
  profile: ApiProfile;
  post_count: number;
  follower_count: number;
  following_count: number;
}

export interface UpdateProfilePayload {
  bio?: string;
  location?: string;
  farmType?: string;
  phone_number?: string;
  experience?: string;
  interests?: string;
  avatar_url?: string;
  avatar_upload?: { uri: string; name: string; type: string };
}

export class ProfileService {
  private async getAuthHeaders(json = false) {
    const { data: { session } } = await supabase.auth.getSession();
    return {
      ...(json ? { 'Content-Type': 'application/json' } : {}),
      ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
    } as Record<string, string>;
  }

  private async parse(response: Response, fallback: string) {
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      const detail =
        (data as any)?.detail || (data as any)?.error ||
        (data && typeof data === 'object'
          ? Object.entries(data as Record<string, unknown>).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : String(v)}`).join('\n')
          : null);
      throw new Error(detail || `${fallback} (${response.status})`);
    }
    return data;
  }

  async getMyProfile(): Promise<ProfileResponse> {
    const headers = await this.getAuthHeaders();
    const res = await apiFetch(`${BASE_URL}/userprofile/profile/`, { headers });
    return this.parse(res, 'Failed to load profile') as Promise<ProfileResponse>;
  }

  async updateMyProfile(payload: UpdateProfilePayload): Promise<ApiProfile> {
    const { avatar_upload, ...rest } = payload;
    let avatar_base64: string | undefined;
    let avatar_name: string | undefined;
    let avatar_type: string | undefined;

    if (avatar_upload && avatar_upload.uri) {
      const manipulated = await ImageManipulator.manipulateAsync(
        avatar_upload.uri,
        [{ resize: { width: 1024 } }],
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG, base64: true }
      );
      avatar_base64 = manipulated.base64;
      avatar_name = (avatar_upload.name || 'avatar.jpg').replace(/\.[^.]+$/, '.jpg');
      avatar_type = 'image/jpeg';
    }

    const headers = await this.getAuthHeaders(true);
    const body: Record<string, any> = { ...rest };
    if (avatar_base64) {
      body.avatar_base64 = avatar_base64;
      body.avatar_name = avatar_name;
      body.avatar_type = avatar_type;
    }

    const res = await apiFetch(`${BASE_URL}/userprofile/profile/update/`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify(body),
    });
    return this.parse(res, 'Failed to update profile') as Promise<ApiProfile>;
  }
}

export default ProfileService;

