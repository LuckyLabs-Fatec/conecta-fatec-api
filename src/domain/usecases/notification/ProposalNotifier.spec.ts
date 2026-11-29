import { beforeEach, describe, expect, it, vi } from "vitest";

import { NotifiableProposal, NOTIFICATION_LINKS, ProposalNotifier } from "./ProposalNotifier";

import { NotificationType } from "@/domain/models/Notification";
import { ProposalStatus } from "@/domain/models/Status";
import { UserRole } from "@/domain/models/User";
import { NotificationRepository } from "@/domain/repositories/NotificationRepository";
import { UserRepository } from "@/domain/repositories/UserRepository";

const makeProposal = (overrides: Partial<NotifiableProposal> = {}): NotifiableProposal => ({
  id: "proposal-1",
  title: "Horta comunitária",
  status: ProposalStatus.IN_REVIEW,
  user: { id: "author-1", name: "Maria", email: "maria@test.com" },
  ...overrides,
});

describe("ProposalNotifier", () => {
  let notificationRepository: NotificationRepository;
  let userRepository: UserRepository;
  let logger: { error: ReturnType<typeof vi.fn<(...args: unknown[]) => void>> };
  let notifier: ProposalNotifier;

  beforeEach(() => {
    notificationRepository = {
      create: vi.fn(),
      createMany: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      findPaginatedByUser: vi.fn(),
      countUnreadByUser: vi.fn(),
      markAsRead: vi.fn(),
      markAllAsRead: vi.fn(),
    };
    userRepository = {
      findByEmail: vi.fn(),
      findPaginated: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      softDelete: vi.fn(),
      findActiveIdsByRoles: vi.fn().mockResolvedValue(["mediator-1", "admin-1"]),
    };
    logger = { error: vi.fn<(...args: unknown[]) => void>() };
    notifier = new ProposalNotifier(notificationRepository, userRepository, logger);
  });

  describe("proposalSubmitted", () => {
    it("notifies every active mediator and admin", async () => {
      await notifier.proposalSubmitted(makeProposal());

      expect(userRepository.findActiveIdsByRoles).toHaveBeenCalledWith([UserRole.MEDIATOR, UserRole.ADMIN]);
      expect(notificationRepository.createMany).toHaveBeenCalledWith([
        expect.objectContaining({
          userId: "mediator-1",
          type: NotificationType.PROPOSAL_SUBMITTED,
          proposalId: "proposal-1",
          link: NOTIFICATION_LINKS.mediatorProposals,
          message: 'Maria enviou a proposta "Horta comunitária".',
        }),
        expect.objectContaining({ userId: "admin-1" }),
      ]);
    });

    it("does not notify the author when they are a mediator", async () => {
      await notifier.proposalSubmitted(makeProposal({ user: { id: "mediator-1", email: "m@test.com" } }));

      const [notifications] = vi.mocked(notificationRepository.createMany).mock.calls[0];
      expect(notifications.map((n) => n.userId)).toEqual(["admin-1"]);
    });

    it("swallows and logs repository failures", async () => {
      vi.mocked(notificationRepository.createMany).mockRejectedValue(new Error("db down"));

      await expect(notifier.proposalSubmitted(makeProposal())).resolves.toBeUndefined();
      expect(logger.error).toHaveBeenCalled();
    });
  });

  describe("proposalStatusChanged", () => {
    it("notifies the author when the proposal is approved", async () => {
      await notifier.proposalStatusChanged(
        makeProposal({ status: ProposalStatus.APPROVED }),
        ProposalStatus.IN_REVIEW,
        { actorId: "mediator-1" },
      );

      expect(notificationRepository.create).toHaveBeenCalledWith({
        userId: "author-1",
        type: NotificationType.PROPOSAL_STATUS_CHANGED,
        title: "Proposta aprovada",
        message: 'Sua proposta "Horta comunitária" foi aprovada.',
        link: NOTIFICATION_LINKS.authorProposals,
        proposalId: "proposal-1",
      });
    });

    it("includes the mediator note in the message", async () => {
      await notifier.proposalStatusChanged(
        makeProposal({ status: ProposalStatus.REJECTED }),
        ProposalStatus.IN_REVIEW,
        { note: "  Fora do escopo dos cursos.  " },
      );

      expect(notificationRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Proposta rejeitada",
          message: 'Sua proposta "Horta comunitária" foi rejeitada.\n\nComentário do mediador: Fora do escopo dos cursos.',
        }),
      );
    });

    it("notifies when only a note is sent without status change (info request)", async () => {
      await notifier.proposalStatusChanged(makeProposal(), ProposalStatus.IN_REVIEW, { note: "Envie fotos do local." });

      expect(notificationRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Nova mensagem sobre sua proposta",
          message: expect.stringContaining("Mensagem do mediador: Envie fotos do local."),
        }),
      );
    });

    it("does nothing when status did not change and there is no note", async () => {
      await notifier.proposalStatusChanged(makeProposal(), ProposalStatus.IN_REVIEW, { note: "   " });

      expect(notificationRepository.create).not.toHaveBeenCalled();
    });

    it("does not notify the author about their own change", async () => {
      await notifier.proposalStatusChanged(
        makeProposal({ status: ProposalStatus.APPROVED }),
        ProposalStatus.IN_REVIEW,
        { actorId: "author-1" },
      );

      expect(notificationRepository.create).not.toHaveBeenCalled();
    });
  });

  describe("proposalConvertedToProject", () => {
    it("notifies the author with the project title", async () => {
      await notifier.proposalConvertedToProject(makeProposal(), { id: "project-1", title: "Horta Fatec" });

      expect(notificationRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: "author-1",
          type: NotificationType.PROPOSAL_CONVERTED_TO_PROJECT,
          message: expect.stringContaining('projeto "Horta Fatec"'),
        }),
      );
    });
  });

  describe("projectCompleted", () => {
    it("points the author to the showcase when the project was published", async () => {
      await notifier.projectCompleted(makeProposal(), { id: "project-1", title: "Horta Fatec", publishToCommunity: true });

      expect(notificationRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: "author-1",
          type: NotificationType.PROJECT_COMPLETED,
          link: NOTIFICATION_LINKS.showcase,
          message: expect.stringContaining("vitrine da comunidade"),
        }),
      );
    });

    it("points the author to their proposals when the project is private", async () => {
      await notifier.projectCompleted(makeProposal(), { id: "project-1", title: "Horta Fatec", publishToCommunity: false });

      expect(notificationRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          link: NOTIFICATION_LINKS.authorProposals,
          message: expect.not.stringContaining("vitrine"),
        }),
      );
    });

    it("swallows repository failures", async () => {
      vi.mocked(notificationRepository.create).mockRejectedValueOnce(new Error("db down"));

      await expect(
        notifier.projectCompleted(makeProposal(), { id: "project-1", title: "Horta Fatec" }),
      ).resolves.toBeUndefined();
      expect(logger.error).toHaveBeenCalled();
    });
  });
});
