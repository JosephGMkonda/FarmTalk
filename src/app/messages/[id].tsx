import { useCallback, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
  ActivityIndicator, KeyboardAvoidingView, Platform, Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useConversationMessages } from '../../business/hooks/use-chat';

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

function timeLabel(dateString: string) {
  const d = new Date(dateString);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function ConversationScreen() {
  const params = useLocalSearchParams<{ id?: string; name?: string }>();
  const conversationId = Number(params.id);
  const { messages, loading, error, sending, send } = useConversationMessages(
    Number.isFinite(conversationId) ? conversationId : null
  );
  const [text, setText] = useState('');
  const listRef = useRef<FlatList>(null);

  const handleSend = useCallback(async () => {
    const body = text.trim();
    if (!body || sending) return;
    setText('');
    const ok = await send(body);
    if (!ok) setText(body);
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
  }, [text, sending, send]);

  const displayName = params.name || 'Chat';

  return (
    <View style={styles.container}>
      <View style={styles.contactBar}>
        <View style={styles.contactAvatar}>
          <Ionicons name="person" size={20} color={COLORS.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.contactName}>{displayName}</Text>
          <Text style={styles.contactStatus}>You follow each other</Text>
        </View>
        <Ionicons name="shield-checkmark-outline" size={20} color={COLORS.primary} />
      </View>

      {error ? <Text style={styles.banner}>{error}</Text> : null}

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => String(item.id)}
          style={styles.list}
          contentContainerStyle={[
            styles.listContent,
            messages.length === 0 && { flex: 1, justifyContent: 'center' },
          ]}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
          ListEmptyComponent={
            !loading ? (
              <View style={styles.empty}>
                <Ionicons name="chatbubble-outline" size={30} color={COLORS.primary} />
                <Text style={styles.emptyTitle}>Start the conversation</Text>
                <Text style={styles.emptyText}>Say hello to {displayName}.</Text>
              </View>
            ) : undefined
          }
          renderItem={({ item }) => (
            <View style={[styles.row, item.is_mine && styles.rowMine]}>
              {!item.is_mine && (
                item.sender_avatar ? (
                  <Image source={{ uri: item.sender_avatar }} style={styles.messageAvatar} />
                ) : (
                  <View style={[styles.messageAvatar, styles.messageAvatarFallback]}>
                    <Ionicons name="person" size={15} color={COLORS.primary} />
                  </View>
                )
              )}
              <View style={[styles.bubble, item.is_mine && styles.bubbleMine]}>
                <Text style={[styles.bubbleText, item.is_mine && styles.bubbleTextMine]}>{item.body}</Text>
                <Text style={[styles.bubbleTime, item.is_mine && styles.bubbleTimeMine]}>
                  {timeLabel(item.created_at)}{item.is_mine ? (item.read_at ? ' • Read' : ' • Sent') : ''}
                </Text>
              </View>
            </View>
          )}
        />

        <View style={styles.composer}>
          <TextInput
            style={styles.input}
            value={text}
            onChangeText={setText}
            placeholder="Write a message..."
            placeholderTextColor="#9AA49C"
            multiline
            maxLength={4000}
            onSubmitEditing={() => void handleSend()}
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!text.trim() || sending) && styles.sendBtnDisabled]}
            onPress={() => void handleSend()}
            disabled={!text.trim() || sending}
          >
            {sending ? (
              <ActivityIndicator size="small" color={COLORS.white} />
            ) : (
              <Ionicons name="send" size={18} color={COLORS.white} />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  contactBar: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  contactAvatar: { width: 42, height: 42, borderRadius: 15, backgroundColor: COLORS.lightGreen, alignItems: 'center', justifyContent: 'center' },
  contactName: { fontSize: 14, fontWeight: '800', color: COLORS.text },
  contactStatus: { marginTop: 3, fontSize: 11, color: COLORS.primary },
  banner: { color: '#C0392B', fontSize: 12, paddingHorizontal: 16, paddingTop: 8 },
  list: { flex: 1 },
  listContent: { paddingHorizontal: 14, paddingVertical: 12 },
  empty: { alignItems: 'center', paddingVertical: 30 },
  emptyTitle: { marginTop: 10, fontSize: 15, fontWeight: '800', color: COLORS.text },
  emptyText: { marginTop: 4, fontSize: 12, color: COLORS.secondary },
  row: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 10, paddingRight: 40 },
  rowMine: { justifyContent: 'flex-end', paddingRight: 0, paddingLeft: 40 },
  messageAvatar: { width: 30, height: 30, borderRadius: 12, marginRight: 8, backgroundColor: '#E8ECE8' },
  messageAvatarFallback: { backgroundColor: COLORS.lightGreen, alignItems: 'center', justifyContent: 'center' },
  bubble: { maxWidth: '82%', backgroundColor: COLORS.white, borderRadius: 16, borderBottomLeftRadius: 5, paddingHorizontal: 13, paddingVertical: 10, borderWidth: 1, borderColor: COLORS.border },
  bubbleMine: { backgroundColor: COLORS.primary, borderBottomRightRadius: 5, borderBottomLeftRadius: 16, borderColor: COLORS.primary },
  bubbleText: { fontSize: 13, color: COLORS.text, lineHeight: 19 },
  bubbleTextMine: { color: COLORS.white },
  bubbleTime: { marginTop: 5, fontSize: 10, color: COLORS.secondary, alignSelf: 'flex-end' },
  bubbleTimeMine: { color: 'rgba(255,255,255,0.8)' },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.border },
  input: { flex: 1, minHeight: 44, maxHeight: 110, borderRadius: 14, backgroundColor: '#F3F6F3', borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 14, paddingTop: 11, paddingBottom: 11, fontSize: 13, color: COLORS.text, textAlignVertical: 'center' },
  sendBtn: { width: 46, height: 46, borderRadius: 15, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  sendBtnDisabled: { backgroundColor: '#B7D6C1' },
});
