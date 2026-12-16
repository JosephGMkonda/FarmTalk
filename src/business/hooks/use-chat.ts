import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { GetConversationsUseCase } from '../use-cases/get-conversations.use-case';
import { GetChatUserContactsUseCase } from '../use-cases/get-chat-user-contacts.use-case';
import { GetMessagesUseCase } from '../use-cases/get-messages.use-case';
import { SendMessageUseCase } from '../use-cases/send-message.use-case';
import { MarkMessagesReadUseCase } from '../use-cases/mark-messages-read.use-case';
import type { ChatConversation, ChatMessage, ChatUser } from '../../data/services/chat.service';

const POLL_MS = 4000;

export function useConversations() {
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [contacts, setContacts] = useState<ChatUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const [data, contactData] = await Promise.all([
        new GetConversationsUseCase().execute(),
        new GetChatUserContactsUseCase().execute(),
      ]);
      setConversations(data);
      setContacts(contactData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load conversations');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refresh();
      const timer = setInterval(() => { void refresh(true); }, POLL_MS);
      return () => clearInterval(timer);
    }, [refresh])
  );

  const unreadTotal = conversations.reduce((sum, c) => sum + (c.unread_count || 0), 0);

  return { conversations, contacts, loading, error, refresh, unreadTotal };
}

/** Lightweight total unread message count for header badges. */
export function useUnreadMessageCount() {
  const [count, setCount] = useState(0);

  const refresh = useCallback(async () => {
    try {
      const conversations = await new GetConversationsUseCase().execute();
      setCount(
        conversations.reduce((sum, c) => sum + (c.unread_count || 0), 0)
      );
    } catch {
      // keep the previous count if the servers are unreachable
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refresh();
      const timer = setInterval(() => { void refresh(); }, 10000);
      return () => clearInterval(timer);
    }, [refresh])
  );

  return { count, refresh };
}

export function useConversationMessages(conversationId: number | null) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const initialized = useRef(false);

  const load = useCallback(async (silent = false) => {
    if (!conversationId) return;
    if (!silent && !initialized.current) setLoading(true);
    setError(null);
    try {
      const data = await new GetMessagesUseCase().execute(conversationId);
      setMessages(data);
      initialized.current = true;
      // mark read only when there are unread messages from the other person
      if (data.some((m) => !m.is_mine && !m.read_at)) {
        void new MarkMessagesReadUseCase().execute(conversationId).catch(() => {});
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load messages');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [conversationId]);

  useEffect(() => {
    initialized.current = false;
    setMessages([]);
    if (!conversationId) return;
    void load();
    const timer = setInterval(() => { void load(true); }, POLL_MS);
    return () => clearInterval(timer);
  }, [conversationId, load]);

  const send = useCallback(async (body: string) => {
    if (!conversationId || sending || !body.trim()) return false;
    setSending(true);
    try {
      const created = await new SendMessageUseCase().execute(conversationId, body.trim());
      setMessages((prev) => (prev.some((m) => m.id === created.id) ? prev : [...prev, created]));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message');
      return false;
    } finally {
      setSending(false);
    }
  }, [conversationId, sending]);

  return { messages, loading, error, sending, send, refresh: load };
}
