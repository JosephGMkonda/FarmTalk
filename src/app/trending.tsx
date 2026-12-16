import { useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
  RefreshControl, ActivityIndicator, Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTrends } from '../business/hooks/use-trends';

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

export default function TrendingScreen() {
  const insets = useSafeAreaInsets();
  const [search, setSearch] = useState('');
  const { trends, loading, error, refresh } = useTrends();

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return trends;
    return trends.filter((t) =>
      t.title.toLowerCase().includes(q) || (t.meta || '').toLowerCase().includes(q)
    );
  }, [trends, search]);

  return (
    <View style={styles.container}>
      <StatusBarSpacer top={insets.top} />

      <View style={styles.topBar}>
        <View style={styles.heading}>
          <Text style={styles.title}>Trend Now</Text>
          <Text style={styles.subtitle}>What farmers are talking about today</Text>
        </View>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={19} color="#8A948C" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search trends"
            placeholderTextColor="#98A29A"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color="#A0AAA2" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <FlatList
        data={visible}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={COLORS.primary} />}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.empty}>
              <Ionicons name="trending-up-outline" size={30} color={COLORS.primary} />
              <Text style={styles.emptyTitle}>No trends yet</Text>
              <Text style={styles.emptyText}>Pull to refresh or try another search.</Text>
            </View>
          ) : undefined
        }
        renderItem={({ item, index }) => (
          <TouchableOpacity
            style={[styles.card, index !== visible.length - 1 && styles.divider]}
            activeOpacity={item.link ? 0.7 : 1}
            onPress={() => {
              if (item.link) void Linking.openURL(item.link);
            }}
          >
            <Ionicons
              name={(item.icon || 'trending-up-outline') as React.ComponentProps<typeof Ionicons>['name']}
              size={22}
              color={COLORS.primary}
              style={styles.icon}
            />
            <View style={styles.body}>
              <Text style={styles.trendTitle}>{item.title}</Text>
              <Text style={styles.meta}>{item.meta || item.category || 'Trending'}</Text>
            </View>
            {item.link ? <Ionicons name="chevron-forward" size={18} color="#A6B0A8" /> : null}
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

function StatusBarSpacer({ top }: { top: number }) {
  return <View style={{ height: top, backgroundColor: COLORS.white }} />;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  topBar: { backgroundColor: COLORS.white, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  heading: { marginBottom: 12 },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.text },
  subtitle: { marginTop: 3, fontSize: 12, color: COLORS.secondary },
  searchBar: { minHeight: 44, borderRadius: 13, backgroundColor: '#F3F6F3', borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center' },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 13, color: COLORS.text },
  errorText: { color: '#C0392B', fontSize: 12, paddingHorizontal: 16, paddingTop: 8 },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  card: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, backgroundColor: COLORS.white, paddingHorizontal: 14 },
  divider: { borderBottomWidth: 1, borderBottomColor: COLORS.border },
  icon: { marginRight: 12 },
  body: { flex: 1, paddingRight: 8 },
  trendTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text, lineHeight: 20 },
  meta: { marginTop: 5, fontSize: 12, color: COLORS.secondary },
  empty: { alignItems: 'center', paddingVertical: 50, paddingHorizontal: 24 },
  emptyTitle: { marginTop: 12, fontSize: 15, fontWeight: '800', color: COLORS.text },
  emptyText: { marginTop: 6, fontSize: 12, color: COLORS.secondary, textAlign: 'center' },
});
