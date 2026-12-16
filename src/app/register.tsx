
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  StatusBar,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuth } from '../business/hooks/use-auth';

const COLORS = {
  primary: '#16833B',
  darkGreen: '#105C2B',
  lightGreen: '#EAF6ED',
  background: '#F7FAF7',
  white: '#FFFFFF',
  text: '#172B1D',
  secondary: '#718078',
  border: '#E2EAE3',
  red: '#DC2626',
};

export default function Register() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [emailIssue, setEmailIssue] = useState(false);

  const { signUp } = useAuth();

  const handleRegister = async () => {
    if (
      !username.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword
    ) {
      setError('Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    setError('');
    setEmailIssue(false);

    const errorMessage = await signUp({
      email: email.trim(),
      password,
      username: username.trim(),
    });

    setLoading(false);

    if (errorMessage) {
      const isEmailIssue = /send|confirmation email|smtp|rate|email/i.test(errorMessage);
      setEmailIssue(isEmailIssue);
      setError(
        isEmailIssue
          ? "We couldn't send the confirmation email right now (email service limit or SMTP is not configured). Try again later or contact support on WhatsApp: 0888 945 765."
          : errorMessage
      );
      return;
    }
    setEmailIssue(false);

    router.replace('/login');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >

          {/* HEADER */}
          <View style={styles.header}>

            <View style={styles.logoContainer}>
              <View style={styles.logoIcon}>
                <Ionicons
                  name="leaf"
                  size={34}
                  color={COLORS.white}
                />
              </View>

              <Text style={styles.logoText}>
                Farm<Text style={styles.logoHighlight}>Talk</Text>
              </Text>
            </View>

            <Text style={styles.tagline}>
              Connecting Farmers. Sharing Knowledge.
            </Text>

            

            <View style={styles.decorativeCircleOne}>
              <Ionicons name="leaf" size={65} color="#FFFFFF18" />
            </View>

            <View style={styles.decorativeCircleTwo}>
              <Ionicons name="flower" size={45} color="#FFFFFF18" />
            </View>

          </View>

          {/* REGISTRATION CARD */}
          <View style={styles.card}>

            <Text style={styles.cardTitle}>
              Create Account
            </Text>

            <Text style={styles.cardSubtitle}>
              Become part of our growing agricultural community.
            </Text>

            {/* USERNAME */}
            <Text style={styles.label}>
              Username
            </Text>

            <View style={styles.inputContainer}>
              <Ionicons
                name="person-outline"
                size={20}
                color={COLORS.secondary}
              />

              <TextInput
                style={styles.input}
                value={username}
                onChangeText={(value) => {
                  setUsername(value);
                  setError('');
                }}
                placeholder="Enter your username"
                placeholderTextColor="#A0AAA3"
                autoCapitalize="none"
                autoCorrect={false}
                textContentType="username"
                returnKeyType="next"
              />
            </View>

            {/* EMAIL */}
            <Text style={styles.label}>
              Email Address
            </Text>

            <View style={styles.inputContainer}>
              <Ionicons
                name="mail-outline"
                size={20}
                color={COLORS.secondary}
              />

              <TextInput
                style={styles.input}
                value={email}
                onChangeText={(value) => {
                  setEmail(value);
                  setError('');
                }}
                placeholder="Enter your email"
                placeholderTextColor="#A0AAA3"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                textContentType="emailAddress"
                returnKeyType="next"
              />
            </View>

            {/* PASSWORD */}
            <Text style={styles.label}>
              Password
            </Text>

            <View style={styles.inputContainer}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color={COLORS.secondary}
              />

              <TextInput
                style={styles.input}
                value={password}
                onChangeText={(value) => {
                  setPassword(value);
                  setError('');
                }}
                placeholder="Create a password"
                placeholderTextColor="#A0AAA3"
                secureTextEntry={!showPassword}
                textContentType="newPassword"
                returnKeyType="next"
              />

              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={21}
                  color={COLORS.secondary}
                />
              </TouchableOpacity>
            </View>

            {/* CONFIRM PASSWORD */}
            <Text style={styles.label}>
              Confirm Password
            </Text>

            <View style={styles.inputContainer}>
              <Ionicons
                name="shield-checkmark-outline"
                size={20}
                color={COLORS.secondary}
              />

              <TextInput
                style={styles.input}
                value={confirmPassword}
                onChangeText={(value) => {
                  setConfirmPassword(value);
                  setError('');
                }}
                placeholder="Confirm your password"
                placeholderTextColor="#A0AAA3"
                secureTextEntry={!showConfirmPassword}
                textContentType="newPassword"
                returnKeyType="done"
                onSubmitEditing={handleRegister}
              />

              <TouchableOpacity
                onPress={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
              >
                <Ionicons
                  name={
                    showConfirmPassword
                      ? 'eye-off-outline'
                      : 'eye-outline'
                  }
                  size={21}
                  color={COLORS.secondary}
                />
              </TouchableOpacity>
            </View>

            {/* ERROR MESSAGE */}
            {error ? (
              <View style={styles.errorContainer}>
                <Ionicons
                  name="alert-circle-outline"
                  size={18}
                  color={COLORS.red}
                />

                <Text style={styles.errorText}>
                  {error}
                </Text>
              </View>
            ) : null}

            {emailIssue ? (
              <TouchableOpacity
                style={styles.supportLink}
                onPress={() => void Linking.openURL('https://wa.me/265888945765')}
              >
                <Ionicons name="logo-whatsapp" size={16} color={COLORS.primary} />
                <Text style={styles.supportLinkText}>Chat with support on WhatsApp</Text>
              </TouchableOpacity>
            ) : null}

            {/* CREATE ACCOUNT BUTTON */}
            <TouchableOpacity
              style={[
                styles.registerButton,
                loading && styles.disabledButton,
              ]}
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <>
                  <Text style={styles.registerButtonText}>
                    Create Account
                  </Text>

                  <Ionicons
                    name="arrow-forward"
                    size={20}
                    color={COLORS.white}
                  />
                </>
              )}
            </TouchableOpacity>

            {/* DIVIDER */}
            <View style={styles.dividerContainer}>
              <View style={styles.divider} />

              <Text style={styles.dividerText}>
                OR
              </Text>

              <View style={styles.divider} />
            </View>

            {/* LOGIN LINK */}
            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>
                Already have an account?
              </Text>

              <TouchableOpacity
                onPress={() => router.replace('/login')}
              >
                <Text style={styles.loginLink}>
                  Sign In
                </Text>
              </TouchableOpacity>
            </View>

          </View>

          {/* FOOTER */}
          <View style={styles.footer}>
            <Ionicons
              name="leaf-outline"
              size={16}
              color={COLORS.primary}
            />

            <Text style={styles.footerText}>
              Growing together, one farmer at a time.
            </Text>
          </View>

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

  content: {
  flexGrow: 1,
  paddingHorizontal: 0,
  paddingVertical: 0,
},

  // HEADER
header: {
  backgroundColor: COLORS.darkGreen,
  paddingTop: Platform.OS === 'android' ? 35 : 45,
  paddingBottom: 75,
  paddingHorizontal: 20,
  borderRadius: 0,
  overflow: 'hidden',
  alignItems: 'center',
  width: '100%',
},

  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  logoIcon: {
    width: 52,
    height: 52,
    backgroundColor: '#FFFFFF20',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoText: {
    fontSize: 29,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: -1,
  },

  logoHighlight: {
    color: '#9BE5A9',
  },

  tagline: {
    color: '#D1EBD6',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 9,
  },

  welcomeContainer: {
    marginTop: 35,
    alignItems: 'center',
  },

  welcomeTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.white,
  },

  welcomeSubtitle: {
    color: '#D1EBD6',
    fontSize: 13,
    marginTop: 8,
    textAlign: 'center',
  },

  decorativeCircleOne: {
    position: 'absolute',
    right: -5,
    top: 25,
  },

  decorativeCircleTwo: {
    position: 'absolute',
    left: 5,
    bottom: 10,
  },

  // CARD
  card: {
    backgroundColor: COLORS.white,
    marginTop: -45,
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderRadius: 22,
    width: '100%',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 15,
  },

  cardTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
  },

  cardSubtitle: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 5,
    marginBottom: 12,
  },

  // INPUTS
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
    marginTop: 12,
  },

  inputContainer: {
    height: 47,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#FAFCFA',
    borderRadius: 11,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  input: {
    flex: 1,
    height: '100%',
    fontSize: 14,
    color: COLORS.text,
    paddingVertical: 0,
  },

  // ERROR
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    padding: 12,
    borderRadius: 10,
    marginTop: 15,
    gap: 8,
  },

  errorText: {
    color: COLORS.red,
    fontSize: 12,
    flex: 1,
  },

  supportLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 10,
    paddingVertical: 8,
  },

  supportLinkText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },

  // BUTTON
  registerButton: {
    backgroundColor: COLORS.primary,
    height: 49,
    borderRadius: 12,
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    elevation: 3,
  },

  disabledButton: {
    opacity: 0.65,
  },

  registerButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },

  // DIVIDER
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
    gap: 15,
  },

  divider: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },

  dividerText: {
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: '600',
  },

  // LOGIN
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
  },

  loginText: {
    fontSize: 13,
    color: COLORS.secondary,
  },

  loginLink: {
    color: COLORS.primary,
    fontWeight: '800',
    fontSize: 13,
  },

  // FOOTER
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 20,
  },

  footerText: {
    color: COLORS.secondary,
    fontSize: 12,
  },

});
