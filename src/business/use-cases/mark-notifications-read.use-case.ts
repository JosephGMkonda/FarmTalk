import { NotificationRepository } from '../../data/repositories/notification.repository';
export class MarkNotificationsReadUseCase {
  private readonly repo: NotificationRepository;
  constructor(repo: NotificationRepository = new NotificationRepository()) { this.repo = repo; }
  markAll() { return this.repo.markAllRead(); }
  markOne(id: number) { return this.repo.markRead(id); }
  unreadCount() { return this.repo.unreadCount(); }
}
export default MarkNotificationsReadUseCase;
