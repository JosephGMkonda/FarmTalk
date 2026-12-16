import { PostRepository } from '../../data/repositories/post.repository';

export class ListPostsUseCase {
  private readonly postRepository: PostRepository;

  constructor(postRepository: PostRepository = new PostRepository()) {
    this.postRepository = postRepository;
  }

  execute() {
    return this.postRepository.listPosts();
  }
}
