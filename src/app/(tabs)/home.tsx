import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
  RefreshControl,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVideoPlayer, VideoView } from 'expo-video';
import { usePosts } from '../../business/hooks/use-posts';
import { useUnreadNotificationCount } from '../../business/hooks/use-notifications';
import { useUnreadMessageCount } from '../../business/hooks/use-chat';
import { useProfile } from '../../business/hooks/use-profile';
import { useAuth } from '../../business/hooks/use-auth';
import { HeaderActionIcon } from '../../components/header-action-icon';
import { UserAvatar } from '../../components/user-avatar';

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
      <View>
        {playing ? (
          <VideoView
            player={player}
            style={styles.postImage}
            nativeControls
            contentFit="contain"
          />
        ) : (
          <TouchableOpacity activeOpacity={0.9} onPress={() => { player.play(); setPlaying(true); }}>
            {image ? (
              <Image source={{ uri: image }} style={styles.postImage} resizeMode="cover" />
            ) : (
              <View style={[styles.postImage, { alignItems: 'center', justifyContent: 'center' }]} />
            )}
            <View style={styles.videoOverlay}>
              <Ionicons name="play-circle" size={52} color="#FFFFFF" />
            </View>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  if (!image) return null;

  return <Image source={{ uri: image }} style={styles.postImage} resizeMode="cover" />;
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { posts, loading, error, refresh, toggleLike, deletePost } = usePosts();
  const { profile } = useProfile();
  const { session } = useAuth();
  const { count: unreadNotifications } = useUnreadNotificationCount();
  const { count: unreadMessages } = useUnreadMessageCount();
  const [menuPostId, setMenuPostId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);



  const openCreatePost = () => {
    router.push('/(tabs)/post');
  };

  const openQuestions = () => {
    router.push('/questions/ask' as any);
  };

  const openArticle = () => {
    router.push({ pathname: '/(tabs)/post', params: { type: 'article' } } as any);
  };

  const handleEditPost = () => {
    const id = menuPostId;
    setMenuPostId(null);
    if (id) router.push({ pathname: '/(tabs)/post', params: { id } } as any);
  };

  const handleDeletePost = async () => {
    const id = menuPostId;
    setMenuPostId(null);
    if (!id) return;
    setActionError(null);
    try {
      await deletePost(id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete post');
    }
  };

  return (
    <View style={styles.container}>
   <StatusBar barStyle="dark-content" />
<View style={{ height: insets.top, backgroundColor: COLORS.white }} />


      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <View style={styles.logoIcon}>
            <Ionicons
              name="leaf"
              size={27}
              color={COLORS.primary}
            />
          </View>

          <Text style={styles.logoText}>
            Farm<Text style={styles.logoHighlight}>Talk</Text>
          </Text>
        </View>

        <View style={styles.headerActions}>
          <HeaderActionIcon
            name="chatbubble-ellipses-outline"
            size={24}
            count={unreadMessages}
            onPress={() => router.push('/messages' as any)}
          />
          <HeaderActionIcon
            name="notifications-outline"
            size={24}
            count={unreadNotifications}
            onPress={() => router.push('/notifications' as any)}
          />
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.primary} />
        }
      >
        {error || actionError ? (
          <View style={styles.feedError}>
            <Ionicons name="alert-circle-outline" size={18} color="#C0392B" />
            <Text style={styles.feedErrorText}>{error || actionError}</Text>
          </View>
        ) : null}

        {/* POST COMPOSER */}
        <View style={styles.composer}>
          <View style={styles.composerTop}>
            <UserAvatar
              uri={profile?.avatar_url}
              name={profile?.username || session?.user?.email}
              size={42}
            />

            <TouchableOpacity
              style={styles.composerInput}
              onPress={openCreatePost}
              activeOpacity={0.8}
            >
              <Text style={styles.composerPlaceholder}>
                What's on your mind?
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.composerDivider} />

          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={openCreatePost}
            >
              <View style={[styles.actionIcon, { backgroundColor: '#E7F5E9' }]}>
                <Ionicons name="image" size={20} color="#168B3B" />
              </View>
              <Text style={styles.actionText}>Photo</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickAction}
              onPress={openCreatePost}
            >
              <View style={[styles.actionIcon, { backgroundColor: '#FDEAEA' }]}>
                <Ionicons name="videocam" size={20} color="#E53935" />
              </View>
              <Text style={styles.actionText}>Video</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickAction}
              onPress={openArticle}
            >
              <View style={[styles.actionIcon, { backgroundColor: '#EAF1FF' }]}>
                <Ionicons name="document-text" size={20} color="#2866C7" />
              </View>
              <Text style={styles.actionText}>Article</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.quickAction}
              onPress={openQuestions}
            >
              <View style={[styles.actionIcon, { backgroundColor: '#FFF2DF' }]}>
                <Ionicons name="help-circle" size={20} color="#E99A16" />
              </View>
              <Text style={styles.actionText}>Question</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* FEED HEADING */}
        <View style={styles.feedHeading}>
          <View>
            <Text style={styles.feedTitle}>Community Feed</Text>
            <Text style={styles.feedSubtitle}>
              Discover what farmers are sharing
            </Text>
          </View>

          <TouchableOpacity style={styles.filterButton}>
            <Ionicons
              name="options-outline"
              size={21}
              color={COLORS.primary}
            />
          </TouchableOpacity>
        </View>

        {/* POSTS */}
        {!loading && posts.length === 0 && (
          <View style={{ padding: 24, alignItems: 'center' }}>
            <Text style={{ color: COLORS.secondary, fontSize: 13 }}>No posts yet. Be the first to share!</Text>
          </View>
        )}
        {posts.map((post) => {
          const isMine = !!(
            session?.user?.email &&
            post.authorEmail &&
            post.authorEmail.toLowerCase() === session.user.email.toLowerCase()
          );

          return (
            <View style={styles.postCard} key={post.id}>
              {/* POST HEADER */}
              <View style={styles.postHeader}>
                <UserAvatar
                  uri={post.avatar}
                  name={post.name}
                  size={43}
                  radius={22}
                />

                <View style={styles.postUserInfo}>
                  <View style={styles.nameRow}>
                    <Text style={styles.postName}>
                      {post.name}
                    </Text>

                    {post.verified && (
                      <Ionicons
                        name="checkmark-circle"
                        size={15}
                        color={COLORS.primary}
                      />
                    )}
                  </View>

                  <View style={styles.locationRow}>
                    <Ionicons
                      name="location-outline"
                      size={12}
                      color={COLORS.secondary}
                    />

                    <Text style={styles.postMeta}>
                      {post.location} Â· {post.time}
                    </Text>
                  </View>
                </View>

                {isMine && (
                  <TouchableOpacity
                    style={styles.moreButton}
                    onPress={() => setMenuPostId(post.id)}
                  >
                    <Ionicons
                      name="ellipsis-vertical"
                      size={20}
                      color={COLORS.secondary}
                    />
                  </TouchableOpacity>
                )}
              </View>

              {/* POST CONTENT */}
              <Text style={styles.postDescription}>
                {post.text}
              </Text>

              {/* CATEGORY */}
              <View style={styles.categoryContainer}>
                <Text style={styles.categoryText}>
                  {post.category}
                </Text>
              </View>

              {/* POST IMAGE */}
              <PostMedia image={post.image} isVideo={post.isVideo} videoUrl={post.videoUrl} />

              {/* ENGAGEMENT SUMMARY */}
              <View style={styles.engagementSummary}>
                <View style={styles.likesSummary}>
                  <View style={styles.likeIconSmall}>
                    <Ionicons
                      name="thumbs-up"
                      size={11}
                      color={COLORS.white}
                    />
                  </View>

                  <Text style={styles.engagementText}>
                    {post.likes}
                  </Text>
                </View>

                <TouchableOpacity onPress={() => router.push('/comments/' + post.id)}>
                  <Text style={styles.engagementText}>
                    {post.comments} comments
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.postDivider} />

              {/* POST ACTIONS */}
              <View style={styles.postActions}>
                <TouchableOpacity
                  style={styles.postAction}
                  onPress={() => toggleLike(post.id)}
                >
                  <Ionicons
                    name={post.isLiked ? 'thumbs-up' : 'thumbs-up-outline'}
                    size={21}
                    color={post.isLiked ? COLORS.primary : COLORS.secondary}
                  />

                  <Text
                    style={[
                      styles.postActionText,
                      post.isLiked && styles.likedText,
                    ]}
                  >
                    Like
                  </Text>
                </TouchableOpacity>

               <TouchableOpacity
  style={styles.postAction}
  activeOpacity={0.7}
  onPress={() => router.push(`/comments/${post.id}`)}
>
  <Ionicons
    name="chatbubble-outline"
    size={21}
    color={COLORS.secondary}
  />

  <Text style={styles.postActionText}>
    Comment
  </Text>
</TouchableOpacity>

                <TouchableOpacity style={styles.postAction}>
                  <Ionicons
                    name="share-social-outline"
                    size={21}
                    color={COLORS.secondary}
                  />

                  <Text style={styles.postActionText}>
                    Share
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}

        {/* BOTTOM MESSAGE */}
        <View style={styles.endFeed}>
          <Ionicons
            name="leaf"
            size={20}
            color={COLORS.primary}
          />

          <Text style={styles.endFeedText}>
            Growing together, one farmer at a time.
          </Text>
        </View>
      </ScrollView>

      <Modal
        visible={menuPostId !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuPostId(null)}
      >
        <TouchableOpacity
          style={styles.menuBackdrop}
          activeOpacity={1}
          onPress={() => setMenuPostId(null)}
        >
          <View style={styles.menuBox}>
            <TouchableOpacity style={styles.menuItem} onPress={handleEditPost}>
              <Ionicons name="create-outline" size={19} color={COLORS.primary} />
              <Text style={styles.menuItemText}>Edit Post</Text>
            </TouchableOpacity>
            <View style={styles.menuDivider} />
            <TouchableOpacity style={styles.menuItem} onPress={() => void handleDeletePost()}>
              <Ionicons name="trash-outline" size={19} color="#C0392B" />
              <Text style={[styles.menuItemText, styles.menuItemDelete]}>Delete Post</Text>
            </TouchableOpacity>
            <View style={styles.menuDivider} />
            <TouchableOpacity style={styles.menuItem} onPress={() => setMenuPostId(null)}>
              <Ionicons name="close-outline" size={19} color={COLORS.secondary} />
              <Text style={styles.menuItemText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  logoIcon: {
    width: 37,
    height: 37,
    borderRadius: 12,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoText: {
    fontSize: 21,
    fontWeight: '900',
    color: COLORS.darkGreen,
    letterSpacing: -0.8,
  },

  logoHighlight: {
    color: COLORS.primary,
  },

  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  scrollContent: {
    paddingBottom: 25,
  },

  feedError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FDECEC',
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 12,
    marginTop: 12,
  },

  feedErrorText: {
    flex: 1,
    fontSize: 12,
    color: '#C0392B',
  },

  composer: {
    backgroundColor: COLORS.white,
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: 16,
    padding: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
  },

  composerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  currentAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },

  composerInput: {
    flex: 1,
    height: 43,
    backgroundColor: '#F3F5F4',
    borderRadius: 12,
    justifyContent: 'center',
    paddingHorizontal: 15,
  },

  composerPlaceholder: {
    fontSize: 13,
    color: COLORS.secondary,
  },

  composerDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 13,
  },

  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },

  quickAction: {
    alignItems: 'center',
    gap: 5,
  },

  actionIcon: {
    width: 40,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },

  actionText: {
    fontSize: 11,
    color: COLORS.text,
    fontWeight: '600',
  },

  feedHeading: {
    marginHorizontal: 16,
    marginTop: 22,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  feedTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },

  feedSubtitle: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 3,
  },

  filterButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },

  postCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: 12,
    marginBottom: 14,
    borderRadius: 16,
    paddingTop: 14,
    paddingHorizontal: 13,
    paddingBottom: 5,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
    overflow: 'hidden',
  },

  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  postAvatar: {
    width: 43,
    height: 43,
    borderRadius: 22,
  },

  postUserInfo: {
    flex: 1,
    marginLeft: 10,
  },

  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  postName: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
    gap: 2,
  },

  postMeta: {
    fontSize: 10,
    color: COLORS.secondary,
  },

  moreButton: {
    padding: 5,
  },

  postDescription: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.text,
    marginTop: 12,
  },

  categoryContainer: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.lightGreen,
    borderRadius: 6,
    paddingHorizontal: 9,
    paddingVertical: 4,
    marginTop: 9,
    marginBottom: 10,
  },

  categoryText: {
    fontSize: 10,
    color: COLORS.primary,
    fontWeight: '700',
  },

  postImage: {
    width: '100%',
    height: 205,
    borderRadius: 11,
    backgroundColor: '#E9EEE9',
  },

  videoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.18)',
    borderRadius: 11,
  },

  engagementSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },

  likesSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  likeIconSmall: {
    width: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  engagementText: {
    fontSize: 11,
    color: COLORS.secondary,
  },

  postDivider: {
    height: 1,
    backgroundColor: COLORS.border,
  },

  postActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 11,
  },

  postAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  postActionText: {
    fontSize: 11,
    color: COLORS.secondary,
    fontWeight: '600',
  },

  likedText: {
    color: COLORS.primary,
    fontWeight: '800',
  },

  endFeed: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 18,
  },

  endFeedText: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: '600',
  },

  menuBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },

  menuBox: {
    width: '100%',
    maxWidth: 300,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    overflow: 'hidden',
  },

  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    paddingVertical: 15,
  },

  menuItemText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },

  menuItemDelete: {
    color: '#C0392B',
  },

  menuDivider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
});



