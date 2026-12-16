import { ChatRepository } from '../../data/repositories/chat.repository';
export class GetConversationsUseCase {
  private readonly repo: ChatRepository;
  constructor(repo: ChatRepository = new ChatRepository()) { this.repo = repo; }
  execute() { return this.repo.listConversations(); }
}
export default GetConversationsUseCase;
