import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useNotifications } from '../business/hooks/use-notifications';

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
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function iconForType(type: string) {
  if (type === 'like') return { name: 'heart' as const, color: '#D64545', bg: '#FDECEC' };
  if (type === 'comment') return { name: 'chatbubble' as const, color: COLORS.primary, bg: COLORS.lightGreen };
  if (type === 'follow') return { name: 'person-add' as const, color: '#2F6FED', bg: '#EAF1FF' };
  return { name: 'notifications' as const, color: COLORS.darkGreen, bg: COLORS.lightGreen };
}

export default function NotificationsScreen() {
  const { notifications, loading, error, refresh, markAllRead, markRead, unreadCount } = useNotifications();

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.title}>Notifications</Text>
          <Text style={styles.subtitle}>{unreadCount > 0 ? `${unreadCount} unread` : 'You are all caught up'}</Text>
        </View>
        {unreadCount > 0 && (
          <TouchableOpacity style={styles.markAllBtn} onPress={() => void markAllRead()}>
            <Text style={styles.markAllText}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      {loading && notifications.length === 0 ? (
        <View style={styles.center}><ActivityIndicator color={COLORS.primary} /></View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.primary} />}
          ListEmptyComponent={
            !loading ? (
              <View style={styles.empty}>
                <View style={styles.emptyIcon}><Ionicons name="notifications-outline" size={28} color={COLORS.primary} /></View>
                <Text style={styles.emptyTitle}>No notifications yet</Text>
                <Text style={styles.emptyText}>Likes, comments, and follows will show up here.</Text>
              </View>
            ) : undefined
          }
          renderItem={({ item }) => {
            const icon = iconForType(item.notif_type);
            return (
              <TouchableOpacity
                style={[styles.card, !item.read && styles.cardUnread]}
                activeOpacity={0.85}
                onPress={() => {
                  if (!item.read) void markRead(item.id);
                  // basic navigation for known types
                  if (item.notif_type === 'follow') {
                    router.push('/(tabs)/explore');
                  }
                }}
              >
                <View style={[styles.iconWrap, { backgroundColor: icon.bg }]}>
                  <Ionicons name={icon.name} size={18} color={icon.color} />
                </View>
                <View style={styles.body}>
                  <Text style={[styles.message, !item.read && styles.messageUnread]}>{item.message}</Text>
                  <Text style={styles.time}>{timeAgo(item.created_at)}</Text>
                </View>
                {!item.read && <View style={styles.unreadDot} />}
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
  subtitle: { marginTop: 3, fontSize: 12, color: COLORS.secondary },
  markAllBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: COLORS.lightGreen },
  markAllText: { fontSize: 12, fontWeight: '700', color: COLORS.darkGreen },
  list: { padding: 16, paddingBottom: 24 },
  card: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: COLORS.white, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, padding: 12, marginBottom: 10 },
  cardUnread: { backgroundColor: '#F7FBF8', borderColor: '#DCEFE2' },
  iconWrap: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  body: { flex: 1, paddingRight: 8 },
  message: { fontSize: 13, color: COLORS.text, lineHeight: 19 },
  messageUnread: { fontWeight: '700' },
  time: { marginTop: 5, fontSize: 11, color: COLORS.secondary },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary, marginTop: 6 },
  center: { padding: 30, alignItems: 'center' },
  empty: { alignItems: 'center', paddingVertical: 50, paddingHorizontal: 20 },
  emptyIcon: { width: 58, height: 58, borderRadius: 18, backgroundColor: COLORS.lightGreen, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  emptyText: { marginTop: 6, fontSize: 12, color: COLORS.secondary, textAlign: 'center', lineHeight: 18 },
  errorText: { color: '#C0392B', paddingHorizontal: 16, paddingTop: 10, fontSize: 12 },
});
