import { Router } from "express";

import { UserRole } from "@/domain/models/User";
import { makeProjectCompletionController } from "@/main/factories/makeProjectCompletionController";
import { makeProjectController } from "@/main/factories/makeProjectController";
import { ensureRole } from "@/main/middlewares/auth";
import { completionUpload } from "@/main/middlewares/completionUpload";

const projectRoutes = Router();
const projectController = makeProjectController();
const completionController = makeProjectCompletionController();

// Public community showcase (only completed projects whose authors opted in).
projectRoutes.get("/showcase", (req, res) => completionController.showcase(req, res));
projectRoutes.get("/showcase/:id/files/:fileId", (req, res) =>
  completionController.downloadFile(req, res, { publishedOnly: true }),
);

projectRoutes.post("/", ensureRole(UserRole.MEDIATOR), (req, res) => projectController.create(req, res));
projectRoutes.get("/", ensureRole(UserRole.STUDENT), (req, res) => projectController.list(req, res));
projectRoutes.put("/:id", ensureRole(UserRole.MEDIATOR), (req, res) => projectController.update(req, res));
projectRoutes.delete("/:id", ensureRole(UserRole.MEDIATOR), (req, res) => projectController.delete(req, res));

// Students reach this route; CompleteProject restricts them to their own projects.
projectRoutes.post("/:id/complete", ensureRole(UserRole.STUDENT), completionUpload, (req, res) =>
  completionController.complete(req, res),
);
projectRoutes.get("/:id/files/:fileId", ensureRole(UserRole.STUDENT), (req, res) =>
  completionController.downloadFile(req, res, { publishedOnly: false }),
);

export { projectRoutes };
