import { ProfileRepository } from '../../data/repositories/profile.repository';
export class GetMyProfileUseCase {
  private readonly repo: ProfileRepository;
  constructor(repo: ProfileRepository = new ProfileRepository()) { this.repo = repo; }
  execute() { return this.repo.getMyProfile(); }
}
export default GetMyProfileUseCase;
