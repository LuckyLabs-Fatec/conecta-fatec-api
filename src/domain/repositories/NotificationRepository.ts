import { Notification, NotificationType } from "@/domain/models/Notification";
import { ListParams, Paginated } from "@/domain/repositories/Pagination";

export type CreateNotificationParams = {
  userId: string;
  message: string;
  title?: string;
  type?: NotificationType;
  link?: string;
  proposalId?: string;
};

export type UpdateNotificationParams = {
  title?: string;
  message?: string;
  link?: string;
};

export type ListUserNotificationsParams = ListParams & {
  userId: string;
  unreadOnly?: boolean;
};

export interface NotificationRepository {
  create(data: CreateNotificationParams): Promise<Notification>;
  createMany(data: CreateNotificationParams[]): Promise<number>;
  update(id: string, data: UpdateNotificationParams): Promise<Notification>;
  delete(id: string): Promise<void>;
  findPaginatedByUser(params: ListUserNotificationsParams): Promise<Paginated<Notification>>;
  countUnreadByUser(userId: string): Promise<number>;
  /** Returns null when the notification does not exist or belongs to another user. */
  markAsRead(id: string, userId: string): Promise<Notification | null>;
  markAllAsRead(userId: string): Promise<number>;
}
