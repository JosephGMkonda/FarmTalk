import { useCallback, useState } from 'react';
import { ListCommentsUseCase } from '../use-cases/list-comments.use-case';
import { CreateCommentUseCase } from '../use-cases/create-comment.use-case';
import type { ApiComment } from '../../data/services/post.service';

export function useComments(postId: string | number | undefined) {
  const [comments, setComments] = useState<ApiComment[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!postId) return;
    setLoading(true);
    setError(null);
    try {
      const useCase = new ListCommentsUseCase();
      const data = await useCase.execute(postId);
      setComments(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load comments');
    } finally {
      setLoading(false);
    }
  }, [postId]);

  const addComment = useCallback(async (content: string, parent?: number | null) => {
    if (!postId || !content.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const useCase = new CreateCommentUseCase();
      const created = await useCase.execute({
        post: Number(postId),
        content: content.trim(),
        ...(parent ? { parent } : {}),
      });
      setComments((prev) => [created, ...prev]);
      return created;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to add comment';
      setError(msg);
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, [postId]);

  return { comments, loading, submitting, error, refresh, addComment };
}
