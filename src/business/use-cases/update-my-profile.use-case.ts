import { ProfileRepository } from '../../data/repositories/profile.repository';
import type { UpdateProfilePayload } from '../../data/services/profile.service';
export class UpdateMyProfileUseCase {
  private readonly repo: ProfileRepository;
  constructor(repo: ProfileRepository = new ProfileRepository()) { this.repo = repo; }
  execute(payload: UpdateProfilePayload) { return this.repo.updateMyProfile(payload); }
}
export default UpdateMyProfileUseCase;
