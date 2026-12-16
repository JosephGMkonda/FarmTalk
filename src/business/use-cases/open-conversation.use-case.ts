import { ChatRepository } from '../../data/repositories/chat.repository';
export class OpenConversationUseCase {
  private readonly repo: ChatRepository;
  constructor(repo: ChatRepository = new ChatRepository()) { this.repo = repo; }
  execute(otherUserId: number) { return this.repo.openConversation(otherUserId); }
}
export default OpenConversationUseCase;
