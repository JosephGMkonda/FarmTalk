import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  StatusBar,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useFollow } from '../../business/hooks/use-follow';
import { useUnreadNotificationCount } from '../../business/hooks/use-notifications';
import { useUnreadMessageCount } from '../../business/hooks/use-chat';
import { HeaderActionIcon } from '../../components/header-action-icon';
import { useTrends } from '../../business/hooks/use-trends';
import { OpenConversationUseCase } from '../../business/use-cases/open-conversation.use-case';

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

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const [openingChatId, setOpeningChatId] = useState<number | null>(null);
  const { trends } = useTrends();
  const { people, loading, refresh, toggleFollow, busyUserId, error, canMessage } = useFollow();
  const { count: unreadNotifications } = useUnreadNotificationCount();
  const { count: unreadMessages } = useUnreadMessageCount();

  const openChat = async (person: { id: number; name: string }) => {
    if (openingChatId) return;
    setOpeningChatId(person.id);
    try {
      const conversation = await new OpenConversationUseCase().execute(person.id);
      router.push({
        pathname: '/messages/[id]',
        params: { id: String(conversation.id), name: person.name },
      });
    } catch (err) {
      // ignore: backend enforces mutual follow eligibility
    } finally {
      setOpeningChatId(null);
    }
  };

  const visiblePeople = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return people;
    return people.filter((p) => p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q));
  }, [people, search]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerEyebrow}>Discover</Text>
            <Text style={styles.headerTitle}>Explore</Text>
          </View>

          <View style={styles.headerActions}>
            <HeaderActionIcon
              name="chatbubble-ellipses-outline"
              size={23}
              count={unreadMessages}
              onPress={() => router.push('/messages' as any)}
            />
            <HeaderActionIcon
              name="notifications-outline"
              size={23}
              count={unreadNotifications}
              onPress={() => router.push('/notifications' as any)}
            />
          </View>
        </View>

        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={20} color="#8A948C" />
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
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.primary} />}
      >
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Trending Now</Text>
          <TouchableOpacity onPress={() => router.push('/trending' as any)}>
            <Text style={styles.seeAllText}>More</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.trendingCard}>
          {trends.slice(0, 3).map((item, index, arr) => (
            <TouchableOpacity
              key={item.id}
              style={[styles.trendingItem, index !== arr.length - 1 && styles.trendingDivider]}
              onPress={() => router.push('/trending' as any)}
            >
              <Ionicons
                name={(item.icon || 'trending-up-outline') as React.ComponentProps<typeof Ionicons>['name']}
                size={20}
                color={COLORS.primary}
                style={styles.trendingIcon}
              />

              <View style={styles.trendingBody}>
                <Text style={styles.trendingTitle}>{item.title}</Text>
                <Text style={styles.trendingMeta}>{item.meta || item.category}</Text>
              </View>

              <Ionicons name="chevron-forward" size={18} color="#A6B0A8" />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recommended People</Text>
          <TouchableOpacity onPress={() => router.push('/users' as any)}>
            <Text style={styles.seeAllText}>Show more</Text>
          </TouchableOpacity>
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        {loading && people.length === 0 ? (
          <View style={styles.loadingBox}><ActivityIndicator color={COLORS.primary} /></View>
        ) : null}
        {!loading && visiblePeople.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="people-outline" size={28} color={COLORS.primary} />
            <Text style={styles.emptyTitle}>No people found</Text>
            <Text style={styles.emptyText}>Try a different search or pull to refresh.</Text>
          </View>
        ) : null}

        {visiblePeople.map((person) => {
          const busy = busyUserId === person.id;
          return (
            <View key={person.id} style={styles.personCard}>
              {person.avatar ? (
                <Image source={{ uri: person.avatar }} style={styles.personAvatar} />
              ) : (
                <View style={[styles.personAvatar, styles.personAvatarFallback]}>
                  <Ionicons name="person" size={22} color={COLORS.primary} />
                </View>
              )}

              <View style={styles.personInfo}>
                <Text style={styles.personName}>{person.name}</Text>
                <Text style={styles.personRole}>{person.role}</Text>
              </View>

              <View style={styles.personActions}>
                {canMessage(person.id) && (
                  <TouchableOpacity
                    style={styles.messageButton}
                    onPress={() => void openChat(person)}
                    disabled={openingChatId !== null}
                  >
                    {openingChatId === person.id ? (
                      <ActivityIndicator size="small" color={COLORS.primary} />
                    ) : (
                      <Ionicons name="chatbubble-outline" size={18} color={COLORS.primary} />
                    )}
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={[styles.followButton, person.isFollowing && styles.followingButton, busy && { opacity: 0.7 }]}
                  onPress={() => void toggleFollow(person)}
                  disabled={busy}
                >
                  {busy ? (
                    <ActivityIndicator size="small" color={person.isFollowing ? COLORS.darkGreen : COLORS.white} />
                  ) : (
                    <Text style={[styles.followButtonText, person.isFollowing && styles.followingButtonText]}>
                      {person.isFollowing ? 'Following' : 'Follow'}
                    </Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          );
        })}

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },

  headerEyebrow: {
    fontSize: 12,
    color: COLORS.secondary,
    marginBottom: 2,
  },

  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
  },

  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  searchBar: {
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: '#F3F6F3',
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },

  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: COLORS.text,
  },

  content: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 28,
  },

  sectionHeader: {
    marginTop: 20,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },

  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },

  trendingCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },

  trendingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },

  trendingDivider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  trendingIcon: {
    marginRight: 12,
  },

  trendingBody: {
    flex: 1,
    paddingRight: 10,
  },

  trendingTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    lineHeight: 20,
  },

  trendingMeta: {
    marginTop: 4,
    fontSize: 12,
    color: COLORS.secondary,
  },

  personCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    marginBottom: 10,
  },

  personAvatar: {
    width: 50,
    height: 50,
    borderRadius: 18,
    backgroundColor: '#E8ECE8',
  },
  personAvatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.lightGreen,
  },

  personInfo: {
    flex: 1,
    marginLeft: 12,
    marginRight: 10,
  },

  personName: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
  },

  personRole: {
    marginTop: 3,
    fontSize: 12,
    color: COLORS.secondary,
  },

  personActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  messageButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },

  followButton: {
    minWidth: 84,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
  },

  followingButton: {
    backgroundColor: COLORS.lightGreen,
    borderWidth: 1,
    borderColor: '#CFE6D6',
  },

  followButtonText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.white,
  },

  followingButtonText: {
    color: COLORS.darkGreen,
  },

  loadingBox: { padding: 20, alignItems: 'center' },
  errorText: { color: '#C0392B', marginBottom: 8, fontSize: 12 },
  emptyCard: { backgroundColor: COLORS.white, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border, padding: 20, alignItems: 'center', marginBottom: 10 },
  emptyTitle: { marginTop: 8, fontSize: 14, fontWeight: '800', color: COLORS.text },
  emptyText: { marginTop: 4, fontSize: 12, color: COLORS.secondary, textAlign: 'center' },
});




