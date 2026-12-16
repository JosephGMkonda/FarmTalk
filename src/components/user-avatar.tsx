import { View, Text, Image, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const COLORS = {
  primary: '#078B35',
  lightGreen: '#EAF6ED',
  text: '#1D2921',
};

type Props = {
  uri?: string | null;
  name?: string | null;
  size?: number;
  radius?: number;
};

function initials(name?: string | null) {
  const value = (name || '').trim();
  if (!value) return '';
  const parts = value.split(/[\s@._-]+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

/** Avatar with a real photo when available, otherwise initials / person icon. */
export function UserAvatar({ uri, name, size = 44, radius }: Props) {
  const hasPhoto = typeof uri === 'string' && /^https?:\/\//i.test(uri.trim());
  const label = initials(name);

  if (hasPhoto) {
    return (
      <Image
        source={{ uri: (uri as string).trim() }}
        style={[styles.image, { width: size, height: size, borderRadius: radius ?? size / 3 }]}
      />
    );
  }

  return (
    <View
      style={[
        styles.fallback,
        { width: size, height: size, borderRadius: radius ?? size / 3 },
      ]}
    >
      {label ? (
        <Text style={[styles.initials, { fontSize: Math.max(12, size * 0.36) }]}>{label}</Text>
      ) : (
        <Ionicons name="person" size={Math.max(18, size * 0.5)} color={COLORS.primary} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  image: { backgroundColor: '#E8ECE8' },
  fallback: {
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { fontWeight: '800', color: COLORS.text },
});

export default UserAvatar;
