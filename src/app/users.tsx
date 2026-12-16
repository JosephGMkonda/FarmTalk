import { useCallback, useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
  Image, RefreshControl, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { GetAppUsersUseCase } from '../business/use-cases/get-app-users.use-case';
import { ToggleFollowUseCase } from '../business/use-cases/toggle-follow.use-case';
import { OpenConversationUseCase } from '../business/use-cases/open-conversation.use-case';
import type { AppUser } from '../data/services/follow.service';

const COLORS = {
  primary: '#078B35',
  darkGreen: '#105C2B',
  lightGreen: '#EAF6ED',
  background: '#F6F8F6',
  white: '#FFFFFF',
  text: '#172B1D',
  secondary: '#78847B',
  border: '#E9EEE9',
};

type Tab = 'discover' | 'following';

export default function UsersScreen() {
  const [tab, setTab] = useState<Tab>('discover');
  const [search, setSearch] = useState('');
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const data = await new GetAppUsersUseCase().execute({
        followingOnly: tab === 'following',
        search,
      });
      setUsers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [tab, search]);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const visibleUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      (u.username || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q)
    );
  }, [users, search]);

  const toggleFollow = async (user: AppUser) => {
    if (busyId) return;
    setBusyId(user.id);
    const previous = users;
    setUsers((curr) => curr.map((u) => (
      u.id === user.id ? { ...u, is_following: !u.is_following } : u
    )));
    try {
      if (user.is_following && user.follow_id) {
        await new ToggleFollowUseCase().unfollow(user.follow_id);
        if (tab === 'following') {
          setUsers((curr) => curr.filter((u) => u.id !== user.id));
        } else {
          setUsers((curr) => curr.map((u) => (
            u.id === user.id ? { ...u, follow_id: null, can_message: false } : u
          )));
        }
      } else {
        const created = await new ToggleFollowUseCase().follow(user.id);
        setUsers((curr) => curr.map((u) => (
          u.id === user.id ? { ...u, is_following: true, follow_id: created.id } : u
        )));
      }
    } catch (err) {
      setUsers(previous);
      setError(err instanceof Error ? err.message : 'Failed to update follow');
    } finally {
      setBusyId(null);
    }
  };

  const openChat = async (user: AppUser) => {
    if (busyId) return;
    setBusyId(user.id);
    try {
      const conversation = await new OpenConversationUseCase().execute(user.id);
      router.push({
        pathname: '/messages/[id]',
        params: { id: String(conversation.id), name: user.username || user.email },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to open chat');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={19} color="#8A948C" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search farmers"
            placeholderTextColor="#98A29A"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color="#A0AAA2" />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, tab === 'discover' && styles.tabActive]}
            onPress={() => setTab('discover')}
          >
            <Text style={[styles.tabText, tab === 'discover' && styles.tabTextActive]}>
              All Farmers
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, tab === 'following' && styles.tabActive]}
            onPress={() => setTab('following')}
          >
            <Text style={[styles.tabText, tab === 'following' && styles.tabTextActive]}>
              Following
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <FlatList
        data={visibleUsers}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={COLORS.primary} />}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.empty}>
              <Ionicons name="people-outline" size={30} color={COLORS.primary} />
              <Text style={styles.emptyTitle}>
                {tab === 'following' ? 'Not following anyone yet' : 'No farmers found'}
              </Text>
              <Text style={styles.emptyText}>
                {tab === 'following'
                  ? 'Follow farmers from All Farmers and they will appear here.'
                  : 'Try a different search or pull to refresh.'}
              </Text>
            </View>
          ) : undefined
        }
        renderItem={({ item }) => {
          const busy = busyId === item.id;
          return (
            <View style={styles.card}>
              {item.avatar_url ? (
                <Image source={{ uri: item.avatar_url }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.avatarFallback]}>
                  <Ionicons name="person" size={22} color={COLORS.primary} />
                </View>
              )}

              <View style={styles.info}>
                <Text style={styles.name}>{item.username || item.email}</Text>
                <Text style={styles.role} numberOfLines={1}>
                  {item.bio || item.farmType || 'Farmer'}
                </Text>
                <Text style={styles.counts}>
                  {item.follower_count || 0} followers · {item.following_count || 0} following
                </Text>
              </View>

              <View style={styles.actions}>
                {item.can_message && (
                  <TouchableOpacity
                    style={styles.messageButton}
                    onPress={() => void openChat(item)}
                    disabled={busy}
                  >
                    <Ionicons name="chatbubble-outline" size={18} color={COLORS.primary} />
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={[styles.followButton, item.is_following && styles.followingButton]}
                  onPress={() => void toggleFollow(item)}
                  disabled={busy}
                >
                  {busy ? (
                    <ActivityIndicator size="small" color={item.is_following ? COLORS.darkGreen : COLORS.white} />
                  ) : (
                    <Text style={[styles.followText, item.is_following && styles.followingText]}>
                      {item.is_following ? 'Following' : 'Follow'}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  topBar: { backgroundColor: COLORS.white, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  searchBar: { minHeight: 44, borderRadius: 13, backgroundColor: '#F3F6F3', borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center' },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 13, color: COLORS.text },
  tabs: { flexDirection: 'row', marginTop: 12, gap: 8 },
  tab: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 11, backgroundColor: '#F3F6F3' },
  tabActive: { backgroundColor: COLORS.primary },
  tabText: { fontSize: 12, fontWeight: '700', color: COLORS.secondary },
  tabTextActive: { color: COLORS.white },
  errorText: { color: '#C0392B', fontSize: 12, paddingHorizontal: 16, paddingTop: 8 },
  list: { padding: 16, paddingBottom: 24 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border, padding: 12, marginBottom: 10 },
  avatar: { width: 52, height: 52, borderRadius: 17, backgroundColor: '#E8ECE8' },
  avatarFallback: { backgroundColor: COLORS.lightGreen, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, marginLeft: 12, marginRight: 8 },
  name: { fontSize: 14, fontWeight: '800', color: COLORS.text },
  role: { marginTop: 3, fontSize: 12, color: COLORS.secondary },
  counts: { marginTop: 4, fontSize: 11, color: COLORS.secondary },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  messageButton: { width: 36, height: 36, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  followButton: { minWidth: 78, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 10, backgroundColor: COLORS.primary, alignItems: 'center' },
  followingButton: { backgroundColor: COLORS.lightGreen, borderWidth: 1, borderColor: '#CFE6D6' },
  followText: { fontSize: 12, fontWeight: '800', color: COLORS.white },
  followingText: { color: COLORS.darkGreen },
  empty: { alignItems: 'center', paddingVertical: 50, paddingHorizontal: 24 },
  emptyTitle: { marginTop: 12, fontSize: 15, fontWeight: '800', color: COLORS.text },
  emptyText: { marginTop: 6, fontSize: 12, color: COLORS.secondary, textAlign: 'center', lineHeight: 18 },
});
