import { ChatRepository } from '../../data/repositories/chat.repository';
export class GetChatContactsUseCase {
  private readonly repo: ChatRepository;
  constructor(repo: ChatRepository = new ChatRepository()) { this.repo = repo; }
  execute() { return this.repo.getEligibleUserIds(); }
}
export default GetChatContactsUseCase;
