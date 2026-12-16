import AuthService from '../services/auth.service';

export class AuthRepository {
  private readonly authService: AuthService;

  constructor(authService: AuthService = new AuthService()) {
    this.authService = authService;
  }

  signIn({ email, password }: { email: string; password: string }) {
    return this.authService.signIn({ email, password });
  }

  signUp({
    email,
    password,
    username,
  }: {
    email: string;
    password: string;
    username?: string;
  }) {
    return this.authService.signUp({ email, password, username });
  }

  getSession() {
    return this.authService.getSession();
  }

  signOut() {
    return this.authService.signOut();
  }

  resetPassword({ email }: { email: string }) {
    return this.authService.resetPassword({ email });
  }
}

export default AuthRepository;
