
import { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  RefreshControl,
  Image,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useAuth } from '../../business/hooks/use-auth';
import { usePosts } from '../../business/hooks/use-posts';
import { useProfile } from '../../business/hooks/use-profile';

const COLORS = {
  primary: '#078B35',
  darkGreen: '#105C2B',
  lightGreen: '#EAF6ED',
  background: '#F6F8F6',
  white: '#FFFFFF',
  text: '#1D2921',
  secondary: '#78847B',
  border: '#E9EEE9',
};


function PostMedia({
  image,
  isVideo,
  videoUrl,
}: {
  image: string | null;
  isVideo: boolean;
  videoUrl: string | null;
}) {
  const [playing, setPlaying] = useState(false);
  const player = useVideoPlayer(videoUrl || '', (p) => {
    p.loop = false;
  });

  if (!image && !videoUrl) return null;

  if (isVideo && videoUrl) {
    return (
      <View style={{ marginTop: 10 }}>
        {playing ? (
          <VideoView
            player={player}
            style={styles.postMedia}
            nativeControls
            contentFit="contain"
          />
        ) : (
          <TouchableOpacity activeOpacity={0.9} onPress={() => { player.play(); setPlaying(true); }}>
            {image ? (
              <Image source={{ uri: image }} style={styles.postMedia} resizeMode="cover" />
            ) : (
              <View style={[styles.postMedia, { alignItems: 'center', justifyContent: 'center' }]} />
            )}
            <View style={styles.videoOverlay}>
              <Ionicons name="play-circle" size={46} color="#FFFFFF" />
            </View>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  if (!image) return null;

  return <Image source={{ uri: image }} style={styles.postMedia} resizeMode="cover" />;
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('Posts');
  const { signOut, session } = useAuth();
  const { posts, loading, refresh } = usePosts();
  const { profile, counts, loading: profileLoading, refresh: refreshProfile } = useProfile();

  const displayName = profile?.username || session?.user?.email?.split('@')[0] || 'Farmer';
  const username = profile?.username ? `@${profile.username}` : (session?.user?.email ? `@${session.user.email.split('@')[0]}` : '@farmer');
  const location = profile?.location || 'Malawi';
  const bio = profile?.bio || 'No bio yet. Tap Edit Profile to add your details.';
  const experience = profile?.experience || profile?.farmType || 'Add your farming experience';
  const interests = (profile?.interests || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const avatarUrl = profile?.avatar_url || '';

  const myPosts = useMemo(() => {
    const email = session?.user?.email?.toLowerCase();
    const filtered = email ? posts.filter((p) => p.authorEmail.toLowerCase() === email) : posts;
    return filtered.map((p) => ({
      id: p.id,
      category: p.category,
      description: p.text,
      time: p.time,
      likes: p.likes,
      comments: p.comments,
      image: p.image,
      isVideo: p.isVideo,
      videoUrl: p.videoUrl,
    }));
  }, [posts, session?.user?.email]);

  const handleSupport = async () => {
    const phone = '265888945765'; // +265 888 945 765 (Malawi)
    const url = `whatsapp://send?phone=${phone}`;
    const webUrl = `https://wa.me/${phone}`;
    try {
      const supported = await Linking.canOpenURL(url);
      await Linking.openURL(supported ? url : webUrl);
    } catch {
      Alert.alert('Help & Support', 'Could not open WhatsApp. Please contact us on 0888 945 765.');
    }
  };

  const handleLogout = async () => {
    const errorMessage = await signOut();

    if (errorMessage) {
      return;
    }

    router.replace('/login');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={{ height: insets.top, backgroundColor: COLORS.white }} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Profile</Text>

        <TouchableOpacity style={styles.headerButton}>
          <Ionicons name="settings-outline" size={23} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading || profileLoading} onRefresh={() => { void refresh(); void refreshProfile(); }} tintColor={COLORS.primary} />}
      >
        {/* Profile Cover */}
        <View style={styles.cover}>
          <View style={styles.coverCircleOne} />
          <View style={styles.coverCircleTwo} />

          <View style={styles.coverContent}>
            <Ionicons name="leaf" size={25} color="#C7E9CE" />
            <Text style={styles.coverText}>GROWING TOGETHER</Text>
          </View>
        </View>

        {/* Profile Information */}
        <View style={styles.profileSection}>
          <View style={styles.profileTopRow}>
            <View style={styles.avatarWrapper}>
              <View style={styles.avatar}>
                {avatarUrl ? (
                  <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
                ) : (
                  <Ionicons name="person" size={43} color={COLORS.primary} />
                )}
              </View>

              <View style={styles.onlineIndicator} />
            </View>

            <TouchableOpacity style={styles.editButton} onPress={() => router.push('/profile/edit' as any)}>
              <Ionicons name="create-outline" size={16} color={COLORS.white} />
              <Text style={styles.editButtonText}>Edit Profile</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.profileName}>{displayName}</Text>
          <Text style={styles.username}>{username}</Text>

          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={15} color={COLORS.secondary} />
            <Text style={styles.locationText}>{location}</Text>
            <View style={styles.verifiedBadge}>
              <Ionicons name="checkmark-circle" size={14} color={COLORS.primary} />
              <Text style={styles.verifiedText}>Farmer</Text>
            </View>
          </View>

          <Text style={styles.bio}>{bio}</Text>

          {/* Interests */}
          <View style={styles.interestsContainer}>
            {(interests.length ? interests : ['Farming']).map((interest) => (
              <View key={interest} style={styles.interestChip}>
                <Text style={styles.interestText}>{interest}</Text>
              </View>
            ))}
          </View>

          {/* Stats */}
          <View style={styles.statsContainer}>
            <TouchableOpacity style={styles.statItem}>
              <Text style={styles.statNumber}>{counts.posts || myPosts.length}</Text>
              <Text style={styles.statLabel}>Posts</Text>
            </TouchableOpacity>

            <View style={styles.statDivider} />

            <TouchableOpacity style={styles.statItem}>
              <Text style={styles.statNumber}>{counts.followers}</Text>
              <Text style={styles.statLabel}>Followers</Text>
            </TouchableOpacity>

            <View style={styles.statDivider} />

            <TouchableOpacity style={styles.statItem}>
              <Text style={styles.statNumber}>{counts.following}</Text>
              <Text style={styles.statLabel}>Following</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Farmer Information Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoIcon}>
            <Ionicons name="leaf-outline" size={21} color={COLORS.primary} />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.infoTitle}>Farming Experience</Text>
            <Text style={styles.infoDescription}>{experience}</Text>
          </View>

          <Ionicons name="chevron-forward" size={18} color={COLORS.secondary} />
        </View>

        {/* Profile Tabs */}
        <View style={styles.tabsContainer}>
          {['Posts', 'Questions', 'About'].map((tab) => {
            const active = activeTab === tab;

            return (
              <TouchableOpacity
                key={tab}
                onPress={() => setActiveTab(tab)}
                style={[styles.tab, active && styles.activeTab]}
              >
                <Text style={[styles.tabText, active && styles.activeTabText]}>
                  {tab}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Posts */}
        {activeTab === 'Posts' && (
          <View style={styles.postsSection}>
            {!loading && myPosts.length === 0 && (
              <View style={styles.emptyState}>
                <Ionicons name="document-text-outline" size={38} color={COLORS.primary} />
                <Text style={styles.emptyTitle}>No Posts Yet</Text>
                <Text style={styles.emptyDescription}>
                  Posts you create will appear here.
                </Text>
              </View>
            )}
            {myPosts.map((post) => (
              <View key={post.id} style={styles.postCard}>
                <View style={styles.postCategoryRow}>
                  <View style={styles.postCategory}>
                    <Text style={styles.postCategoryText}>{post.category}</Text>
                  </View>

                  <Text style={styles.postTime}>{post.time}</Text>
                </View>

                <Text style={styles.postDescription}>{post.description}</Text>
                <PostMedia image={post.image} isVideo={post.isVideo} videoUrl={post.videoUrl} />

                <View style={styles.postDivider} />

                <View style={styles.postEngagement}>
                  <View style={styles.postStat}>
                    <Ionicons name="heart-outline" size={18} color={COLORS.secondary} />
                    <Text style={styles.postStatText}>{post.likes}</Text>
                  </View>

                  <View style={styles.postStat}>
                    <Ionicons
                      name="chatbubble-outline"
                      size={17}
                      color={COLORS.secondary}
                    />
                    <Text style={styles.postStatText}>{post.comments}</Text>
                  </View>

                  <TouchableOpacity style={{ marginLeft: 'auto' }}>
                    <Ionicons
                      name="ellipsis-horizontal"
                      size={21}
                      color={COLORS.secondary}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Questions */}
        {activeTab === 'Questions' && (
          <View style={styles.emptyState}>
            <Ionicons
              name="chatbubbles-outline"
              size={38}
              color={COLORS.primary}
            />
            <Text style={styles.emptyTitle}>Your Questions</Text>
            <Text style={styles.emptyDescription}>
              Questions you ask the farming community will appear here.
            </Text>
          </View>
        )}

        {/* About */}
        {activeTab === 'About' && (
          <View style={styles.aboutCard}>
            <Text style={styles.aboutHeading}>About Me</Text>

            <View style={styles.aboutRow}>
              <Ionicons name="person-outline" size={19} color={COLORS.primary} />
              <View>
                <Text style={styles.aboutLabel}>Full Name</Text>
                <Text style={styles.aboutValue}>{displayName}</Text>
              </View>
            </View>

            <View style={styles.aboutRow}>
              <Ionicons name="location-outline" size={19} color={COLORS.primary} />
              <View>
                <Text style={styles.aboutLabel}>Location</Text>
                <Text style={styles.aboutValue}>{location}</Text>
              </View>
            </View>

            <View style={styles.aboutRow}>
              <Ionicons name="time-outline" size={19} color={COLORS.primary} />
              <View>
                <Text style={styles.aboutLabel}>Experience</Text>
                <Text style={styles.aboutValue}>{experience}</Text>
              </View>
            </View>

            <View style={styles.aboutRow}>
              <Ionicons name="leaf-outline" size={19} color={COLORS.primary} />
              <View>
                <Text style={styles.aboutLabel}>Interests</Text>
                <Text style={styles.aboutValue}>{interests.length ? interests.join(', ') : 'Not set'}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Account Options */}
        <View style={styles.accountSection}>
          <Text style={styles.accountHeading}>Account</Text>

          <TouchableOpacity
            style={styles.accountOption}
            onPress={() => router.push('/settings' as any)}
          >
            <View style={styles.accountIcon}>
              <Ionicons name="settings-outline" size={20} color={COLORS.primary} />
            </View>
            <Text style={styles.accountOptionText}>Settings</Text>
            <Ionicons name="chevron-forward" size={18} color={COLORS.secondary} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.accountOption} onPress={() => void handleSupport()}>
            <View style={styles.accountIcon}>
              <Ionicons name="logo-whatsapp" size={20} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.accountOptionText}>Help & Support</Text>
              <Text style={styles.supportSubtext}>Chat with us on WhatsApp · 0888 945 765</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.secondary} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.accountOption} onPress={handleLogout}>
            <View style={[styles.accountIcon, { backgroundColor: '#FCEAEA' }]}>
              <Ionicons name="log-out-outline" size={20} color="#DC4444" />
            </View>
            <Text style={[styles.accountOptionText, { color: '#DC4444' }]}>
              Log Out
            </Text>
            <Ionicons name="chevron-forward" size={18} color={COLORS.secondary} />
          </TouchableOpacity>
        </View>

        <View style={{ height: 30 }} />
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
    height: 65,
    backgroundColor: COLORS.white,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  headerTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
  },

  headerButton: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cover: {
    height: 135,
    backgroundColor: COLORS.darkGreen,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },

  coverCircleOne: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(255,255,255,0.06)',
    right: -40,
    top: -75,
  },

  coverCircleTwo: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.06)',
    left: -35,
    bottom: -85,
  },

  coverContent: {
    alignItems: 'center',
    gap: 7,
  },

  coverText: {
    color: '#D7EBDD',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 3,
  },

  profileSection: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 18,
    paddingBottom: 19,
  },

  profileTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: -43,
  },

  avatarWrapper: {
    width: 91,
    height: 91,
    borderRadius: 28,
    backgroundColor: COLORS.white,
    padding: 5,
  },

  avatar: {
    flex: 1,
    borderRadius: 24,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  avatarImage: {
    width: '100%',
    height: '100%',
  },

  onlineIndicator: {
    position: 'absolute',
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: '#22C55E',
    right: 3,
    bottom: 5,
    borderWidth: 2,
    borderColor: COLORS.white,
  },

  editButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 5,
  },

  editButtonText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '800',
  },

  profileName: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.text,
    marginTop: 12,
  },

  username: {
    color: COLORS.secondary,
    fontSize: 12,
    marginTop: 3,
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 9,
  },

  locationText: {
    color: COLORS.secondary,
    fontSize: 11,
  },

  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginLeft: 7,
  },

  verifiedText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '700',
  },

  bio: {
    fontSize: 12,
    lineHeight: 19,
    color: '#59665D',
    marginTop: 12,
  },

  interestsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 13,
  },

  interestChip: {
    backgroundColor: COLORS.lightGreen,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },

  interestText: {
    color: COLORS.darkGreen,
    fontSize: 10,
    fontWeight: '700',
  },

  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  statItem: {
    alignItems: 'center',
    flex: 1,
  },

  statNumber: {
    fontSize: 18,
    color: COLORS.text,
    fontWeight: '900',
  },

  statLabel: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 4,
  },

  statDivider: {
    width: 1,
    height: 34,
    backgroundColor: COLORS.border,
  },

  infoCard: {
    marginHorizontal: 16,
    marginTop: 13,
    padding: 14,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  infoIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },

  infoTitle: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '800',
  },

  infoDescription: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 4,
  },

  tabsContainer: {
    flexDirection: 'row',
    marginTop: 19,
    marginHorizontal: 16,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 4,
  },

  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 11,
    borderRadius: 9,
  },

  activeTab: {
    backgroundColor: COLORS.lightGreen,
  },

  tabText: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: '600',
  },

  activeTabText: {
    color: COLORS.darkGreen,
    fontWeight: '800',
  },

  postsSection: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },

  postCard: {
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  postCategoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  postCategory: {
    backgroundColor: COLORS.lightGreen,
    borderRadius: 7,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },

  postCategoryText: {
    color: COLORS.darkGreen,
    fontSize: 10,
    fontWeight: '700',
  },

  postTime: {
    color: COLORS.secondary,
    fontSize: 10,
  },

  postTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 21,
  },

  postDescription: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7,
  },

  postMedia: {
    width: '100%',
    height: 180,
    borderRadius: 10,
    backgroundColor: '#E9EEE9',
    marginTop: 10,
  },

  videoOverlay: {
    position: 'absolute',
    top: 10,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.18)',
    borderRadius: 10,
  },

  postDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 13,
  },

  postEngagement: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },

  postStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  postStatText: {
    color: COLORS.secondary,
    fontSize: 11,
  },

  emptyState: {
    marginHorizontal: 16,
    marginTop: 14,
    padding: 30,
    borderRadius: 15,
    backgroundColor: COLORS.white,
    alignItems: 'center',
  },

  emptyTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
    marginTop: 12,
  },

  emptyDescription: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 7,
  },

  aboutCard: {
    marginHorizontal: 16,
    marginTop: 14,
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 17,
  },

  aboutHeading: {
    fontSize: 15,
    color: COLORS.text,
    fontWeight: '800',
    marginBottom: 17,
  },

  aboutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    marginBottom: 19,
  },

  aboutLabel: {
    color: COLORS.secondary,
    fontSize: 10,
  },

  aboutValue: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },

  accountSection: {
    marginHorizontal: 16,
    marginTop: 22,
    backgroundColor: COLORS.white,
    borderRadius: 15,
    paddingHorizontal: 15,
    paddingTop: 16,
  },

  accountHeading: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 9,
  },

  accountOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 12,
  },

  accountIcon: {
    width: 37,
    height: 37,
    borderRadius: 11,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },

  accountOptionText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.text,
    fontWeight: '600',
  },

  supportSubtext: {
    marginTop: 3,
    fontSize: 10,
    color: COLORS.secondary,
  },
});




