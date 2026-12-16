import { FollowRepository } from '../../data/repositories/follow.repository';
export class GetFollowingUseCase {
  private readonly repo: FollowRepository;
  constructor(repo: FollowRepository = new FollowRepository()) { this.repo = repo; }
  execute() { return this.repo.getMyFollowing(); }
}
export default GetFollowingUseCase;
