import { ChatRepository } from '../../data/repositories/chat.repository';
export class GetMessagesUseCase {
  private readonly repo: ChatRepository;
  constructor(repo: ChatRepository = new ChatRepository()) { this.repo = repo; }
  execute(conversationId: number) { return this.repo.listMessages(conversationId); }
}
export default GetMessagesUseCase;
