import { PostRepository } from '../../data/repositories/post.repository';

export class CreateCommentUseCase {
  private readonly postRepository: PostRepository;

  constructor(postRepository: PostRepository = new PostRepository()) {
    this.postRepository = postRepository;
  }

  execute(payload: { post: number; content: string; parent?: number | null }) {
    return this.postRepository.createComment(payload);
  }
}

export default CreateCommentUseCase;
