import { Router } from "express";

import { UserRole } from "@/domain/models/User";
import { makeNotificationController } from "@/main/factories/makeNotificationController";
import { ensureAuthenticated, ensureRole } from "@/main/middlewares/auth";

const notificationRoutes = Router();
const notificationController = makeNotificationController();

// Authenticated user's own notifications
notificationRoutes.get("/", ensureAuthenticated, (req, res) => notificationController.listMine(req, res));
notificationRoutes.get("/unread-count", ensureAuthenticated, (req, res) => notificationController.unreadCount(req, res));
notificationRoutes.patch("/read-all", ensureAuthenticated, (req, res) => notificationController.markAllAsRead(req, res));
notificationRoutes.patch("/:id/read", ensureAuthenticated, (req, res) => notificationController.markAsRead(req, res));

// Manual notifications managed by mediators
notificationRoutes.post("/", ensureRole(UserRole.MEDIATOR), (req, res) => notificationController.create(req, res));
notificationRoutes.put("/:id", ensureRole(UserRole.MEDIATOR), (req, res) => notificationController.update(req, res));
notificationRoutes.delete("/:id", ensureRole(UserRole.MEDIATOR), (req, res) => notificationController.delete(req, res));

export { notificationRoutes };
