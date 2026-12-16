import ProfileService, { UpdateProfilePayload } from '../services/profile.service';

export class ProfileRepository {
  private readonly service: ProfileService;
  constructor(service: ProfileService = new ProfileService()) { this.service = service; }
  getMyProfile() { return this.service.getMyProfile(); }
  updateMyProfile(payload: UpdateProfilePayload) { return this.service.updateMyProfile(payload); }
}
export default ProfileRepository;
