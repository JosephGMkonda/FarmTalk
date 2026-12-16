import { PostRepository } from '../../data/repositories/post.repository';
import type { CreatePostPayload } from '../../data/services/post.service';

export class CreatePostUseCase {
  private readonly postRepository: PostRepository;

  constructor(postRepository: PostRepository = new PostRepository()) {
    this.postRepository = postRepository;
  }

  async execute(payload: CreatePostPayload) {
    return this.postRepository.createPost(payload);
  }
}

export default CreatePostUseCase;
