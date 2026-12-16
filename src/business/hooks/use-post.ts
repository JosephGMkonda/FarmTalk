import { useCallback, useState } from 'react';
import { CreatePostUseCase } from '../use-cases/create-post.use-case';
import type { CreatePostPayload } from '../../data/services/post.service';

export function usePost() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const createPost = useCallback(async (
    payload: CreatePostPayload
  ) => {
    setLoading(true);
    setError('');
    try {
      const post = await new CreatePostUseCase().execute(payload);
      return { success: true, post };
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to create post';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, []);

  return { createPost, loading, error };
}

export default usePost;
