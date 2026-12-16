import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { ListPostsUseCase } from '../use-cases/list-posts.use-case';
import { ToggleLikeUseCase } from '../use-cases/toggle-like.use-case';
import { DeletePostUseCase } from '../use-cases/delete-post.use-case';
import type { ApiPost } from '../../data/services/post.service';

export type FeedPost = {
  id: string;
  name: string;
  location: string;
  time: string;
  avatar: string | null;
  verified: boolean;
  text: string;
  image: string | null;
  isVideo: boolean;
  videoUrl: string | null;
  likes: number;
  comments: number;
  category: string;
  authorEmail: string;
  isLiked: boolean;
};

function timeAgo(dateString: string) {
  const date = new Date(dateString);
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function mapPost(post: ApiPost): FeedPost {
  const firstMedia = post.media_files?.[0] as any;
  const isVideo = firstMedia?.media_type === 'video';
  const mediaUrl = firstMedia?.file || firstMedia?.file_url || firstMedia?.image || null;
  const thumbnailUrl = firstMedia?.thumbnail_url || null;
  return {
    id: String(post.id),
    name: post.author?.username || post.author?.email || 'Farmer',
    location: 'Malawi',
    time: timeAgo(post.created_at),
    avatar: post.author?.avatar_url || null,
    verified: false,
    text: post.content || post.title || '',
    image: isVideo ? (thumbnailUrl || mediaUrl) : mediaUrl,
    isVideo,
    videoUrl: isVideo ? mediaUrl : null,
    likes: post.like_count ?? 0,
    comments: post.comments_count ?? post.comment_count ?? 0,
    category: post.tags?.[0]?.name || post.post_type || 'General',
    authorEmail: post.author?.email || '',
    isLiked: !!post.is_liked,
  };
}

export function usePosts() {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const useCase = new ListPostsUseCase();
      const data = await useCase.execute();
      const list = Array.isArray((data as any)?.results) ? (data as any).results : [];
      setPosts(list.map(mapPost));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load posts');
    } finally {
      setLoading(false);
    }
  }, []);

  const toggleLike = useCallback(async (postId: string) => {
    // optimistic
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, isLiked: !p.isLiked, likes: p.isLiked ? Math.max(0, p.likes - 1) : p.likes + 1 }
          : p
      )
    );
    try {
      const useCase = new ToggleLikeUseCase();
      const res = await useCase.execute(postId);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, isLiked: res.status === 'liked', likes: res.like_count ?? p.likes }
            : p
        )
      );
    } catch (err) {
      // revert on failure
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, isLiked: !p.isLiked, likes: p.isLiked ? Math.max(0, p.likes - 1) : p.likes + 1 }
            : p
        )
      );
      setError(err instanceof Error ? err.message : 'Failed to update like');
    }
  }, []);

  const deletePost = useCallback(async (postId: string) => {
    await new DeletePostUseCase().execute(postId);
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh])
  );

  return { posts, loading, error, refresh, toggleLike, deletePost };
}
