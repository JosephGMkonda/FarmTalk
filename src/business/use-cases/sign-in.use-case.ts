import { AuthRepository } from '../../data/repositories/auth.repository';

export class SignInUseCase {
  private readonly authRepository: AuthRepository;

  constructor(authRepository: AuthRepository = new AuthRepository()) {
    this.authRepository = authRepository;
  }

  async execute({ email, password }: { email: string; password: string }) {
    if (!email || !password) {
      throw new Error('Please enter your email and password.');
    }

    return this.authRepository.signIn({ email, password });
  }
}

export default SignInUseCase;
