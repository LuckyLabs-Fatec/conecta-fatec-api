import { describe, expect, it } from "vitest";

import { ConflictError } from "@/domain/errors/ConflictError";
import { ForbiddenError } from "@/domain/errors/ForbiddenError";
import { InvalidPayloadError } from "@/domain/errors/InvalidPayloadError";
import { Proposal } from "@/domain/models/Proposal";
import { ProjectStatus, ProposalStatus } from "@/domain/models/Status";
import { UserRole } from "@/domain/models/User";
import {
  assertCanConvertToProject,
  assertCanDelete,
  assertCanEditContent,
  assertStatusTransition,
  resolveInitialStatus,
} from "@/domain/usecases/proposal/proposalWorkflow";

const AUTHOR_ID = "author-id";

const makeProposal = (overrides: Partial<Proposal> = {}): Proposal => ({
  id: "proposal-id",
  title: "Horta comunitária",
  description: "Uma horta para o bairro",
  submissionDate: new Date("2026-11-01"),
  status: ProposalStatus.IN_REVIEW,
  attachments: Buffer.from(""),
  optionalContactPhoneIsWhats: false,
  active: true,
  user: { id: AUTHOR_ID, email: "autor@example.com", role: UserRole.SOCIETY },
  ...overrides,
});

const author = { userId: AUTHOR_ID, role: UserRole.SOCIETY };
const stranger = { userId: "other-id", role: UserRole.STUDENT };
const mediator = { userId: "mediator-id", role: UserRole.MEDIATOR };
const withProject = { project: { id: "project-id", status: ProjectStatus.PENDING } };

describe("proposalWorkflow", () => {
  describe("resolveInitialStatus", () => {
    it("forces IN_REVIEW for authors, whatever they send", () => {
      expect(resolveInitialStatus(author, ProposalStatus.APPROVED)).toBe(ProposalStatus.IN_REVIEW);
      expect(resolveInitialStatus(author)).toBe(ProposalStatus.IN_REVIEW);
    });

    it("lets reviewers choose the initial status", () => {
      expect(resolveInitialStatus(mediator, ProposalStatus.PRE_APPROVED)).toBe(ProposalStatus.PRE_APPROVED);
    });
  });

  describe("assertStatusTransition", () => {
    it.each([
      [ProposalStatus.IN_REVIEW, ProposalStatus.PRE_APPROVED],
      [ProposalStatus.IN_REVIEW, ProposalStatus.APPROVED],
      [ProposalStatus.PRE_APPROVED, ProposalStatus.APPROVED],
      [ProposalStatus.APPROVED, ProposalStatus.IN_REVIEW],
      [ProposalStatus.REJECTED, ProposalStatus.IN_REVIEW],
    ])("allows %s -> %s", (from, to) => {
      expect(() => assertStatusTransition(makeProposal({ status: from }), to)).not.toThrow();
    });

    it("rejects jumping from REJECTED straight to APPROVED", () => {
      expect(() =>
        assertStatusTransition(makeProposal({ status: ProposalStatus.REJECTED }), ProposalStatus.APPROVED),
      ).toThrow(InvalidPayloadError);
    });

    it("allows keeping the same status (note-only review)", () => {
      expect(() => assertStatusTransition(makeProposal(), ProposalStatus.IN_REVIEW)).not.toThrow();
    });

    it("freezes the status once a project exists", () => {
      const proposal = makeProposal({ status: ProposalStatus.APPROVED, ...withProject });
      expect(() => assertStatusTransition(proposal, ProposalStatus.REJECTED)).toThrow(ConflictError);
    });
  });

  describe("assertCanEditContent", () => {
    it("lets the author edit while in review", () => {
      expect(() => assertCanEditContent(makeProposal(), author)).not.toThrow();
    });

    it("blocks other users", () => {
      expect(() => assertCanEditContent(makeProposal(), stranger)).toThrow(ForbiddenError);
    });

    it("blocks the author after the review moved on", () => {
      const proposal = makeProposal({ status: ProposalStatus.APPROVED });
      expect(() => assertCanEditContent(proposal, author)).toThrow(ForbiddenError);
    });

    it("lets reviewers edit any proposal", () => {
      const proposal = makeProposal({ status: ProposalStatus.APPROVED });
      expect(() => assertCanEditContent(proposal, mediator)).not.toThrow();
    });
  });

  describe("assertCanDelete", () => {
    it("lets the author delete their own proposal", () => {
      expect(() => assertCanDelete(makeProposal(), author)).not.toThrow();
    });

    it("blocks other users", () => {
      expect(() => assertCanDelete(makeProposal(), stranger)).toThrow(ForbiddenError);
    });

    it("blocks deleting a proposal that already became a project", () => {
      expect(() => assertCanDelete(makeProposal(withProject), mediator)).toThrow(ConflictError);
    });
  });

  describe("assertCanConvertToProject", () => {
    it("accepts an approved proposal without a project", () => {
      const proposal = makeProposal({ status: ProposalStatus.APPROVED });
      expect(() => assertCanConvertToProject(proposal)).not.toThrow();
    });

    it("rejects proposals that are not approved", () => {
      expect(() => assertCanConvertToProject(makeProposal())).toThrow(InvalidPayloadError);
    });

    it("rejects proposals that already have a project", () => {
      const proposal = makeProposal({ status: ProposalStatus.APPROVED, ...withProject });
      expect(() => assertCanConvertToProject(proposal)).toThrow(ConflictError);
    });
  });
});
