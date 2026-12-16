import { FollowRepository } from '../../data/repositories/follow.repository';

export class GetAppUsersUseCase {
  private readonly repo: FollowRepository;
  constructor(repo: FollowRepository = new FollowRepository()) { this.repo = repo; }

  execute(options?: { followingOnly?: boolean; search?: string }) {
    return this.repo.listAllUsers(options);
  }
}

export default GetAppUsersUseCase;
