import { AuthService } from '../../data/services/auth.service';

export class SocialSignInUseCase {
  private readonly service: AuthService;
  constructor(service: AuthService = new AuthService()) { this.service = service; }

  execute(provider: 'google' | 'facebook') {
    return this.service.signInWithProvider(provider);
  }
}

export default SocialSignInUseCase;
