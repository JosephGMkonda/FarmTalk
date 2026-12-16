
import { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  RefreshControl,
  Image,
  StatusBar,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVideoPlayer, VideoView } from 'expo-video';

import { useComments } from '../../business/hooks/use-comments';
import { GetPostUseCase } from '../../business/use-cases/get-post.use-case';
import type { ApiPost } from '../../data/services/post.service';

const COLORS = {
  primary: '#078B35',
  darkGreen: '#105C2B',
  background: '#FFFFFF',
  text: '#172B1D',
  secondary: '#8A938D',
  border: '#F0F1F0',
  lightGreen: '#EAF6ED',
  input: '#F5F6F5',
};

function timeAgo(dateString: string) {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return '';

  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);

  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;

  const hrs = Math.floor(mins / 60);

  if (hrs < 24) return `${hrs}h`;

  const days = Math.floor(hrs / 24);

  return `${days}d`;
}

// POST MEDIA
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
      <View style={styles.mediaContainer}>
        {playing ? (
          <VideoView
            player={player}
            style={styles.postMedia}
            nativeControls
            contentFit="contain"
          />
        ) : (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              player.play();
              setPlaying(true);
            }}
          >
            {image ? (
              <Image
                source={{ uri: image }}
                style={styles.postMedia}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.postMedia} />
            )}

            <View style={styles.videoOverlay}>
              <Ionicons
                name="play-circle"
                size={55}
                color="#FFFFFF"
              />
            </View>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  if (!image) return null;

  return (
    <Image
      source={{ uri: image }}
      style={styles.postMedia}
      resizeMode="cover"
    />
  );
}

// ORIGINAL POST
function PostDetailCard({ post }: { post: ApiPost }) {
  const firstMedia = post.media_files?.[0] as any;

  const isVideo = firstMedia?.media_type === 'video';

  const mediaUrl =
    firstMedia?.file ||
    firstMedia?.file_url ||
    firstMedia?.image ||
    null;

  const thumbnailUrl = firstMedia?.thumbnail_url || null;

  const image = isVideo ? thumbnailUrl || mediaUrl : mediaUrl;

  const videoUrl = isVideo ? mediaUrl : null;

  const name =
    post.author?.username ||
    post.author?.email ||
    'Farmer';

  const avatar =
    post.author?.avatar_url ||
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150';

  return (
    <View style={styles.postContainer}>
      <View style={styles.postHeader}>
        <Image
          source={{ uri: avatar }}
          style={styles.postAvatar}
        />

        <View style={{ flex: 1 }}>
          <Text style={styles.postName}>{name}</Text>

          <Text style={styles.postTime}>
            {timeAgo(post.created_at)} · Malawi
          </Text>
        </View>

        <TouchableOpacity>
          <Ionicons
            name="ellipsis-horizontal"
            size={22}
            color={COLORS.text}
          />
        </TouchableOpacity>
      </View>

      <Text style={styles.postContent}>
        {post.content || post.title || ''}
      </Text>

      <PostMedia
        image={image}
        isVideo={isVideo}
        videoUrl={videoUrl}
      />

      <View style={styles.postEngagement}>
        <View style={styles.engagementItem}>
          <Ionicons
            name="heart-outline"
            size={19}
            color={COLORS.text}
          />

          <Text style={styles.engagementText}>
            {post.like_count ?? 0} likes
          </Text>
        </View>

        <View style={styles.engagementItem}>
          <Ionicons
            name="chatbubble-outline"
            size={18}
            color={COLORS.text}
          />

          <Text style={styles.engagementText}>
            {post.comments_count ?? post.comment_count ?? 0} comments
          </Text>
        </View>
      </View>

      <View style={styles.separator} />
    </View>
  );
}

// COMMENT ITEM
function CommentItem({
  item,
  replies = [],
  onReply,
  isReply = false,
}: {
  item: any;
  replies?: any[];
  onReply: (comment: any) => void;
  isReply?: boolean;
}) {
  const [liked, setLiked] = useState(false);

  const author =
    typeof item.author === 'string'
      ? item.author
      : item.author?.username || 'Farmer';

  return (
    <View style={[styles.commentRow, isReply && styles.replyRow]}>
      <View style={[styles.commentAvatar, isReply && styles.replyAvatar]}>
        <Text style={[styles.avatarText, isReply && styles.replyAvatarText]}>
          {author.charAt(0).toUpperCase()}
        </Text>
      </View>

      <View style={styles.commentContent}>
        <Text style={styles.commentAuthor}>
          {author}{' '}
          <Text style={styles.commentMessage}>
            {item.content}
          </Text>
        </Text>

        <View style={styles.commentFooter}>
          <Text style={styles.commentTime}>
            {timeAgo(item.created_at)}
          </Text>

          <TouchableOpacity
            onPress={() => onReply(item)}
            activeOpacity={0.7}
          >
            <Text style={styles.replyText}>Reply</Text>
          </TouchableOpacity>
        </View>

        {replies.length > 0 && (
          <View style={styles.repliesContainer}>
            {replies.map((reply) => (
              <CommentItem
                key={String(reply.id)}
                item={reply}
                onReply={onReply}
                isReply
              />
            ))}
          </View>
        )}
      </View>

      <TouchableOpacity
        style={styles.commentLike}
        onPress={() => setLiked(!liked)}
      >
        <Ionicons
          name={liked ? 'heart' : 'heart-outline'}
          size={17}
          color={liked ? '#E53935' : COLORS.secondary}
        />
      </TouchableOpacity>
    </View>
  );
}

// MAIN SCREEN
export default function CommentsScreen() {
  const insets = useSafeAreaInsets();

  const { id } = useLocalSearchParams<{ id: string }>();

  const postId = Array.isArray(id) ? id[0] : id;

  const {
    comments,
    loading,
    submitting,
    error,
    refresh,
    addComment,
  } = useComments(postId);

  const [text, setText] = useState('');

  const [replyText, setReplyText] = useState('');

  const [replyingTo, setReplyingTo] = useState<any>(null);

  const [post, setPost] = useState<ApiPost | null>(null);

  const [postLoading, setPostLoading] = useState(false);

  const loadPost = async () => {
    if (!postId) return;

    setPostLoading(true);

    try {
      const useCase = new GetPostUseCase();

      const data = await useCase.execute(postId);

      setPost(data);
    } catch (err) {
      console.log('Unable to load post:', err);
    } finally {
      setPostLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
    void loadPost();
  }, [postId]);

  const { topLevelComments, repliesByParent } = useMemo(() => {
    const byParent: Record<string, any[]> = {};
    const top: any[] = [];

    for (const c of comments as any[]) {
      const parentId = c.parent;
      if (parentId) {
        const key = String(parentId);
        if (!byParent[key]) byParent[key] = [];
        byParent[key].push(c);
      } else {
        top.push(c);
      }
    }

    // show replies oldest->newest within a thread
    Object.keys(byParent).forEach((k) => {
      byParent[k].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    });

    return { topLevelComments: top, repliesByParent: byParent };
  }, [comments]);

  // NORMAL COMMENT SUBMISSION
  const handleSend = async () => {
    const value = text.trim();

    if (!value || submitting) return;

    try {
      await addComment(value);

      setText('');
      void loadPost();
    } catch (err) {
      console.log('Comment submission failed:', err);
    }
  };

  // REPLY UI
  const handleReply = (comment: any) => {
    // Keep replies in one thread: if replying to a reply, attach to its parent.
    setReplyingTo({
      ...comment,
      threadParentId: comment.parent ?? comment.id,
    });
    setReplyText('');
  };

  const cancelReply = () => {
    setReplyingTo(null);
    setReplyText('');
  };

  const handleSendReply = async () => {
    const value = replyText.trim();
    if (!value || submitting || !replyingTo) return;

    try {
      const parentId = replyingTo.threadParentId ?? replyingTo.parent ?? replyingTo.id;
      await addComment(value, parentId);
      setReplyText('');
      setReplyingTo(null);
      void loadPost();
    } catch (err) {
      console.log('Reply submission failed:', err);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      


      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 10 : 0}
      >
        {/* COMMENTS LIST */}
        <FlatList
          data={topLevelComments}
          keyExtractor={(item) => String(item.id)}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={loading || postLoading}
              onRefresh={() => {
                void refresh();
                void loadPost();
              }}
              tintColor={COLORS.primary}
            />
          }
          ListHeaderComponent={
            <View>
              {post ? (
                <PostDetailCard post={post} />
              ) : postLoading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator color={COLORS.primary} />
                </View>
              ) : null}

              <View style={styles.commentsHeading}>
                <Text style={styles.commentsTitle}>
                  All comments
                </Text>

                <Text style={styles.commentsCount}>
                  {comments.length}
                </Text>
              </View>
            </View>
          }
          ListEmptyComponent={
            !loading ? (
              <View style={styles.emptyContainer}>
                <View style={styles.emptyIcon}>
                  <Ionicons
                    name="chatbubbles-outline"
                    size={35}
                    color={COLORS.primary}
                  />
                </View>

                <Text style={styles.emptyTitle}>
                  Start the conversation
                </Text>

                <Text style={styles.emptySubtitle}>
                  Share your thoughts and join the discussion
                  with other farmers.
                </Text>
              </View>
            ) : (
              <View style={styles.loadingContainer}>
                <ActivityIndicator color={COLORS.primary} />
              </View>
            )
          }
          renderItem={({ item }) => (
            <CommentItem
              item={item}
              replies={repliesByParent[String(item.id)] || []}
              onReply={handleReply}
            />
          )}
        />

        {/* ERROR MESSAGE */}
        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* COMMENT / REPLY INPUT */}
        <View
          style={[
            styles.inputBar,
            {
              paddingBottom: Math.max(insets.bottom, 10),
            },
          ]}
        >
          <View style={styles.inputAvatar}>
            <Ionicons
              name="person"
              size={19}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.inputArea}>
            {/* REPLYING TO */}
            {replyingTo && (
              <View style={styles.replyingContainer}>
                <Text style={styles.replyingText}>
                  Replying to{' '}
                  {typeof replyingTo.author === 'string'
                    ? replyingTo.author
                    : replyingTo.author?.username || 'Farmer'}
                </Text>

                <TouchableOpacity onPress={cancelReply}>
                  <Ionicons
                    name="close-circle"
                    size={19}
                    color={COLORS.secondary}
                  />
                </TouchableOpacity>
              </View>
            )}

            {/* TEXT INPUT */}
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder={
                  replyingTo
                    ? 'Write a reply...'
                    : 'Add a comment...'
                }
                placeholderTextColor="#929B94"
                value={replyingTo ? replyText : text}
                onChangeText={
                  replyingTo ? setReplyText : setText
                }
                multiline
                maxLength={1000}
              />

              {/* SEND ICON */}
              {(replyingTo
                ? replyText.trim().length > 0
                : text.trim().length > 0) && (
                <TouchableOpacity
                  onPress={replyingTo ? handleSendReply : handleSend}
                  disabled={submitting}
                  style={styles.sendButton}
                  activeOpacity={0.7}
                >
                  {submitting ? (
                    <ActivityIndicator
                      size="small"
                      color="#FFFFFF"
                    />
                  ) : (
                    <Ionicons
                      name="send"
                      size={17}
                      color="#FFFFFF"
                    />
                  )}
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    height: 55,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },

  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
  },

  listContent: {
    paddingHorizontal: 15,
    paddingTop: 14,
    paddingBottom: 20,
    flexGrow: 1,
  },

  postContainer: {
    paddingBottom: 12,
  },

  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  postAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.lightGreen,
  },

  postName: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
  },

  postTime: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 3,
  },

  postContent: {
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.text,
    marginTop: 12,
  },

  mediaContainer: {
    marginTop: 12,
  },

  postMedia: {
    width: '100%',
    height: 220,
    borderRadius: 12,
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
    backgroundColor: 'rgba(0,0,0,0.15)',
    borderRadius: 12,
  },

  postEngagement: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    marginTop: 13,
  },

  engagementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  engagementText: {
    fontSize: 11,
    color: COLORS.secondary,
    fontWeight: '600',
  },

  separator: {
    height: 1,
    backgroundColor: COLORS.border,
    marginTop: 16,
  },

  commentsHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 5,
    marginBottom: 20,
  },

  commentsTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },

  commentsCount: {
    fontSize: 11,
    color: COLORS.secondary,
  },

  commentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
    gap: 10,
  },

  replyRow: {
    marginTop: 12,
    marginBottom: 0,
  },

  repliesContainer: {
    marginTop: 4,
  },

  commentAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },

  replyAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },

  avatarText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primary,
  },

  replyAvatarText: {
    fontSize: 12,
  },

  commentContent: {
    flex: 1,
  },

  commentAuthor: {
    fontSize: 12,
    lineHeight: 19,
    fontWeight: '800',
    color: COLORS.text,
  },

  commentMessage: {
    fontSize: 13,
    fontWeight: '400',
    color: COLORS.text,
    lineHeight: 20,
  },

  commentFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 17,
    marginTop: 6,
  },

  commentTime: {
    fontSize: 10,
    color: COLORS.secondary,
  },

  replyText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.secondary,
  },

  commentLike: {
    padding: 5,
    marginTop: 3,
  },

  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
    paddingVertical: 55,
  },

  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },

  emptySubtitle: {
    fontSize: 12,
    lineHeight: 19,
    color: COLORS.secondary,
    textAlign: 'center',
    marginTop: 7,
  },

  loadingContainer: {
    paddingVertical: 30,
    alignItems: 'center',
  },

  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingHorizontal: 14,
    paddingTop: 12,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  inputAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 5,
  },

  inputArea: {
    flex: 1,
  },

  replyingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: COLORS.lightGreen,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },

  replyingText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.primary,
  },

  inputContainer: {
    minHeight: 43,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E9E5',
    borderRadius: 25,
    paddingHorizontal: 14,
    backgroundColor: COLORS.input,
  },

  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    fontSize: 13,
    color: COLORS.text,
    paddingVertical: 9,
  },

  sendButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 5,
  },

  errorContainer: {
    padding: 10,
    backgroundColor: '#FDEAEA',
  },

  errorText: {
    fontSize: 12,
    color: '#C0392B',
  },
});
