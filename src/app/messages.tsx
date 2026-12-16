import { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Image,
  RefreshControl, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useConversations } from '../business/hooks/use-chat';
import { OpenConversationUseCase } from '../business/use-cases/open-conversation.use-case';
import type { ChatUser } from '../data/services/chat.service';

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

function timeAgo(dateString: string) {
  const d = new Date(dateString);
  const mins = Math.floor((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  return `${days}d`;
}

export default function MessagesScreen() {
  const { conversations, contacts, loading, error, refresh } = useConversations();
  const [showContacts, setShowContacts] = useState(false);
  const [openingId, setOpeningId] = useState<number | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const openChat = async (other: ChatUser) => {
    if (openingId) return;
    setOpeningId(other.id);
    try {
      const conversation = await new OpenConversationUseCase().execute(other.id);
      router.push({
        pathname: '/messages/[id]',
        params: { id: String(conversation.id), name: other.username || other.email },
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to open chat';
      // surface inline via error banner through refresh error is not enough; use alert-free banner
      setBanner(msg);
    } finally {
      setOpeningId(null);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.title}>Messages</Text>
          <Text style={styles.subtitle}>Chats with farmers you follow each other</Text>
        </View>
        <TouchableOpacity
          style={[styles.newBtn, showContacts && styles.newBtnActive]}
          onPress={() => { setBanner(null); setShowContacts((v) => !v); }}
        >
          <Ionicons name={showContacts ? 'close' : 'create-outline'} size={17} color={showContacts ? COLORS.darkGreen : COLORS.white} />
          <Text style={[styles.newBtnText, showContacts && styles.newBtnTextActive]}>
            {showContacts ? 'Cancel' : 'New'}
          </Text>
        </TouchableOpacity>
      </View>

      {banner ? <Text style={styles.banner}>{banner}</Text> : null}
      {error ? <Text style={styles.banner}>{error}</Text> : null}

      {showContacts ? (
        <FlatList
          data={contacts}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.primary} />}
          ListHeaderComponent={
            <Text style={styles.listHeading}>People you can message</Text>
          }
          ListEmptyComponent={
            !loading ? (
              <View style={styles.empty}>
                <Ionicons name="people-outline" size={28} color={COLORS.primary} />
                <Text style={styles.emptyTitle}>No contacts yet</Text>
                <Text style={styles.emptyText}>
                  Follow each other with another farmer on Explore to unlock messaging.
                </Text>
              </View>
            ) : undefined
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.personCard}
              onPress={() => void openChat(item)}
              disabled={openingId !== null}
            >
              {item.avatar_url ? (
                <Image source={{ uri: item.avatar_url }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.avatarFallback]}>
                  <Ionicons name="person" size={21} color={COLORS.primary} />
                </View>
              )}
              <View style={styles.personInfo}>
                <Text style={styles.personName}>{item.username || item.email}</Text>
                <Text style={styles.personRole}>{item.farmType || 'Farmer'}</Text>
              </View>
              {openingId === item.id ? (
                <ActivityIndicator size="small" color={COLORS.primary} />
              ) : (
                <Ionicons name="chatbubble-outline" size={20} color={COLORS.primary} />
              )}
            </TouchableOpacity>
          )}
        />
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.primary} />}
          ListEmptyComponent={
            !loading ? (
              <View style={styles.empty}>
                <Ionicons name="chatbubbles-outline" size={30} color={COLORS.primary} />
                <Text style={styles.emptyTitle}>No messages yet</Text>
                <Text style={styles.emptyText}>
                  Tap “New” to message someone you follow each other.
                </Text>
              </View>
            ) : undefined
          }
          renderItem={({ item }) => {
            const other = item.other_user;
            return (
              <TouchableOpacity
                style={styles.conversationCard}
                onPress={() => router.push({
                  pathname: '/messages/[id]',
                  params: { id: String(item.id), name: other?.username || other?.email || 'Chat' },
                })}
              >
                {other?.avatar_url ? (
                  <Image source={{ uri: other.avatar_url }} style={styles.avatar} />
                ) : (
                  <View style={[styles.avatar, styles.avatarFallback]}>
                    <Ionicons name="person" size={21} color={COLORS.primary} />
                  </View>
                )}
                <View style={styles.personInfo}>
                  <Text style={styles.personName}>{other?.username || other?.email || 'Farmer'}</Text>
                  <Text style={styles.preview} numberOfLines={1}>
                    {item.last_message
                      ? `${item.last_message.is_mine ? 'You: ' : ''}${item.last_message.body}`
                      : 'Say hello'}
                  </Text>
                </View>
                <View style={styles.rightSide}>
                  {item.last_message ? <Text style={styles.time}>{timeAgo(item.last_message.created_at)}</Text> : null}
                  {(item.unread_count || 0) > 0 && (
                    <View style={styles.unreadBadge}><Text style={styles.unreadText}>{item.unread_count}</Text></View>
                  )}
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  topBar: { paddingHorizontal: 16, paddingVertical: 14, backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  subtitle: { marginTop: 3, fontSize: 11, color: COLORS.secondary },
  newBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 13, paddingVertical: 9, borderRadius: 11, backgroundColor: COLORS.primary },
  newBtnActive: { backgroundColor: COLORS.lightGreen },
  newBtnText: { color: COLORS.white, fontWeight: '800', fontSize: 12 },
  newBtnTextActive: { color: COLORS.darkGreen },
  banner: { color: '#C0392B', fontSize: 12, paddingHorizontal: 16, paddingTop: 10 },
  list: { padding: 16, paddingBottom: 24 },
  listHeading: { fontSize: 12, fontWeight: '800', color: COLORS.secondary, marginBottom: 10, textTransform: 'uppercase' },
  conversationCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border, padding: 12, marginBottom: 10 },
  personCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border, padding: 12, marginBottom: 10 },
  avatar: { width: 50, height: 50, borderRadius: 17, backgroundColor: '#E8ECE8' },
  avatarFallback: { backgroundColor: COLORS.lightGreen, alignItems: 'center', justifyContent: 'center' },
  personInfo: { flex: 1, marginLeft: 12, marginRight: 10 },
  personName: { fontSize: 14, fontWeight: '800', color: COLORS.text },
  personRole: { marginTop: 3, fontSize: 12, color: COLORS.secondary },
  preview: { marginTop: 4, fontSize: 12, color: COLORS.secondary },
  rightSide: { alignItems: 'flex-end', gap: 6 },
  time: { fontSize: 11, color: COLORS.secondary },
  unreadBadge: { minWidth: 22, height: 22, borderRadius: 11, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  unreadText: { color: COLORS.white, fontSize: 11, fontWeight: '800' },
  empty: { alignItems: 'center', paddingVertical: 50, paddingHorizontal: 24 },
  emptyTitle: { marginTop: 12, fontSize: 16, fontWeight: '800', color: COLORS.text },
  emptyText: { marginTop: 6, fontSize: 12, color: COLORS.secondary, textAlign: 'center', lineHeight: 18 },
});
