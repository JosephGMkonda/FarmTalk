import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ToastAndroid,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CreateQuestionUseCase } from '../../business/use-cases/create-question.use-case';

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

const CATEGORIES = ['Crops', 'Livestock', 'Poultry', 'Irrigation', 'Agribusiness', 'General'];

export default function AskQuestionScreen() {
  const insets = useSafeAreaInsets();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('General');
  const [submitting, setSubmitting] = useState(false);

  const handlePublish = async () => {
    if (!title.trim()) {
      Alert.alert('Missing question', 'Please enter your question title.');
      return;
    }

    if (!description.trim()) {
      Alert.alert(
        'Missing details',
        'Please describe your farming question.'
      );
      return;
    }

    if (title.trim().length < 10) {
      Alert.alert(
        'Question too short',
        'Please provide a more descriptive question title.'
      );
      return;
    }

    if (submitting) return;

    const payload = {
      title: title.trim(),
      description: description.trim(),
      category,
    };

    setSubmitting(true);
    if (Platform.OS === 'android') {
      ToastAndroid.show('Posting question...', ToastAndroid.SHORT);
    }

    const useCase = new CreateQuestionUseCase();
    const publishPromise = useCase.execute(payload)
      .then(() => {
        if (Platform.OS === 'android') {
          ToastAndroid.show('Question posted', ToastAndroid.SHORT);
        }
      })
      .catch((error) => {
        const msg = error instanceof Error ? error.message : 'Failed to post question';
        if (Platform.OS === 'android') {
          ToastAndroid.show(msg, ToastAndroid.LONG);
        } else {
          Alert.alert('Error', msg);
        }
      });

    // Let user continue using the app while question posts in background.
    router.back();
    void publishPromise;
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, 25) },
          ]}
        >
          {/* INTRO */}
       

          {/* QUESTION TITLE */}
          <View style={styles.formSection}>
            <Text style={styles.label}>
              Question title
              <Text style={styles.required}> *</Text>
            </Text>

            <Text style={styles.helper}>
              Write a clear question that explains what you need help with.
            </Text>

            <TextInput
              style={styles.titleInput}
              placeholder="e.g. What is the best fertilizer for maize?"
              placeholderTextColor="#A0AAA2"
              value={title}
              onChangeText={setTitle}
              maxLength={150}
            />

            <Text style={styles.characterCount}>
              {title.length}/150
            </Text>
          </View>

          {/* QUESTION DESCRIPTION */}
          <View style={styles.formSection}>
            <Text style={styles.label}>
              Describe your question
              <Text style={styles.required}> *</Text>
            </Text>

            <Text style={styles.helper}>
              Provide more details to help other farmers understand
              your situation.
            </Text>

            <TextInput
              style={styles.descriptionInput}
              placeholder="Explain your farming challenge here..."
              placeholderTextColor="#A0AAA2"
              value={description}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
              maxLength={2000}
            />

            <Text style={styles.characterCount}>
              {description.length}/2000
            </Text>
          </View>

          {/* CATEGORY */}
          <View style={styles.formSection}>
            <Text style={styles.label}>Category</Text>
            <Text style={styles.helper}>Choose a category so farmers can find your question.</Text>
            <View style={styles.categoryWrap}>
              {CATEGORIES.map((item) => {
                const active = item === category;
                return (
                  <TouchableOpacity
                    key={item}
                    style={[styles.categoryChip, active && styles.categoryChipActive]}
                    onPress={() => setCategory(item)}
                  >
                    <Text style={[styles.categoryChipText, active && styles.categoryChipTextActive]}>{item}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* PUBLISH BUTTON */}
          <TouchableOpacity
            style={[
              styles.publishButton,
              submitting && { opacity: 0.7 },
            ]}
            onPress={handlePublish}
            disabled={submitting}
            activeOpacity={0.85}
          >
            {submitting ? (
              <Text style={styles.publishButtonText}>
                Publishing...
              </Text>
            ) : (
              <>
                <Ionicons
                  name="send"
                  size={18}
                  color={COLORS.white}
                />

                <Text style={styles.publishButtonText}>
                  Publish Question
                </Text>
              </>
            )}
          </TouchableOpacity>

          <Text style={styles.bottomNote}>
            Your question will be shared with the FarmTalk community.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    height: 58,
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },

  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
  },

  scrollContent: {
    paddingHorizontal: 17,
    paddingTop: 18,
  },

  introCard: {
    backgroundColor: COLORS.lightGreen,
    padding: 15,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 28,
  },

  introIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },

  introTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.darkGreen,
  },

  introDescription: {
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.secondary,
    marginTop: 5,
  },

  formSection: {
    marginBottom: 25,
  },

  label: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
  },

  required: {
    color: '#E53935',
  },

  helper: {
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.secondary,
    marginTop: 5,
    marginBottom: 11,
  },

  titleInput: {
    minHeight: 53,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    fontSize: 13,
    color: COLORS.text,
  },

  characterCount: {
    fontSize: 10,
    color: COLORS.secondary,
    textAlign: 'right',
    marginTop: 6,
  },

  descriptionInput: {
    minHeight: 160,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    padding: 14,
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.text,
  },

  publishButton: {
    minHeight: 53,
    backgroundColor: COLORS.primary,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    elevation: 2,
  },

  publishButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.white,
  },

  bottomNote: {
    textAlign: 'center',
    fontSize: 10,
    color: COLORS.secondary,
    marginTop: 13,
    marginBottom: 10,
  },

  categoryWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  categoryChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  categoryChipText: {
    fontSize: 11,
    color: COLORS.secondary,
    fontWeight: '600',
  },

  categoryChipTextActive: {
    color: COLORS.white,
    fontWeight: '700',
  },
});
