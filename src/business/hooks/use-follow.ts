import { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { GetSuggestedUsersUseCase } from '../use-cases/get-suggested-users.use-case';
import { GetFollowingUseCase } from '../use-cases/get-following.use-case';
import { ToggleFollowUseCase } from '../use-cases/toggle-follow.use-case';
import { GetChatContactsUseCase } from '../use-cases/get-chat-contacts.use-case';
import type { SuggestedUser, FollowRecord } from '../../data/services/follow.service';

export type ExplorePerson = {
  id: number;
  name: string;
  role: string;
  avatar: string | null;
  isFollowing: boolean;
  followId?: number;
  followerCount: number;
};

export function useFollow() {
  const [suggested, setSuggested] = useState<SuggestedUser[]>([]);
  const [following, setFollowing] = useState<FollowRecord[]>([]);
  const [chatIds, setChatIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyUserId, setBusyUserId] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [suggestedRes, followingRes, chatIdsRes] = await Promise.all([
        new GetSuggestedUsersUseCase().execute(),
        new GetFollowingUseCase().execute(),
        new GetChatContactsUseCase().execute().catch(() => [] as number[]),
      ]);
      setSuggested(suggestedRes);
      setFollowing(followingRes);
      setChatIds(new Set(chatIdsRes));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load people');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));

  const followingByUserId = useMemo(() => {
    const map = new Map<number, FollowRecord>();
    following.forEach((f) => map.set(f.following, f));
    return map;
  }, [following]);

  const people: ExplorePerson[] = useMemo(() => {
    const suggestedMapped: ExplorePerson[] = suggested.map((u) => {
      const rec = followingByUserId.get(u.id);
      return {
        id: u.id,
        name: u.username || u.email?.split('@')[0] || `User ${u.id}`,
        role: `${u.follower_count ?? 0} followers`,
        avatar: u.avatar_url || null,
        isFollowing: !!rec,
        followId: rec?.id,
        followerCount: u.follower_count ?? 0,
      };
    });

    // Recommended people are only users the current user hasn't followed yet.
    // Users you already follow are managed on the People screen's Following tab.
    return suggestedMapped;
  }, [suggested, followingByUserId]);

  const toggleFollow = useCallback(async (person: ExplorePerson) => {
    if (busyUserId) return;
    setBusyUserId(person.id);
    const prevSuggested = suggested;
    const prevFollowing = following;
    try {
      if (person.isFollowing && person.followId) {
        // optimistic
        setFollowing((curr) => curr.filter((f) => f.id !== person.followId));
        await new ToggleFollowUseCase().unfollow(person.followId);
      } else if (!person.isFollowing) {
        // optimistic placeholder (temp negative id)
        const temp: FollowRecord = {
          id: -Date.now(),
          follower: 0,
          follower_name: '',
          following: person.id,
          following_name: person.name,
          created_at: new Date().toISOString(),
        };
        setFollowing((curr) => [temp, ...curr]);
        const created = await new ToggleFollowUseCase().follow(person.id);
        setFollowing((curr) => [created, ...curr.filter((f) => f.id !== temp.id && f.following !== person.id)]);
        // once followed, they should no longer appear in Recommended People
        setSuggested((curr) => curr.filter((u) => u.id !== person.id));
      }
      // refresh suggested counts and chat eligibility lightly in background
      void new GetSuggestedUsersUseCase().execute().then(setSuggested).catch(() => {});
      void new GetChatContactsUseCase().execute()
        .then((ids) => setChatIds(new Set(ids)))
        .catch(() => {});
    } catch (err) {
      setSuggested(prevSuggested);
      setFollowing(prevFollowing);
      setError(err instanceof Error ? err.message : 'Failed to update follow');
    } finally {
      setBusyUserId(null);
    }
  }, [busyUserId, suggested, following]);

  return {
    people,
    loading,
    error,
    refresh,
    toggleFollow,
    busyUserId,
    canMessage: (id: number) => chatIds.has(id),
  };
}
