import { AuthRepository } from '../../data/repositories/auth.repository';

export class ResetPasswordUseCase {
  private readonly authRepository: AuthRepository;

  constructor(authRepository: AuthRepository = new AuthRepository()) {
    this.authRepository = authRepository;
  }

  async execute({ email }: { email: string }): Promise<void> {
    return this.authRepository.resetPassword({ email });
  }
}

export default ResetPasswordUseCase;
