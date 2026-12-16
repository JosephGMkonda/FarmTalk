import { PostRepository } from '../../data/repositories/post.repository';

export class GetPostUseCase {
  private readonly postRepository: PostRepository;

  constructor(postRepository: PostRepository = new PostRepository()) {
    this.postRepository = postRepository;
  }

  execute(postId: string | number) {
    return this.postRepository.getPost(postId);
  }
}

export default GetPostUseCase;
