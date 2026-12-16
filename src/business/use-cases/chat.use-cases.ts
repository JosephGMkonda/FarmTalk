import { ChatRepository } from '../../data/repositories/chat.repository';

export class ListConversationsUseCase {
  private readonly repo: ChatRepository;
  constructor(repo: ChatRepository = new ChatRepository()) { this.repo = repo; }
  execute() { return this.repo.listConversations(); }
}

export class ListChatContactsUseCase {
  private readonly repo: ChatRepository;
  constructor(repo: ChatRepository = new ChatRepository()) { this.repo = repo; }
  execute() { return this.repo.listContacts(); }
}

export class StartConversationUseCase {
  private readonly repo: ChatRepository;
  constructor(repo: ChatRepository = new ChatRepository()) { this.repo = repo; }
  execute(userId: number) { return this.repo.startConversation(userId); }
}

export class ListMessagesUseCase {
  private readonly repo: ChatRepository;
  constructor(repo: ChatRepository = new ChatRepository()) { this.repo = repo; }
  execute(conversationId: number) { return this.repo.listMessages(conversationId); }
}

export class SendMessageUseCase {
  private readonly repo: ChatRepository;
  constructor(repo: ChatRepository = new ChatRepository()) { this.repo = repo; }
  execute(conversationId: number, text: string) { return this.repo.sendMessage(conversationId, text); }
}
