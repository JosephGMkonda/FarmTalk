import { AuthRepository } from '../../data/repositories/auth.repository';
import type { Session } from '@supabase/supabase-js';

export class GetSessionUseCase {
  private readonly authRepository: AuthRepository;

  constructor(authRepository: AuthRepository = new AuthRepository()) {
    this.authRepository = authRepository;
  }

  async execute(): Promise<Session | null> {
    return this.authRepository.getSession();
  }
}

export default GetSessionUseCase;
