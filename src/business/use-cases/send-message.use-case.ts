import { ChatRepository } from '../../data/repositories/chat.repository';
export class SendMessageUseCase {
  private readonly repo: ChatRepository;
  constructor(repo: ChatRepository = new ChatRepository()) { this.repo = repo; }
  execute(conversationId: number, body: string) { return this.repo.sendMessage(conversationId, body); }
}
export default SendMessageUseCase;
