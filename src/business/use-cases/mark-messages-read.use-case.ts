import { ChatRepository } from '../../data/repositories/chat.repository';
export class MarkMessagesReadUseCase {
  private readonly repo: ChatRepository;
  constructor(repo: ChatRepository = new ChatRepository()) { this.repo = repo; }
  execute(conversationId: number) { return this.repo.markRead(conversationId); }
}
export default MarkMessagesReadUseCase;
