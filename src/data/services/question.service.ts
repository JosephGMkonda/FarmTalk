import { apiFetch } from './api-client';
import { supabase } from '../../lib/supabase';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

export interface CreateQuestionPayload {
  title: string;
  description: string;
  category?: string;
}

export interface ApiQuestion {
  id: number;
  author: { id: number; username: string; email: string };
  title: string;
  description: string;
  category: string;
  views_count: number;
  answers_count: number;
  is_answered: boolean;
  created_at: string;
  updated_at: string;
}

export interface ApiAnswer {
  id: number;
  question: number;
  author: { id: number; username: string; email: string };
  content: string;
  created_at: string;
  updated_at: string;
}

export interface QuestionsResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: ApiQuestion[];
}

export class QuestionService {
  private async getAuthHeaders(contentType = 'application/json') {
    const { data: { session } } = await supabase.auth.getSession();
    return {
      'Content-Type': contentType,
      ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
    } as Record<string, string>;
  }

  private async parseResponse(response: Response, fallback: string) {
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      const detail =
        (data as any)?.detail ||
        (data as any)?.error ||
        (data && typeof data === 'object'
          ? Object.entries(data as Record<string, unknown>)
              .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : String(v)}`)
              .join('\n')
          : null);
      throw new Error(detail || `${fallback} (${response.status})`);
    }
    return data;
  }

  async listQuestions(params?: { category?: string; search?: string; answered?: 'true' | 'false' }): Promise<QuestionsResponse | ApiQuestion[]> {
    const headers = await this.getAuthHeaders();
    const qs = new URLSearchParams();
    if (params?.category && params.category !== 'All') qs.set('category', params.category);
    if (params?.search) qs.set('search', params.search);
    if (params?.answered) qs.set('answered', params.answered);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    const response = await apiFetch(`${BASE_URL}/questions/${suffix}`, { method: 'GET', headers });
    return this.parseResponse(response, 'Failed to load questions');
  }

  async createQuestion(payload: CreateQuestionPayload): Promise<ApiQuestion> {
    const headers = await this.getAuthHeaders();
    const response = await apiFetch(`${BASE_URL}/questions/`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });
    return this.parseResponse(response, 'Failed to create question') as Promise<ApiQuestion>;
  }

  async getQuestion(id: string | number): Promise<ApiQuestion> {
    const headers = await this.getAuthHeaders();
    const response = await apiFetch(`${BASE_URL}/questions/${id}/`, { method: 'GET', headers });
    return this.parseResponse(response, 'Failed to load question') as Promise<ApiQuestion>;
  }

  async listAnswers(questionId: string | number): Promise<ApiAnswer[]> {
    const headers = await this.getAuthHeaders();
    const response = await apiFetch(`${BASE_URL}/questions/${questionId}/answers/`, { method: 'GET', headers });
    const data = await this.parseResponse(response, 'Failed to load answers');
    if (Array.isArray(data)) return data as ApiAnswer[];
    if (data && Array.isArray((data as any).results)) return (data as any).results as ApiAnswer[];
    return [];
  }

  async createAnswer(questionId: string | number, content: string): Promise<ApiAnswer> {
    const headers = await this.getAuthHeaders();
    const response = await apiFetch(`${BASE_URL}/questions/${questionId}/answers/`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ content }),
    });
    return this.parseResponse(response, 'Failed to post answer') as Promise<ApiAnswer>;
  }
}

export default QuestionService;

