import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { GetNotificationsUseCase } from '../use-cases/get-notifications.use-case';
import { MarkNotificationsReadUseCase } from '../use-cases/mark-notifications-read.use-case';
import type { ApiNotification } from '../../data/services/notification.service';

export function useNotifications() {
  const [notifications, setNotifications] = useState<ApiNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await new GetNotificationsUseCase().execute();
      setNotifications(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notifications');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));

  const markAllRead = useCallback(async () => {
    await new MarkNotificationsReadUseCase().markAll();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const markRead = useCallback(async (id: number) => {
    await new MarkNotificationsReadUseCase().markOne(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return { notifications, loading, error, refresh, markAllRead, markRead, unreadCount };
}

export function useUnreadNotificationCount() {
  const [count, setCount] = useState(0);
  const refresh = useCallback(async () => {
    try {
      const c = await new MarkNotificationsReadUseCase().unreadCount();
      setCount(c);
    } catch {
      // ignore badge errors
    }
  }, []);
  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));
  return { count, refresh };
}
