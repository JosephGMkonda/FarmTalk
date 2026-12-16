import { NotificationRepository } from '../../data/repositories/notification.repository';
export class GetNotificationsUseCase {
  private readonly repo: NotificationRepository;
  constructor(repo: NotificationRepository = new NotificationRepository()) { this.repo = repo; }
  execute() { return this.repo.list(); }
}
export default GetNotificationsUseCase;
