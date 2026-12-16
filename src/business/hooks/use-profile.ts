import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { GetMyProfileUseCase } from '../use-cases/get-my-profile.use-case';
import type { ApiProfile } from '../../data/services/profile.service';

export function useProfile() {
  const [profile, setProfile] = useState<ApiProfile | null>(null);
  const [counts, setCounts] = useState({ posts: 0, followers: 0, following: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await new GetMyProfileUseCase().execute();
      setProfile(data.profile);
      setCounts({
        posts: data.post_count ?? 0,
        followers: data.follower_count ?? 0,
        following: data.following_count ?? 0,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));

  return { profile, counts, loading, error, refresh };
}
