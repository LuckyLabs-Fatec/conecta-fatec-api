import { NotificationType } from "@/domain/models/Notification";
import { PrismaNotificationRepository } from "@/infra/repositories/PrismaNotificationRepository";
import { NotificationController } from "@/presentation/controllers/NotificationController";

export function makeNotificationController(): NotificationController {
  const notificationRepository = new PrismaNotificationRepository();

  return new NotificationController({
    createNotification: {
      execute: (data) => notificationRepository.create({ ...data, type: NotificationType.GENERAL }),
    },
    listMyNotifications: {
      execute: (params) => notificationRepository.findPaginatedByUser(params),
    },
    countUnread: {
      execute: (userId) => notificationRepository.countUnreadByUser(userId),
    },
    markAsRead: {
      execute: (id, userId) => notificationRepository.markAsRead(id, userId),
    },
    markAllAsRead: {
      execute: (userId) => notificationRepository.markAllAsRead(userId),
    },
    updateNotification: {
      execute: (id, data) => notificationRepository.update(id, data),
    },
    deleteNotification: {
      execute: (id) => notificationRepository.delete(id),
    },
  });
}
