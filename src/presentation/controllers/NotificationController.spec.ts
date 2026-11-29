import { Request, Response } from "express";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { NotificationController, NotificationControllerDeps } from "./NotificationController";

import { Notification, NotificationType } from "@/domain/models/Notification";
import { UserRole } from "@/domain/models/User";

const makeNotification = (overrides: Partial<Notification> = {}): Notification => ({
  id: "notification-1",
  type: NotificationType.PROPOSAL_STATUS_CHANGED,
  title: "Proposta aprovada",
  message: "Sua proposta foi aprovada.",
  active: true,
  createdAt: new Date("2026-11-29T12:00:00.000Z"),
  userId: "user-1",
  ...overrides,
});

const makeRes = () =>
  ({
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
    send: vi.fn(),
  }) as unknown as Response;

const authed = (req: Partial<Request> = {}) =>
  ({ params: {}, query: {}, ...req, auth: { userId: "user-1", role: UserRole.SOCIETY } }) as unknown as Request;

describe("NotificationController", () => {
  let deps: NotificationControllerDeps;
  let controller: NotificationController;

  beforeEach(() => {
    deps = {
      createNotification: { execute: vi.fn() },
      listMyNotifications: { execute: vi.fn() },
      countUnread: { execute: vi.fn() },
      markAsRead: { execute: vi.fn() },
      markAllAsRead: { execute: vi.fn() },
    };
    controller = new NotificationController(deps);
  });

  it("lists only the authenticated user's notifications", async () => {
    const page = { items: [makeNotification()], page: 1, limit: 10, totalItems: 1, totalPages: 1 };
    vi.mocked(deps.listMyNotifications.execute).mockResolvedValue(page);
    const res = makeRes();

    await controller.listMine(authed({ query: { unread: "true" } }), res);

    expect(deps.listMyNotifications.execute).toHaveBeenCalledWith({ page: 1, limit: 10, userId: "user-1", unreadOnly: true });
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(page);
  });

  it("returns 401 when there is no authenticated user", async () => {
    const res = makeRes();

    await controller.listMine({ query: {} } as Request, res);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(deps.listMyNotifications.execute).not.toHaveBeenCalled();
  });

  it("returns the unread count", async () => {
    vi.mocked(deps.countUnread.execute).mockResolvedValue(3);
    const res = makeRes();

    await controller.unreadCount(authed(), res);

    expect(deps.countUnread.execute).toHaveBeenCalledWith("user-1");
    expect(res.json).toHaveBeenCalledWith({ count: 3 });
  });

  it("marks a notification as read", async () => {
    const notification = makeNotification({ readAt: new Date() });
    vi.mocked(deps.markAsRead.execute).mockResolvedValue(notification);
    const res = makeRes();

    await controller.markAsRead(authed({ params: { id: "notification-1" } }), res);

    expect(deps.markAsRead.execute).toHaveBeenCalledWith("notification-1", "user-1");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(notification);
  });

  it("returns 404 when marking a notification that is missing or belongs to someone else", async () => {
    vi.mocked(deps.markAsRead.execute).mockResolvedValue(null);
    const res = makeRes();

    await controller.markAsRead(authed({ params: { id: "other" } }), res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: "Notification not found" });
  });

  it("marks all notifications as read", async () => {
    vi.mocked(deps.markAllAsRead.execute).mockResolvedValue(5);
    const res = makeRes();

    await controller.markAllAsRead(authed(), res);

    expect(deps.markAllAsRead.execute).toHaveBeenCalledWith("user-1");
    expect(res.json).toHaveBeenCalledWith({ updated: 5 });
  });

  it("returns 400 when creating without required fields", async () => {
    const res = makeRes();

    await controller.create({ body: { message: "Oi" } } as Request, res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(deps.createNotification.execute).not.toHaveBeenCalled();
  });
});
