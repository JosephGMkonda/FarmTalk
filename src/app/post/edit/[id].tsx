import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  ActivityIndicator, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { GetPostUseCase } from '../../../business/use-cases/get-post.use-case';
import { UpdatePostUseCase } from '../../../business/use-cases/update-post.use-case';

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

export default function EditPostScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const postId = params.id || '';
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const post = await new GetPostUseCase().execute(postId);
        setTitle(post.title || '');
        setContent(post.content || '');
        setTags((post.tags || []).map((t: { name: string }) => t.name).join(', '));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load post');
      } finally {
        setLoading(false);
      }
    })();
  }, [postId]);

  const save = async () => {
    if (!title.trim() && !content.trim()) {
      Alert.alert('Empty post', 'Please add some text before saving.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await new UpdatePostUseCase().execute(postId, {
        title: title.trim() || content.trim(),
        content: content.trim(),
        tagsNames: tags.split(',').map((t) => t.trim()).filter(Boolean),
      });
      router.back();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save post');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.intro}>
            <Ionicons name="create-outline" size={20} color={COLORS.primary} />
            <Text style={styles.introText}>Edit your post and save your changes.</Text>
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          {loading ? (
            <View style={styles.loadingBox}><ActivityIndicator color={COLORS.primary} /></View>
          ) : (
            <>
              <Text style={styles.label}>Title</Text>
              <TextInput
                style={styles.input}
                value={title}
                onChangeText={setTitle}
                placeholder="Give your post a title"
                placeholderTextColor="#A0AAA2"
              />

              <Text style={[styles.label, styles.labelSpaced]}>What's on your mind?</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={content}
                onChangeText={setContent}
                placeholder="Share with the community"
                placeholderTextColor="#A0AAA2"
                multiline
                textAlignVertical="top"
              />

              <Text style={[styles.label, styles.labelSpaced]}>Tags</Text>
              <TextInput
                style={styles.input}
                value={tags}
                onChangeText={setTags}
                placeholder="e.g. Maize, Irrigation"
                placeholderTextColor="#A0AAA2"
              />

              <TouchableOpacity
                style={[styles.saveButton, saving && styles.saveButtonDisabled]}
                onPress={save}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color={COLORS.white} />
                ) : (
                  <Text style={styles.saveText}>Save Changes</Text>
                )}
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 30 },
  intro: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: COLORS.lightGreen, borderRadius: 14, padding: 14, marginBottom: 18 },
  introText: { flex: 1, fontSize: 13, color: COLORS.darkGreen, fontWeight: '600' },
  label: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginBottom: 7 },
  labelSpaced: { marginTop: 16 },
  input: { minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.white, paddingHorizontal: 14, fontSize: 13, color: COLORS.text },
  textArea: { minHeight: 140, paddingTop: 12 },
  saveButton: { marginTop: 22, minHeight: 52, borderRadius: 13, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  saveButtonDisabled: { opacity: 0.7 },
  saveText: { color: COLORS.white, fontWeight: '800', fontSize: 14 },
  errorText: { color: '#C0392B', fontSize: 12, marginBottom: 10 },
  loadingBox: { padding: 30, alignItems: 'center' },
});
