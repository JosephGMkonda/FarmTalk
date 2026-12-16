import { AuthRepository } from '../../data/repositories/auth.repository';

export class SignOutUseCase {
  private readonly authRepository: AuthRepository;

  constructor(authRepository: AuthRepository = new AuthRepository()) {
    this.authRepository = authRepository;
  }

  async execute(): Promise<void> {
    return this.authRepository.signOut();
  }
}

export default SignOutUseCase;
