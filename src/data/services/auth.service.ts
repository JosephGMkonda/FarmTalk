import { supabase } from '../../lib/supabase';
import type { Session } from '@supabase/supabase-js';
import Constants from 'expo-constants';
import * as WebBrowser from 'expo-web-browser';

function getRedirectUri() {
  // Expo Go needs the exp:// redirect with the LAN host; standalone builds
  // use the custom farmtalk:// scheme.
  const hostUri = (Constants.expoConfig as any)?.hostUri as string | undefined;
  if (hostUri) return `exp://${hostUri}/--/auth/callback`;
  return 'farmtalk://auth/callback';
}

export class AuthService {
  async signIn({ email, password }: { email: string; password: string }) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw new Error(error.message);
    }

    return {
      session: data.session,
      user: data.session?.user ?? null,
    };
  }

  async signUp({
    email,
    password,
    username,
  }: {
    email: string;
    password: string;
    username?: string;
  }) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
        },
      },
    });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  /**
   * Google / Facebook login via Supabase OAuth.
   * The backend accepts the resulting Supabase JWT without any changes
   * (it identifies the user from the email claim in the token).
   */
  async signInWithProvider(provider: 'google' | 'facebook') {
    const redirectTo = getRedirectUri();

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo, skipBrowserRedirect: true },
    } as any);

    if (error) throw new Error(error.message);
    if (!data?.url) throw new Error(`Unable to start ${provider} sign-in`);

    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    if (result.type === 'cancel') throw new Error('Sign-in was cancelled');
    if (result.type !== 'success' || !result.url) {
      throw new Error(`${provider} sign-in failed. Please try again.`);
    }

    // Supabase implicit flow returns tokens in the URL fragment;
    // PKCE flow returns a code in the query string.
    const fragment = result.url.includes('#') ? result.url.split('#')[1] : '';
    const params = new URLSearchParams(fragment || result.url.split('?')[1] || '');
    const accessToken = params.get('access_token');
    const refreshToken = params.get('refresh_token');
    const code = params.get('code');

    let sessionData: { session: Session | null };
    let sessionError: { message: string } | null;

    if (accessToken && refreshToken) {
      const res = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
      sessionData = { session: res.data.session };
      sessionError = res.error;
    } else if (code) {
      const res = await supabase.auth.exchangeCodeForSession(code);
      sessionData = { session: res.data.session };
      sessionError = res.error;
    } else {
      throw new Error('Sign-in response was invalid. Please try again.');
    }

    if (sessionError) throw new Error(sessionError.message);
    return {
      session: sessionData.session,
      user: sessionData.session?.user ?? null,
    };
  }

  async getSession(): Promise<Session | null> {
    const { data } = await supabase.auth.getSession();
    return data.session ?? null;
  }

  async signOut(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw new Error(error.message);
    }
  }

  async resetPassword({ email }: { email: string }): Promise<void> {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) {
      throw new Error(error.message);
    }
  }

  /** In-app reset: email a 6-digit OTP (enable Email OTP in Supabase). */
  async sendPasswordResetCode(email: string): Promise<void> {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false, type: 'email' } as any,
    });
    if (error) throw new Error(error.message);
  }

  async verifyPasswordResetCode(email: string, token: string) {
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'email',
    });
    if (error) throw new Error(error.message);
    return {
      session: data.session ?? null,
      user: data.session?.user ?? null,
    };
  }

  async updatePassword(newPassword: string): Promise<void> {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw new Error(error.message);
  }
}

export default AuthService;
