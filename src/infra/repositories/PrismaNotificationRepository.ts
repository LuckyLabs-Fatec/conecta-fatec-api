import { NotificationType as PrismaNotificationType, PrismaClient } from "@prisma/client";

import { Notification, NotificationType } from "@/domain/models/Notification";
import {
  CreateNotificationParams,
  ListUserNotificationsParams,
  NotificationRepository,
  UpdateNotificationParams,
} from "@/domain/repositories/NotificationRepository";
import { Paginated } from "@/domain/repositories/Pagination";
import { getPrismaClient } from "@/infra/database/prisma/client";
import { getPagination, toPaginated } from "@/infra/repositories/pagination";

type NotificationRecord = {
  id: string;
  type: PrismaNotificationType;
  title: string;
  message: string;
  link: string | null;
  proposalId: string | null;
  readAt: Date | null;
  active: boolean;
  createdAt: Date;
  userId: string;
};

const mapNotification = (notification: NotificationRecord): Notification => ({
  id: notification.id,
  type: notification.type as NotificationType,
  title: notification.title,
  message: notification.message,
  link: notification.link ?? undefined,
  proposalId: notification.proposalId ?? undefined,
  readAt: notification.readAt ?? undefined,
  active: notification.active,
  createdAt: notification.createdAt,
  userId: notification.userId,
});

const toCreateData = (data: CreateNotificationParams) => ({
  userId: data.userId,
  message: data.message,
  title: data.title ?? "",
  type: (data.type ?? NotificationType.GENERAL) as PrismaNotificationType,
  link: data.link,
  proposalId: data.proposalId,
});

export class PrismaNotificationRepository implements NotificationRepository {
  constructor(private readonly db: PrismaClient = getPrismaClient()) {}

  async create(data: CreateNotificationParams): Promise<Notification> {
    const notification = await this.db.notification.create({ data: toCreateData(data) });
    return mapNotification(notification);
  }

  async createMany(data: CreateNotificationParams[]): Promise<number> {
    if (data.length === 0) {
      return 0;
    }

    const result = await this.db.notification.createMany({ data: data.map(toCreateData) });
    return result.count;
  }

  async update(id: string, data: UpdateNotificationParams): Promise<Notification> {
    const notification = await this.db.notification.update({
      where: { id },
      data: { title: data.title, message: data.message, link: data.link },
    });

    return mapNotification(notification);
  }

  async delete(id: string): Promise<void> {
    await this.db.notification.update({
      where: { id },
      data: { active: false },
    });
  }

  async findPaginatedByUser(params: ListUserNotificationsParams): Promise<Paginated<Notification>> {
    const where = {
      userId: params.userId,
      active: true,
      ...(params.unreadOnly ? { readAt: null } : {}),
    };

    const [totalItems, notifications] = await Promise.all([
      this.db.notification.count({ where }),
      this.db.notification.findMany({
        ...getPagination(params),
        orderBy: { createdAt: "desc" },
        where,
      }),
    ]);

    return toPaginated(notifications.map(mapNotification), params, totalItems);
  }

  async countUnreadByUser(userId: string): Promise<number> {
    return this.db.notification.count({
      where: { userId, active: true, readAt: null },
    });
  }

  async markAsRead(id: string, userId: string): Promise<Notification | null> {
    const notification = await this.db.notification.findFirst({
      where: { id, userId, active: true },
    });

    if (!notification) {
      return null;
    }

    if (notification.readAt) {
      return mapNotification(notification);
    }

    const updated = await this.db.notification.update({
      where: { id },
      data: { readAt: new Date() },
    });

    return mapNotification(updated);
  }

  async markAllAsRead(userId: string): Promise<number> {
    const result = await this.db.notification.updateMany({
      where: { userId, active: true, readAt: null },
      data: { readAt: new Date() },
    });

    return result.count;
  }
}
