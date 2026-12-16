import { AuthService } from '../../data/services/auth.service';
export class UpdatePasswordUseCase {
  private readonly service: AuthService;
  constructor(service: AuthService = new AuthService()) { this.service = service; }
  execute(newPassword: string) { return this.service.updatePassword(newPassword); }
}
export default UpdatePasswordUseCase;
