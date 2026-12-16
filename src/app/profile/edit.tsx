import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StatusBar,
  Alert,
  ActivityIndicator,
  Platform,
  ToastAndroid,
  KeyboardAvoidingView,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { GetMyProfileUseCase } from '../../business/use-cases/get-my-profile.use-case';
import { UpdateMyProfileUseCase } from '../../business/use-cases/update-my-profile.use-case';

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

type PickedAvatar = { uri: string; name: string; type: string } | null;

export default function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState('');
  const [pickedAvatar, setPickedAvatar] = useState<PickedAvatar>(null);
  const [form, setForm] = useState({
    bio: '',
    location: '',
    farmType: '',
    phone_number: '',
    experience: '',
    interests: '',
  });

  useEffect(() => {
    (async () => {
      try {
        const data = await new GetMyProfileUseCase().execute();
        const p = data.profile;
        setAvatarUrl(p.avatar_url || '');
        setForm({
          bio: p.bio || '',
          location: p.location || '',
          farmType: p.farmType || '',
          phone_number: p.phone_number || '',
          experience: p.experience || '',
          interests: p.interests || '',
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to load profile';
        Alert.alert('Error', msg);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const set = (key: keyof typeof form, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const pickAvatar = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Please allow photo access to change your profile picture.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled || !result.assets?.[0]) return;
    const asset = result.assets[0];
    const name = asset.fileName || `avatar-${Date.now()}.jpg`;
    const type = asset.mimeType || 'image/jpeg';
    setPickedAvatar({ uri: asset.uri, name, type });
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await new UpdateMyProfileUseCase().execute({
        ...form,
        ...(pickedAvatar ? { avatar_upload: pickedAvatar } : {}),
      });
      if (Platform.OS === 'android') ToastAndroid.show('Profile updated', ToastAndroid.SHORT);
      router.back();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update profile';
      Alert.alert('Error', msg);
    } finally {
      setSaving(false);
    }
  };

  const previewUri = pickedAvatar?.uri || avatarUrl;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.avatarSection}>
            <TouchableOpacity style={styles.avatarWrap} onPress={pickAvatar} activeOpacity={0.85}>
              {previewUri ? (
                <Image source={{ uri: previewUri }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Ionicons name="person" size={42} color={COLORS.primary} />
                </View>
              )}
              <View style={styles.cameraBadge}>
                <Ionicons name="camera" size={16} color={COLORS.white} />
              </View>
            </TouchableOpacity>
            <Text style={styles.avatarHint}>Tap to change profile picture</Text>
          </View>

          {loading ? (
            <View style={styles.loadingBox}><ActivityIndicator color={COLORS.primary} /></View>
          ) : (
            <>
              <Field label="Bio" value={form.bio} onChangeText={(v) => set('bio', v)} placeholder="Tell the community about yourself" multiline />
              <Field label="Location" value={form.location} onChangeText={(v) => set('location', v)} placeholder="e.g. Mzimba, Malawi" />
              <Field label="Farm type" value={form.farmType} onChangeText={(v) => set('farmType', v)} placeholder="e.g. Crop farming" />
              <Field label="Farming experience" value={form.experience} onChangeText={(v) => set('experience', v)} placeholder="e.g. 5 years farming" />
              <Field label="Interests" value={form.interests} onChangeText={(v) => set('interests', v)} placeholder="e.g. Maize, Agribusiness, Technology" />
              <Field label="Phone number" value={form.phone_number} onChangeText={(v) => set('phone_number', v)} placeholder="e.g. +265..." keyboardType="phone-pad" />

              <TouchableOpacity style={[styles.saveButton, saving && { opacity: 0.7 }]} onPress={handleSave} disabled={saving}>
                {saving ? <ActivityIndicator color={COLORS.white} /> : (
                  <>
                    <Ionicons name="save-outline" size={18} color={COLORS.white} />
                    <Text style={styles.saveText}>Save Changes</Text>
                  </>
                )}
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function Field({
  label, value, onChangeText, placeholder, multiline, keyboardType,
}: {
  label: string; value: string; onChangeText: (v: string) => void; placeholder?: string; multiline?: boolean; keyboardType?: any;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.inputMultiline]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#A0AAA2"
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        keyboardType={keyboardType}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 30 },
  avatarSection: { alignItems: 'center', marginBottom: 18, marginTop: 6 },
  avatarWrap: { width: 96, height: 96, borderRadius: 30, backgroundColor: COLORS.white, padding: 4 },
  avatarImage: { width: '100%', height: '100%', borderRadius: 26 },
  avatarPlaceholder: { flex: 1, borderRadius: 26, backgroundColor: COLORS.lightGreen, alignItems: 'center', justifyContent: 'center' },
  cameraBadge: { position: 'absolute', right: -2, bottom: -2, width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: COLORS.white },
  avatarHint: { marginTop: 10, fontSize: 12, color: COLORS.secondary, fontWeight: '600' },
  field: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: '700', color: COLORS.text, marginBottom: 7 },
  input: { minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.white, paddingHorizontal: 14, fontSize: 13, color: COLORS.text },
  inputMultiline: { minHeight: 100, paddingTop: 12, paddingBottom: 12 },
  saveButton: { marginTop: 10, minHeight: 52, backgroundColor: COLORS.primary, borderRadius: 13, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  saveText: { color: COLORS.white, fontWeight: '800', fontSize: 14 },
  loadingBox: { padding: 30, alignItems: 'center' },
});
