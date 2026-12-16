import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Alert, Linking, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import { useAuth } from '../business/hooks/use-auth';
import { useProfile } from '../business/hooks/use-profile';
import { UserAvatar } from '../components/user-avatar';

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

const WHATSAPP = '265888945765';

export default function SettingsScreen() {
  const { session, signOut, resetPassword } = useAuth();
  const { profile } = useProfile();
  const [busy, setBusy] = useState(false);
  const email = profile?.email || session?.user?.email || '';
  const name = profile?.username || email.split('@')[0] || 'Farmer';
  const version = (Constants.expoConfig as any)?.version || '1.0.0';

  const handlePasswordReset = async () => {
    if (!email) {
      Alert.alert('Change Password', 'No email is linked to this account.');
      return;
    }
    setBusy(true);
    const message = await resetPassword({ email });
    setBusy(false);
    Alert.alert(
      message ? 'Error' : 'Check Your Email',
      message || 'We sent a password reset link to your email address.'
    );
  };

  const handleSupport = async () => {
    const deepLink = `whatsapp://send?phone=${WHATSAPP}`;
    try {
      const supported = await Linking.canOpenURL(deepLink);
      await Linking.openURL(supported ? deepLink : `https://wa.me/${WHATSAPP}`);
    } catch {
      Alert.alert('Help & Support', 'Chat with us on WhatsApp: 0888 945 765');
    }
  };

  const handleLogout = async () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          const message = await signOut();
          if (!message) router.replace('/login');
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.accountCard}>
        <UserAvatar uri={profile?.avatar_url} name={name} size={56} radius={18} />
        <View style={{ flex: 1 }}>
          <Text style={styles.accountName}>{name}</Text>
          <Text style={styles.accountEmail} numberOfLines={1}>{email || 'No email'}</Text>
        </View>
        <TouchableOpacity onPress={() => router.push('/profile/edit' as any)}>
          <Ionicons name="create-outline" size={19} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <Text style={styles.heading}>ACCOUNT</Text>
      <View style={styles.group}>
        <Row
          icon="person-outline"
          label="Edit Profile"
          sub="Name, bio, location and photo"
          onPress={() => router.push('/profile/edit' as any)}
        />
        <Row
          icon="key-outline"
          label="Change Password"
          sub="We'll email you a reset link"
          onPress={() => void handlePasswordReset()}
          right={busy ? <ActivityIndicator size="small" color={COLORS.primary} /> : undefined}
        />
      </View>

      <Text style={styles.heading}>ACTIVITY</Text>
      <View style={styles.group}>
        <Row
          icon="notifications-outline"
          label="Notifications"
          sub="Likes, comments and follows"
          onPress={() => router.push('/notifications' as any)}
        />
        <Row
          icon="chatbubble-ellipses-outline"
          label="Messages"
          sub="Chats with farmers you follow"
          onPress={() => router.push('/messages' as any)}
        />
      </View>

      <Text style={styles.heading}>PRIVACY</Text>
      <View style={styles.group}>
        <View style={styles.infoRow}>
          <View style={styles.iconBox}>
            <Ionicons name="shield-checkmark-outline" size={19} color={COLORS.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Who can message you</Text>
            <Text style={styles.sub}>Only accounts you follow each other</Text>
          </View>
        </View>
      </View>

      <Text style={styles.heading}>SUPPORT</Text>
      <View style={styles.group}>
        <Row
          icon="logo-whatsapp"
          label="Help & Support"
          sub="Chat with us on WhatsApp · 0888 945 765"
          onPress={() => void handleSupport()}
        />
        <View style={styles.infoRow}>
          <View style={styles.iconBox}>
            <Ionicons name="information-circle-outline" size={19} color={COLORS.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>About FarmTalk</Text>
            <Text style={styles.sub}>Version {version}</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={19} color="#DC4444" />
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>Growing together, one farmer at a time.</Text>
    </ScrollView>
  );
}

function Row({
  icon,
  label,
  sub,
  onPress,
  right,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  sub?: string;
  onPress?: () => void;
  right?: React.ReactNode;
}) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} disabled={!onPress} activeOpacity={0.7}>
      <View style={styles.iconBox}>
        <Ionicons name={icon} size={19} color={COLORS.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.label}>{label}</Text>
        {sub ? <Text style={styles.sub}>{sub}</Text> : null}
      </View>
      {right ?? <Ionicons name="chevron-forward" size={18} color={COLORS.secondary} />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16, paddingBottom: 30 },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 20,
  },
  accountName: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  accountEmail: { marginTop: 3, fontSize: 12, color: COLORS.secondary },
  heading: { fontSize: 11, fontWeight: '800', color: COLORS.secondary, marginBottom: 8, marginTop: 8, letterSpacing: 0.6 },
  group: { backgroundColor: COLORS.white, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden', marginBottom: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 13 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 13 },
  iconBox: { width: 36, height: 36, borderRadius: 12, backgroundColor: COLORS.lightGreen, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  sub: { marginTop: 3, fontSize: 11, color: COLORS.secondary },
  logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 50, borderRadius: 14, backgroundColor: '#FCEAEA', marginTop: 10 },
  logoutText: { fontSize: 13, fontWeight: '800', color: '#DC4444' },
  footer: { marginTop: 22, textAlign: 'center', fontSize: 11, color: COLORS.secondary },
});
