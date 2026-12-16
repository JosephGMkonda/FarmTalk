import { FollowRepository } from '../../data/repositories/follow.repository';
export class GetSuggestedUsersUseCase {
  private readonly repo: FollowRepository;
  constructor(repo: FollowRepository = new FollowRepository()) { this.repo = repo; }
  execute() { return this.repo.getSuggestedUsers(); }
}
export default GetSuggestedUsersUseCase;
