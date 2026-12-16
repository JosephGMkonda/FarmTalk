import PostService from '../services/post.service';
import type { CreatePostPayload, UpdatePostPayload } from '../services/post.service';

export class PostRepository {
  private readonly postService: PostService;

  constructor(postService: PostService = new PostService()) {
    this.postService = postService;
  }

  createPost(payload: CreatePostPayload) {
    return this.postService.createPost(payload);
  }

  listPosts() {
    return this.postService.listPosts();
  }

  updatePost(postId: string | number, payload: UpdatePostPayload) {
    return this.postService.updatePost(postId, payload);
  }

  deletePost(postId: string | number) {
    return this.postService.deletePost(postId);
  }

  toggleLike(postId: string | number) {
    return this.postService.toggleLike(postId);
  }

  listComments(postId: string | number) {
    return this.postService.listComments(postId);
  }

  createComment(payload: { post: number; content: string; parent?: number | null }) {
    return this.postService.createComment(payload);
  }

  getPost(postId: string | number) {
    return this.postService.getPost(postId);
  }
}

export default PostRepository;
