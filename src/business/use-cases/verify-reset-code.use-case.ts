import { AuthService } from '../../data/services/auth.service';
export class VerifyResetCodeUseCase {
  private readonly service: AuthService;
  constructor(service: AuthService = new AuthService()) { this.service = service; }
  execute(email: string, token: string) { return this.service.verifyPasswordResetCode(email, token); }
}
export default VerifyResetCodeUseCase;
