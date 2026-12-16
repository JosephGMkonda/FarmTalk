import { useCallback, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { SignInUseCase } from '../use-cases/sign-in.use-case';
import { SignUpUseCase } from '../use-cases/sign-up.use-case';
import { GetSessionUseCase } from '../use-cases/get-session.use-case';
import { SignOutUseCase } from '../use-cases/sign-out.use-case';
import { ResetPasswordUseCase } from '../use-cases/reset-password.use-case';
import { SocialSignInUseCase } from '../use-cases/social-sign-in.use-case';
import { SendResetCodeUseCase } from '../use-cases/send-reset-code.use-case';
import { VerifyResetCodeUseCase } from '../use-cases/verify-reset-code.use-case';
import { UpdatePasswordUseCase } from '../use-cases/update-password.use-case';

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const getSession = useCallback(async () => {
    setLoading(true);
    try {
      const session = await new GetSessionUseCase().execute();
      setSession(session);
      setUser(session?.user ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load session');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void getSession();
  }, [getSession]);

  const signIn = useCallback(async ({
    email,
    password,
  }: {
    email: string;
    password: string;
  }) => {
    setLoading(true);
    setError('');
    try {
      const { session, user } = await new SignInUseCase().execute({
        email,
        password,
      });
      setSession(session);
      setUser(user);
      return null;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to sign in';
      setError(message);
      return message;
    } finally {
      setLoading(false);
    }
  }, []);

  const signUp = useCallback(async ({
    email,
    password,
    username,
  }: {
    email: string;
    password: string;
    username?: string;
  }) => {
    setLoading(true);
    setError('');
    try {
      await new SignUpUseCase().execute({ email, password, username });
      return null;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to sign up';
      setError(message);
      return message;
    } finally {
      setLoading(false);
    }
  }, []);

  const signInWithProvider = useCallback(async (provider: 'google' | 'facebook') => {
    setLoading(true);
    setError('');
    try {
      const { session, user } = await new SocialSignInUseCase().execute(provider);
      setSession(session);
      setUser(user);
      return null;
    } catch (err) {
      const message = err instanceof Error ? err.message : `Unable to sign in with ${provider}`;
      setError(message);
      return message;
    } finally {
      setLoading(false);
    }
  }, []);

  const sendResetCode = useCallback(async (email: string) => {
    setError('');
    try {
      await new SendResetCodeUseCase().execute(email);
      return null;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to send reset code';
      setError(message);
      return message;
    }
  }, []);

  const verifyResetCode = useCallback(async (email: string, token: string) => {
    setError('');
    try {
      const result = await new VerifyResetCodeUseCase().execute(email, token);
      setSession(result.session);
      setUser(result.user);
      return null;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Invalid or expired code';
      setError(message);
      return message;
    }
  }, []);

  const setNewPassword = useCallback(async (newPassword: string) => {
    setError('');
    try {
      await new UpdatePasswordUseCase().execute(newPassword);
      return null;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to update password';
      setError(message);
      return message;
    }
  }, []);

  const signOut = useCallback(async () => {
    setLoading(true);
    try {
      await new SignOutUseCase().execute();
      setSession(null);
      setUser(null);
      return null;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to sign out';
      setError(message);
      return message;
    } finally {
      setLoading(false);
    }
  }, []);

  const resetPassword = useCallback(async ({ email }: { email: string }) => {
    setLoading(true);
    setError('');
    try {
      await new ResetPasswordUseCase().execute({ email });
      return null;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to send reset email';
      setError(message);
      return message;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    session,
    user,
    loading,
    error,
    signIn,
    signUp,
    signInWithProvider,
    signOut,
    resetPassword,
    sendResetCode,
    verifyResetCode,
    setNewPassword,
    getSession,
  };
}

export default useAuth;
