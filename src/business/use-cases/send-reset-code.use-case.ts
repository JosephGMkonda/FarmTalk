import { AuthService } from '../../data/services/auth.service';
export class SendResetCodeUseCase {
  private readonly service: AuthService;
  constructor(service: AuthService = new AuthService()) { this.service = service; }
  execute(email: string) { return this.service.sendPasswordResetCode(email); }
}
export default SendResetCodeUseCase;
