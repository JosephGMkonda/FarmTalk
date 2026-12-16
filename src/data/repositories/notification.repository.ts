import NotificationService from '../services/notification.service';

export class NotificationRepository {
  private readonly service: NotificationService;
  constructor(service: NotificationService = new NotificationService()) { this.service = service; }
  list() { return this.service.list(); }
  unreadCount() { return this.service.unreadCount(); }
  markAllRead() { return this.service.markAllRead(); }
  markRead(id: number) { return this.service.markRead(id); }
}
export default NotificationRepository;
