import { PostRepository } from '../../data/repositories/post.repository';

export class ListCommentsUseCase {
  private readonly postRepository: PostRepository;

  constructor(postRepository: PostRepository = new PostRepository()) {
    this.postRepository = postRepository;
  }

  execute(postId: string | number) {
    return this.postRepository.listComments(postId);
  }
}

export default ListCommentsUseCase;
