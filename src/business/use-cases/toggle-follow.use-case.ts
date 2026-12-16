import { FollowRepository } from '../../data/repositories/follow.repository';

export class ToggleFollowUseCase {
  private readonly repo: FollowRepository;
  constructor(repo: FollowRepository = new FollowRepository()) { this.repo = repo; }

  async follow(userId: number) {
    return this.repo.followUser(userId);
  }

  async unfollow(followId: number) {
    return this.repo.unfollow(followId);
  }
}
export default ToggleFollowUseCase;
