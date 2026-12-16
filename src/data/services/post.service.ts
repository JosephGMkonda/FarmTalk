import { apiFetch } from './api-client';
import { supabase } from '../../lib/supabase';
import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system/legacy';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

export interface CreatePostPayload {
  title: string;
  content: string;
  postType?: string;
  tagsNames?: string[];
  media?: { uri: string; name: string; type: string }[];
}

export interface UpdatePostPayload {
  title?: string;
  content?: string;
  postType?: string;
  tagsNames?: string[];
  media?: { uri: string; name: string; type: string }[];
}

export interface ApiPost {
  id: number;
  author: {
    id: number;
    username: string;
    email: string;
    avatar_url?: string;
    bio?: string;
    farmType?: string;
  };
  title: string;
  content: string;
  post_type: string;
  tags: { id: number; name: string; slug: string }[];
  media_files: { id: number; file?: string; file_url?: string; thumbnail_url?: string; media_type: string }[];
  is_liked: boolean;
  comments_count: number;
  like_count: number;
  view_count: number;
  share_count: number;
  comment_count: number;
  created_at: string;
  updated_at: string;
}

export interface PostsResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: ApiPost[];
}

export interface ApiComment {
  id: number;
  author: string;
  post: number;
  content: string;
  parent: number | null;
  created_at: string;
  updated_at: string;
}

export class PostService {
  private async getAuthHeaders(contentType?: string) {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    return {
      ...(contentType ? { 'Content-Type': contentType } : {}),
      ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
    } as Record<string, string>;
  }

  private async parseResponse(response: Response, fallback: string) {
    const responseData = await response.json().catch(() => null);
    if (!response.ok) {
      const detail =
        (responseData as any)?.detail ||
        (responseData as any)?.error ||
        (responseData && typeof responseData === 'object'
          ? Object.entries(responseData as Record<string, unknown>)
              .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : String(v)}`)
              .join('\n')
          : null);
      throw new Error(detail || `${fallback} (${response.status})`);
    }
    return responseData;
  }

  private async prepareMediaBase64(mediaItems: { uri: string; name: string; type: string }[]) {
    const prepared = [] as { name: string; type: string; data: string }[];
    for (const file of mediaItems) {
      const isVideo = (file.type || '').startsWith('video');
      if (isVideo) {
        const base64 = await FileSystem.readAsStringAsync(file.uri, { encoding: 'base64' });
        prepared.push({
          name: file.name || `video-${Date.now()}.mp4`,
          type: file.type || 'video/mp4',
          data: base64,
        });
      } else {
        const manipulated = await ImageManipulator.manipulateAsync(
          file.uri,
          [],
          { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG, base64: true }
        );
        prepared.push({
          name: (file.name || 'photo.jpg').replace(/\.[^.]+$/, '.jpg'),
          type: 'image/jpeg',
          data: manipulated.base64 || '',
        });
      }
    }
    return prepared;
  }

  async createPost({ title, content, postType, tagsNames, media }: CreatePostPayload) {
    const headers = await this.getAuthHeaders();

    const mediaItems = media || [];

    // If there are media files, send as JSON with base64 (reliable on Expo/RN).
    if (mediaItems.length > 0) {
      const media_base64 = await this.prepareMediaBase64(mediaItems);

      const response = await apiFetch(`${BASE_URL}/posts/`, {
        method: 'POST',
        headers: {
          ...headers,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          content,
          post_type: postType || 'advice',
          tags_names: tagsNames || [],
          media_base64,
        }),
      });

      return this.parseResponse(response, 'Failed to create post');
    }

    // No media: multipart is fine
    const formData = new FormData();
    formData.append('title', title);
    formData.append('content', content);
    formData.append('post_type', postType || 'advice');
    (tagsNames || []).forEach((tag) => {
      formData.append('tags_names', tag);
    });

    const response = await apiFetch(`${BASE_URL}/posts/`, {
      method: 'POST',
      headers,
      body: formData,
    });

    return this.parseResponse(response, 'Failed to create post');
  }

  async updatePost(postId: string | number, payload: UpdatePostPayload): Promise<ApiPost> {
    const headers = await this.getAuthHeaders('application/json');
    const media_base64 = payload.media?.length
      ? await this.prepareMediaBase64(payload.media)
      : undefined;
    const response = await apiFetch(`${BASE_URL}/posts/${postId}/`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({
        ...(payload.title !== undefined ? { title: payload.title } : {}),
        ...(payload.content !== undefined ? { content: payload.content } : {}),
        ...(payload.postType !== undefined ? { post_type: payload.postType } : {}),
        ...(payload.tagsNames !== undefined ? { tags_names: payload.tagsNames } : {}),
        ...(media_base64?.length ? { media_base64 } : {}),
      }),
    });
    return (await this.parseResponse(response, 'Failed to update post')) as ApiPost;
  }

  async deletePost(postId: string | number): Promise<void> {
    const headers = await this.getAuthHeaders();
    const response = await apiFetch(`${BASE_URL}/posts/${postId}/`, {
      method: 'DELETE',
      headers,
    });
    if (!response.ok && response.status !== 204) {
      await this.parseResponse(response, 'Failed to delete post');
    }
  }

  async listPosts(): Promise<PostsResponse> {
    const headers = await this.getAuthHeaders();
    const response = await apiFetch(`${BASE_URL}/posts/`, {
      method: 'GET',
      headers,
    });

    return (await this.parseResponse(response, 'Failed to load posts')) as PostsResponse;
  }

  async toggleLike(postId: string | number): Promise<{ status: string; like_count: number }> {
    const headers = await this.getAuthHeaders();
    const response = await apiFetch(`${BASE_URL}/posts/${postId}/like/`, {
      method: 'POST',
      headers,
    });
    return (await this.parseResponse(response, 'Failed to update like')) as {
      status: string;
      like_count: number;
    };
  }

  async listComments(postId: string | number): Promise<ApiComment[]> {
    const headers = await this.getAuthHeaders();
    const response = await apiFetch(`${BASE_URL}/Comments/?post=${postId}`, {
      method: 'GET',
      headers,
    });
    const data = await this.parseResponse(response, 'Failed to load comments');
    // handle paginated or plain list
    if (Array.isArray(data)) return data as ApiComment[];
    if (data && Array.isArray((data as any).results)) return (data as any).results as ApiComment[];
    return [];
  }

  async createComment(payload: { post: number; content: string; parent?: number | null }): Promise<ApiComment> {
    const headers = await this.getAuthHeaders('application/json');
    const response = await apiFetch(`${BASE_URL}/Comments/`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    return (await this.parseResponse(response, 'Failed to add comment')) as ApiComment;
  }

  async getPost(postId: string | number): Promise<ApiPost> {
    const headers = await this.getAuthHeaders();
    const response = await apiFetch(`${BASE_URL}/posts/${postId}/`, {
      method: 'GET',
      headers,
    });
    return (await this.parseResponse(response, 'Failed to load post')) as ApiPost;
  }
}

export default PostService;

