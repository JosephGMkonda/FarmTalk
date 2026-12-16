import FollowService from '../services/follow.service';

export class FollowRepository {
  private readonly service: FollowService;
  constructor(service: FollowService = new FollowService()) { this.service = service; }
  getSuggestedUsers() { return this.service.getSuggestedUsers(); }
  getMyFollowing() { return this.service.getMyFollowing(); }
  listAllUsers(options?: { followingOnly?: boolean; search?: string }) { return this.service.listAllUsers(options); }
  followUser(userId: number) { return this.service.followUser(userId); }
  unfollow(followId: number) { return this.service.unfollow(followId); }
}

export default FollowRepository;
