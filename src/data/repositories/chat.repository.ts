import ChatService from '../services/chat.service';

export class ChatRepository {
  private readonly service: ChatService;
  constructor(service: ChatService = new ChatService()) { this.service = service; }

  getEligibleUserIds() { return this.service.getEligibleUserIds(); }
  getContacts() { return this.service.getContacts(); }
  // aliases kept for the pre-existing chat.use-cases.ts scaffolding
  listContacts() { return this.service.getContacts(); }
  listConversations() { return this.service.listConversations(); }
  openConversation(otherUserId: number) { return this.service.openConversation(otherUserId); }
  startConversation(otherUserId: number) { return this.service.openConversation(otherUserId); }
  listMessages(conversationId: number) { return this.service.listMessages(conversationId); }
  sendMessage(conversationId: number, body: string) { return this.service.sendMessage(conversationId, body); }
  markRead(conversationId: number) { return this.service.markRead(conversationId); }
}

export default ChatRepository;
