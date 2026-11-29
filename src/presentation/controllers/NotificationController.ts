import { Request, Response } from "express";

import { NotificationNotFoundError } from "@/domain/errors/NotificationNotFoundError";
import { Notification } from "@/domain/models/Notification";
import { Paginated } from "@/domain/repositories/Pagination";
import { parsePaginationQuery, requireFields } from "@/presentation/controllers/ControllerHelpers";
import { getAuthenticatedUser } from "@/presentation/http/AuthenticatedRequest";
import { HttpErrorMapper } from "@/presentation/mappers/HttpErrorMapper";

export type CreateNotificationRequest = {
  userId: string;
  message: string;
  title?: string;
  link?: string;
};

export type UpdateNotificationRequest = {
  title?: string;
  message?: string;
  link?: string;
};

type CreateNotificationContract = {
  execute(data: CreateNotificationRequest): Promise<Notification>;
};

type UpdateNotificationContract = {
  execute(id: string, data: UpdateNotificationRequest): Promise<Notification>;
};

type DeleteNotificationContract = {
  execute(id: string): Promise<void>;
};

type ListMyNotificationsContract = {
  execute(params: { page: number; limit: number; userId: string; unreadOnly: boolean }): Promise<Paginated<Notification>>;
};

type CountUnreadContract = {
  execute(userId: string): Promise<number>;
};

type MarkAsReadContract = {
  execute(id: string, userId: string): Promise<Notification | null>;
};

type MarkAllAsReadContract = {
  execute(userId: string): Promise<number>;
};

export type NotificationControllerDeps = {
  createNotification: CreateNotificationContract;
  listMyNotifications: ListMyNotificationsContract;
  countUnread: CountUnreadContract;
  markAsRead: MarkAsReadContract;
  markAllAsRead: MarkAllAsReadContract;
  updateNotification?: UpdateNotificationContract;
  deleteNotification?: DeleteNotificationContract;
};

export class NotificationController {
  constructor(private readonly deps: NotificationControllerDeps) {}

  async create(req: Request, res: Response): Promise<void> {
    await this.handle(res, async () => {
      const { message, userId, title, link } = req.body ?? {};
      requireFields({ message, userId });

      const notification = await this.deps.createNotification.execute({ message, userId, title, link });
      res.status(201).json(notification);
    });
  }

  async update(req: Request, res: Response): Promise<void> {
    const { updateNotification } = this.deps;

    if (!updateNotification) {
      res.status(501).json({ message: "Not implemented" });
      return;
    }

    await this.handle(res, async () => {
      const { message, title, link } = req.body ?? {};
      const notification = await updateNotification.execute(req.params.id as string, { message, title, link });
      res.status(200).json(notification);
    });
  }

  async delete(req: Request, res: Response): Promise<void> {
    const { deleteNotification } = this.deps;

    if (!deleteNotification) {
      res.status(501).json({ message: "Not implemented" });
      return;
    }

    await this.handle(res, async () => {
      await deleteNotification.execute(req.params.id as string);
      res.status(204).send();
    });
  }

  /** Lists the authenticated user's notifications. Supports `?unread=true`. */
  async listMine(req: Request, res: Response): Promise<void> {
    await this.handle(res, async () => {
      const userId = this.requireUserId(req, res);
      if (!userId) return;

      const params = parsePaginationQuery(req.query);
      const unreadOnly = req.query.unread === "true";
      const notifications = await this.deps.listMyNotifications.execute({ ...params, userId, unreadOnly });
      res.status(200).json(notifications);
    });
  }

  async unreadCount(req: Request, res: Response): Promise<void> {
    await this.handle(res, async () => {
      const userId = this.requireUserId(req, res);
      if (!userId) return;

      const count = await this.deps.countUnread.execute(userId);
      res.status(200).json({ count });
    });
  }

  async markAsRead(req: Request, res: Response): Promise<void> {
    await this.handle(res, async () => {
      const userId = this.requireUserId(req, res);
      if (!userId) return;

      const notification = await this.deps.markAsRead.execute(req.params.id as string, userId);

      if (!notification) {
        throw new NotificationNotFoundError();
      }

      res.status(200).json(notification);
    });
  }

  async markAllAsRead(req: Request, res: Response): Promise<void> {
    await this.handle(res, async () => {
      const userId = this.requireUserId(req, res);
      if (!userId) return;

      const updated = await this.deps.markAllAsRead.execute(userId);
      res.status(200).json({ updated });
    });
  }

  private requireUserId(req: Request, res: Response): string | undefined {
    const userId = getAuthenticatedUser(req)?.userId;

    if (!userId) {
      res.status(401).json({ message: "Authentication required" });
    }

    return userId;
  }

  private async handle(res: Response, action: () => Promise<void>): Promise<void> {
    try {
      await action();
    } catch (error: unknown) {
      res.status(HttpErrorMapper.getStatusCode(error)).json({
        message: HttpErrorMapper.getMessage(error),
      });
    }
  }
}
