import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { GetTrendsUseCase } from '../use-cases/get-trends.use-case';
import type { Trend } from '../../data/services/trend.service';

export function useTrends(search?: string) {
  const [trends, setTrends] = useState<Trend[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await new GetTrendsUseCase().execute(search);
      setTrends(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load trends');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));

  return { trends, loading, error, refresh };
}
