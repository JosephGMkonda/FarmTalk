import { PostRepository } from '../../data/repositories/post.repository';
import type { UpdatePostPayload } from '../../data/services/post.service';
export class UpdatePostUseCase {
  private readonly repo: PostRepository;
  constructor(repo: PostRepository = new PostRepository()) { this.repo = repo; }
  execute(postId: string | number, payload: UpdatePostPayload) {
    return this.repo.updatePost(postId, payload);
  }
}
export default UpdatePostUseCase;
