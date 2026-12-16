import { ChatRepository } from '../../data/repositories/chat.repository';
export class GetChatUserContactsUseCase {
  private readonly repo: ChatRepository;
  constructor(repo: ChatRepository = new ChatRepository()) { this.repo = repo; }
  execute() { return this.repo.getContacts(); }
}
export default GetChatUserContactsUseCase;
