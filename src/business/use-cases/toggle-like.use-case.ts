import { PostRepository } from '../../data/repositories/post.repository';

export class ToggleLikeUseCase {
  private readonly postRepository: PostRepository;

  constructor(postRepository: PostRepository = new PostRepository()) {
    this.postRepository = postRepository;
  }

  execute(postId: string | number) {
    return this.postRepository.toggleLike(postId);
  }
}

export default ToggleLikeUseCase;
