import { AuthRepository } from '../../data/repositories/auth.repository';

export class SignUpUseCase {
  private readonly authRepository: AuthRepository;

  constructor(authRepository: AuthRepository = new AuthRepository()) {
    this.authRepository = authRepository;
  }

  async execute({
    email,
    password,
    username,
  }: {
    email: string;
    password: string;
    username?: string;
  }) {
    if (!email || !password) {
      throw new Error('Please fill in all fields.');
    }

    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }

    return this.authRepository.signUp({ email, password, username });
  }
}

export default SignUpUseCase;
