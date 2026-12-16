import { PostRepository } from '../../data/repositories/post.repository';
export class DeletePostUseCase {
  private readonly repo: PostRepository;
  constructor(repo: PostRepository = new PostRepository()) { this.repo = repo; }
  execute(postId: string | number) { return this.repo.deletePost(postId); }
}
export default DeletePostUseCase;
