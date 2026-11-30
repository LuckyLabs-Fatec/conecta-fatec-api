import { Router } from "express";

import { UserRole } from "@/domain/models/User";
import { makeProposalController } from "@/main/factories/makeProposalController";
import { makeProposalFileController } from "@/main/factories/makeProposalFileController";
import { ensureAuthenticated, ensureRole } from "@/main/middlewares/auth";
import { proposalUpload } from "@/main/middlewares/proposalUpload";

const proposalRoutes = Router();
const proposalController = makeProposalController();
const proposalFileController = makeProposalFileController();

proposalRoutes.post("/", ensureAuthenticated, (req, res) =>
	proposalController.create(req, res),
);
proposalRoutes.get("/", ensureRole(UserRole.STUDENT), (req, res) => proposalController.list(req, res));
proposalRoutes.get("/mine", ensureAuthenticated, (req, res) =>
	proposalController.listMine(req, res),
);
proposalRoutes.put("/:id", ensureAuthenticated, (req, res) =>
	proposalController.update(req, res),
);
proposalRoutes.delete("/:id", ensureAuthenticated, (req, res) =>
	proposalController.delete(req, res),
);
proposalRoutes.post("/:id/classify", ensureRole(UserRole.MEDIATOR), (req, res) =>
	proposalController.classify(req, res),
);

// Attachments: the author uploads; the author and students/mediators can read.
proposalRoutes.post("/:id/files", ensureAuthenticated, proposalUpload, (req, res) =>
	proposalFileController.upload(req, res),
);
proposalRoutes.get("/:id/files", ensureAuthenticated, (req, res) =>
	proposalFileController.list(req, res),
);
proposalRoutes.get("/:id/files/:fileId", ensureAuthenticated, (req, res) =>
	proposalFileController.download(req, res),
);

export { proposalRoutes };
