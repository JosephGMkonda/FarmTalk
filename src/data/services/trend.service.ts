import { apiFetch } from './api-client';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

export interface Trend {
  id: number;
  title: string;
  meta: string;
  icon: string;
  link: string;
  category: string;
  created_at: string;
}

export class TrendService {
  private async parse(res: Response, fallback: string) {
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const detail = (data as any)?.detail || (data as any)?.error || `${fallback} (${res.status})`;
      throw new Error(detail);
    }
    if (Array.isArray(data)) return data;
    if (data && Array.isArray((data as any).results)) return (data as any).results;
    return [];
  }

  async listTrends(search?: string): Promise<Trend[]> {
    const suffix = search?.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
    const res = await apiFetch(`${BASE_URL}/trends/${suffix}`, { headers: { Accept: 'application/json' } });
    return this.parse(res, 'Failed to load trends') as Promise<Trend[]>;
  }
}

export default TrendService;
