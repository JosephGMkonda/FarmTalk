import { useEffect, useState } from 'react';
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
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GetQuestionUseCase } from '../../business/use-cases/get-question.use-case';
import { ListAnswersUseCase } from '../../business/use-cases/list-answers.use-case';
import { CreateAnswerUseCase } from '../../business/use-cases/create-answer.use-case';
import type { ApiQuestion, ApiAnswer } from '../../data/services/question.service';

const COLORS = {
  primary: '#078B35',
  darkGreen: '#105C2B',
  lightGreen: '#EAF6ED',
  background: '#F6F8F6',
  white: '#FFFFFF',
  text: '#1D2921',
  secondary: '#78847B',
  border: '#E9EEE9',
  orange: '#F59E0B',
};

function timeAgo(dateString: string) {
  const date = new Date(dateString);
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || 'U') + (parts[1]?.[0] || '')).toUpperCase();
}

export default function QuestionDetailScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const questionId = Array.isArray(id) ? id[0] : id;

  const [question, setQuestion] = useState<ApiQuestion | null>(null);
  const [answers, setAnswers] = useState<ApiAnswer[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!questionId) return;
    setLoading(true);
    setError(null);
    try {
      const [q, a] = await Promise.all([
        new GetQuestionUseCase().execute(questionId),
        new ListAnswersUseCase().execute(questionId),
      ]);
      setQuestion(q);
      setAnswers(a);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load question');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, [questionId]);

  const handleSend = async () => {
    const value = text.trim();
    if (!value || !questionId || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const created = await new CreateAnswerUseCase().execute(questionId, value);
      setAnswers((prev) => [...prev, created]);
      setText('');
      setQuestion((prev) =>
        prev
          ? {
              ...prev,
              answers_count: (prev.answers_count ?? 0) + 1,
              is_answered: true,
            }
          : prev
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to post answer');
    } finally {
      setSubmitting(false);
    }
  };

  const authorName = question?.author?.username || question?.author?.email || 'Farmer';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          data={answers}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          refreshControl={<RefreshControl refreshing={loading} onRefresh={load} tintColor={COLORS.primary} />}
          ListHeaderComponent={
            <View>
              {question ? (
                <View style={styles.questionCard}>
                  <View style={styles.authorRow}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>{initials(authorName)}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.authorName}>{authorName}</Text>
                      <Text style={styles.meta}>{'Malawi • '}{timeAgo(question.created_at)}</Text>
                    </View>
                    <View style={styles.categoryPill}>
                      <Text style={styles.categoryPillText}>{question.category || 'General'}</Text>
                    </View>
                  </View>

                  <Text style={styles.title}>{question.title}</Text>
                  <Text style={styles.description}>{question.description}</Text>

                  <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                      <Ionicons name="chatbubble-ellipses-outline" size={16} color={COLORS.primary} />
                      <Text style={styles.statText}>{question.answers_count ?? answers.length} Answers</Text>
                    </View>
                    <View style={styles.statItem}>
                      <Ionicons name="eye-outline" size={16} color={COLORS.secondary} />
                      <Text style={styles.statText}>{question.views_count ?? 0} Views</Text>
                    </View>
                    <View style={[styles.statusBadge, (question.is_answered || (question.answers_count ?? 0) > 0) ? styles.answeredBadge : styles.unansweredBadge]}>
                      <Text style={[styles.statusText, (question.is_answered || (question.answers_count ?? 0) > 0) ? { color: COLORS.primary } : { color: '#B7791F' }]}>
                        {(question.is_answered || (question.answers_count ?? 0) > 0) ? 'Answered' : 'Needs answer'}
                      </Text>
                    </View>
                  </View>
                </View>
              ) : loading ? (
                <View style={styles.loadingBox}><ActivityIndicator color={COLORS.primary} /></View>
              ) : null}

              <Text style={styles.sectionTitle}>Answers ({answers.length})</Text>
              {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </View>
          }
          ListEmptyComponent={!loading ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}><Ionicons name="chatbubble-ellipses-outline" size={30} color={COLORS.primary} /></View>
              <Text style={styles.emptyTitle}>No answers yet</Text>
              <Text style={styles.emptyDesc}>Be the first to help this farmer.</Text>
            </View>
          ) : undefined}
          renderItem={({ item }) => {
            const name = item.author?.username || item.author?.email || 'Farmer';
            return (
              <View style={styles.answerCard}>
                <View style={styles.answerHeader}>
                  <View style={styles.answerAvatar}><Text style={styles.answerAvatarText}>{initials(name)}</Text></View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.answerName}>{name}</Text>
                    <Text style={styles.answerTime}>{timeAgo(item.created_at)}</Text>
                  </View>
                </View>
                <Text style={styles.answerText}>{item.content}</Text>
              </View>
            );
          }}
        />

        <View style={[styles.inputBar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
          <TextInput
            style={styles.input}
            placeholder="Write an answer..."
            placeholderTextColor={COLORS.secondary}
            value={text}
            onChangeText={setText}
            multiline
            maxLength={2000}
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!text.trim() || submitting) && { opacity: 0.5 }]}
            onPress={handleSend}
            disabled={!text.trim() || submitting}
          >
            {submitting ? <ActivityIndicator size="small" color={COLORS.white} /> : <Ionicons name="send" size={16} color={COLORS.white} />}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 20, flexGrow: 1 },
  questionCard: { backgroundColor: COLORS.white, borderRadius: 16, padding: 15, borderWidth: 1, borderColor: COLORS.border, marginBottom: 16 },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 42, height: 42, borderRadius: 14, backgroundColor: COLORS.lightGreen, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: COLORS.darkGreen, fontWeight: '800', fontSize: 13 },
  authorName: { fontSize: 13, fontWeight: '800', color: COLORS.text },
  meta: { fontSize: 10, color: COLORS.secondary, marginTop: 3 },
  categoryPill: { backgroundColor: COLORS.lightGreen, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  categoryPillText: { color: COLORS.darkGreen, fontSize: 10, fontWeight: '700' },
  title: { fontSize: 17, fontWeight: '800', color: COLORS.text, lineHeight: 24, marginTop: 14 },
  description: { fontSize: 13, lineHeight: 20, color: '#4E5A52', marginTop: 8 },
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: COLORS.border, flexWrap: 'wrap' },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  statText: { fontSize: 11, color: COLORS.secondary, fontWeight: '600' },
  statusBadge: { marginLeft: 'auto', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 7 },
  answeredBadge: { backgroundColor: '#EAF6ED' },
  unansweredBadge: { backgroundColor: '#FFF5E5' },
  statusText: { fontSize: 10, fontWeight: '700' },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text, marginBottom: 12 },
  answerCard: { backgroundColor: COLORS.white, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: COLORS.border, marginBottom: 10 },
  answerHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  answerAvatar: { width: 34, height: 34, borderRadius: 12, backgroundColor: COLORS.lightGreen, alignItems: 'center', justifyContent: 'center' },
  answerAvatarText: { color: COLORS.primary, fontWeight: '800', fontSize: 12 },
  answerName: { fontSize: 12, fontWeight: '800', color: COLORS.text },
  answerTime: { fontSize: 10, color: COLORS.secondary, marginTop: 2 },
  answerText: { fontSize: 13, lineHeight: 20, color: '#334038' },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingHorizontal: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.border, backgroundColor: COLORS.white },
  input: { flex: 1, minHeight: 44, maxHeight: 120, backgroundColor: '#F3F5F4', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, fontSize: 13, color: COLORS.text },
  sendBtn: { width: 44, height: 44, borderRadius: 14, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  loadingBox: { padding: 24, alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 16, marginBottom: 16 },
  emptyState: { alignItems: 'center', paddingVertical: 30, paddingHorizontal: 20 },
  emptyIcon: { width: 60, height: 60, borderRadius: 20, backgroundColor: COLORS.lightGreen, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  emptyTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  emptyDesc: { fontSize: 12, color: COLORS.secondary, marginTop: 5, textAlign: 'center' },
  errorText: { color: '#C0392B', fontSize: 12, marginBottom: 10 },
});
