
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  StatusBar,
  Modal,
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

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Social login temporarily disabled — Google/Facebook buttons are commented
  // out below. The Supabase OAuth code remains in AuthService/useAuth for later.
  const { signIn, sendResetCode, verifyResetCode, setNewPassword } = useAuth();

  const [resetStep, setResetStep] = useState<'email' | 'code' | 'password' | null>(null);
  const [resetEmail, setResetEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPasswordText] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // const handleSocialSignIn = async (provider: 'google' | 'facebook') => {
  //   setLoading(true);
  //   setError('');
  //   const errorMessage = await signInWithProvider(provider);
  //   setLoading(false);
  //   if (errorMessage) {
  //     setError(errorMessage);
  //     return;
  //   }
  //   router.replace('/(tabs)/home');
  // };

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setLoading(true);
    setError('');

    const errorMessage = await signIn({ email: email.trim(), password });

    setLoading(false);

    if (errorMessage) {
      setError(errorMessage);
      return;
    }

    router.replace('/(tabs)/home');
  };

  const openReset = () => {
    setResetEmail(email.trim());
    setResetCode('');
    setNewPasswordText('');
    setConfirmPassword('');
    setError('');
    setResetStep('email');
  };

  const closeReset = () => {
    setResetStep(null);
    setError('');
  };

  const handleSendResetCode = async () => {
    if (!resetEmail.trim()) {
      setError('Please enter your email address.');
      return;
    }
    setLoading(true);
    const message = await sendResetCode(resetEmail.trim());
    setLoading(false);
    if (message) {
      setError(
        /rate|smtp|email|magic link|otp/i.test(message)
          ? 'We could not send the code right now (email service limit or Email OTP is disabled). Try again later or contact support on WhatsApp.'
          : message
      );
      return;
    }
    setResetStep('code');
  };

  const handleVerifyResetCode = async () => {
    if (resetCode.trim().length < 6) {
      setError('Enter the 6-digit code sent to your email.');
      return;
    }
    setLoading(true);
    const message = await verifyResetCode(resetEmail.trim(), resetCode.trim());
    setLoading(false);
    if (message) {
      setError(message);
      return;
    }
    setResetStep('password');
  };

  const handleSetNewPassword = async () => {
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    const message = await setNewPassword(newPassword);
    setLoading(false);
    if (message) {
      setError(message);
      return;
    }
    setResetStep(null);
    router.replace('/(tabs)/home');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* HEADER */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <View style={styles.logoIcon}>
                <Ionicons
                  name="leaf"
                  size={36}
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

           

            {/* DECORATIVE AGRICULTURAL ICONS */}
            <View style={styles.decorativeCircleOne}>
              <Ionicons name="leaf" size={65} color="#FFFFFF18" />
            </View>

            <View style={styles.decorativeCircleTwo}>
              <Ionicons name="flower" size={45} color="#FFFFFF18" />
            </View>
          </View>

          {/* LOGIN CARD */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Sign In</Text>

            <Text style={styles.cardSubtitle}>
              Continue growing with FarmTalk.
            </Text>

            {/* EMAIL */}
            <Text style={styles.label}>Email Address</Text>

            <View style={styles.inputContainer}>
              <Ionicons
                name="mail-outline"
                size={21}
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
            <Text style={styles.label}>Password</Text>

            <View style={styles.inputContainer}>
              <Ionicons
                name="lock-closed-outline"
                size={21}
                color={COLORS.secondary}
              />

              <TextInput
                style={styles.input}
                value={password}
                onChangeText={(value) => {
                  setPassword(value);
                  setError('');
                }}
                placeholder="Enter your password"
                placeholderTextColor="#A0AAA3"
                secureTextEntry={!showPassword}
                textContentType="password"
                returnKeyType="done"
                onSubmitEditing={handleLogin}
              />

              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={22}
                  color={COLORS.secondary}
                />
              </TouchableOpacity>
            </View>

            {/* FORGOT PASSWORD */}
            <TouchableOpacity
              style={styles.forgotContainer}
              onPress={openReset}
            >
              <Text style={styles.forgotText}>
                Forgot Password?
              </Text>
            </TouchableOpacity>

            {/* ERROR */}
            {error ? (
              <View style={styles.errorContainer}>
                <Ionicons
                  name="alert-circle-outline"
                  size={18}
                  color={COLORS.red}
                />

                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {/* SIGN IN BUTTON */}
            <TouchableOpacity
              style={[
                styles.loginButton,
                loading && styles.disabledButton,
              ]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <>
                  <Text style={styles.loginButtonText}>
                    Sign In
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
              <Text style={styles.dividerText}>OR</Text>
              <View style={styles.divider} />
            </View>

            {/* SOCIAL LOGIN — temporarily disabled
            <View style={styles.socialContainer}>
              <TouchableOpacity
                style={[styles.socialButton, loading && styles.disabledButton]}
                onPress={() => void handleSocialSignIn('google')}
                disabled={loading}
                activeOpacity={0.85}
              >
                <Ionicons name="logo-google" size={20} color="#DB4437" />
                <Text style={styles.socialButtonText}>Continue with Google</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.socialButton, loading && styles.disabledButton]}
                onPress={() => void handleSocialSignIn('facebook')}
                disabled={loading}
                activeOpacity={0.85}
              >
                <Ionicons name="logo-facebook" size={20} color="#1877F2" />
                <Text style={styles.socialButtonText}>Continue with Facebook</Text>
              </TouchableOpacity>
            </View>
            */}

            {/* REGISTER */}
            <View style={styles.registerContainer}>
              <Text style={styles.registerText}>
                New to FarmTalk?
              </Text>

              <TouchableOpacity
                onPress={() => router.push('/register')}
              >
                <Text style={styles.registerLink}>
                  Create Account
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

      {/* In-app password reset — stays on this screen */}
      <Modal
        visible={resetStep !== null}
        transparent
        animationType="fade"
        onRequestClose={closeReset}
      >
        <View style={styles.resetBackdrop}>
          <View style={styles.resetCard}>
            <View style={styles.resetHeader}>
              <View style={[styles.logoIcon, { width: 42, height: 42, borderRadius: 12 }]}>
                <Ionicons name="lock-closed" size={22} color={COLORS.white} />
              </View>
              <TouchableOpacity onPress={closeReset} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Ionicons name="close" size={22} color={COLORS.secondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.resetTitle}>Reset Password</Text>
            <Text style={styles.resetSubtitle}>
              {resetStep === 'email'
                ? 'Enter your email and we will send you a 6-digit code.'
                : resetStep === 'code'
                  ? `Enter the 6-digit code sent to ${resetEmail}.`
                  : 'Choose a new password for your account.'}
            </Text>

            {error ? (
              <View style={styles.resetError}>
                <Ionicons name="alert-circle-outline" size={16} color={COLORS.red} />
                <Text style={styles.resetErrorText}>{error}</Text>
              </View>
            ) : null}

            {resetStep === 'email' && (
              <>
                <Text style={styles.label}>Email Address</Text>
                <View style={styles.inputContainer}>
                  <Ionicons name="mail-outline" size={20} color={COLORS.secondary} />
                  <TextInput
                    style={styles.input}
                    value={resetEmail}
                    onChangeText={(v) => { setResetEmail(v); setError(''); }}
                    placeholder="Enter your email"
                    placeholderTextColor="#A0AAA3"
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                </View>
                <TouchableOpacity style={styles.resetButton} onPress={() => void handleSendResetCode()} disabled={loading}>
                  {loading ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.resetButtonText}>Send Code</Text>}
                </TouchableOpacity>
              </>
            )}

            {resetStep === 'code' && (
              <>
                <Text style={styles.label}>Verification Code</Text>
                <View style={styles.inputContainer}>
                  <Ionicons name="keypad-outline" size={20} color={COLORS.secondary} />
                  <TextInput
                    style={styles.input}
                    value={resetCode}
                    onChangeText={(v) => { setResetCode(v.replace(/\D/g, '').slice(0, 6)); setError(''); }}
                    placeholder="6-digit code"
                    placeholderTextColor="#A0AAA3"
                    keyboardType="number-pad"
                    maxLength={6}
                  />
                </View>
                <TouchableOpacity style={styles.resetButton} onPress={() => void handleVerifyResetCode()} disabled={loading}>
                  {loading ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.resetButtonText}>Verify Code</Text>}
                </TouchableOpacity>
                <TouchableOpacity style={styles.resetLink} onPress={() => setResetStep('email')}>
                  <Text style={styles.resetLinkText}>Use a different email</Text>
                </TouchableOpacity>
              </>
            )}

            {resetStep === 'password' && (
              <>
                <Text style={styles.label}>New Password</Text>
                <View style={styles.inputContainer}>
                  <Ionicons name="lock-closed-outline" size={20} color={COLORS.secondary} />
                  <TextInput
                    style={styles.input}
                    value={newPassword}
                    onChangeText={(v) => { setNewPasswordText(v); setError(''); }}
                    placeholder="At least 6 characters"
                    placeholderTextColor="#A0AAA3"
                    secureTextEntry
                  />
                </View>
                <Text style={[styles.label, { marginTop: 12 }]}>Confirm Password</Text>
                <View style={styles.inputContainer}>
                  <Ionicons name="lock-closed-outline" size={20} color={COLORS.secondary} />
                  <TextInput
                    style={styles.input}
                    value={confirmPassword}
                    onChangeText={(v) => { setConfirmPassword(v); setError(''); }}
                    placeholder="Repeat new password"
                    placeholderTextColor="#A0AAA3"
                    secureTextEntry
                  />
                </View>
                <TouchableOpacity style={styles.resetButton} onPress={() => void handleSetNewPassword()} disabled={loading}>
                  {loading ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.resetButtonText}>Set New Password</Text>}
                </TouchableOpacity>
              </>
            )}

            <TouchableOpacity
              style={styles.resetLink}
              onPress={() => void Linking.openURL('https://wa.me/265888945765')}
            >
              <Text style={styles.resetLinkText}>Need help? Chat on WhatsApp</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.resetLink} onPress={closeReset}>
              <Text style={styles.resetLinkText}>Back to Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    flexGrow: 1,
  },

  header: {
    backgroundColor: COLORS.darkGreen,
    paddingTop: Platform.OS === 'android' ? 55 : 70,
    paddingBottom: 85,
    paddingHorizontal: 25,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    overflow: 'hidden',
  },

  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  logoIcon: {
    width: 55,
    height: 55,
    backgroundColor: '#FFFFFF20',
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  logoText: {
    fontSize: 30,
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
    marginTop: 10,
  },

  welcomeContainer: {
    marginTop: 45,
    alignItems: 'center',
  },

  welcomeTitle: {
    fontSize: 29,
    fontWeight: '800',
    color: COLORS.white,
  },

  welcomeSubtitle: {
    color: '#D1EBD6',
    fontSize: 14,
    marginTop: 9,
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
    bottom: 15,
  },

card: {
  backgroundColor: COLORS.white,
  marginHorizontal: 0,
  marginTop: -50,
  paddingHorizontal: 20,
  paddingVertical: 25,
  borderRadius: 25,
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
  fontSize: 13,
  color: COLORS.secondary,
  marginTop: 4,
  marginBottom: 16,
},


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

  forgotContainer: {
    alignItems: 'flex-end',
    marginTop: 15,
  },

  forgotText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },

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

  loginButton: {
    backgroundColor: COLORS.primary,
    height: 56,
    borderRadius: 14,
    marginTop: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    elevation: 3,
  },

  disabledButton: {
    opacity: 0.65,
  },

  loginButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '800',
  },

  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 25,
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

  socialContainer: {
    gap: 10,
    marginBottom: 18,
  },

  socialButton: {
    minHeight: 48,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  socialButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },

  registerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
  },

  registerText: {
    fontSize: 13,
    color: COLORS.secondary,
  },

  registerLink: {
    color: COLORS.primary,
    fontWeight: '800',
    fontSize: 13,
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 25,
  },

  footerText: {
    color: COLORS.secondary,
    fontSize: 12,
  },

  resetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },

  resetCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 20,
  },

  resetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },

  resetTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.text,
  },

  resetSubtitle: {
    marginTop: 6,
    marginBottom: 18,
    fontSize: 12,
    color: COLORS.secondary,
    lineHeight: 18,
  },

  resetError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#FDECEC',
    borderRadius: 10,
    padding: 10,
    marginBottom: 14,
  },

  resetErrorText: {
    flex: 1,
    fontSize: 11,
    color: COLORS.red,
  },

  resetButton: {
    minHeight: 48,
    borderRadius: 13,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },

  resetButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '800',
  },

  resetLink: {
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 4,
  },

  resetLinkText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
});

