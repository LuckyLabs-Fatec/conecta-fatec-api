import { ConflictError } from "@/domain/errors/ConflictError";
import { ForbiddenError } from "@/domain/errors/ForbiddenError";
import { InvalidPayloadError } from "@/domain/errors/InvalidPayloadError";
import { Proposal } from "@/domain/models/Proposal";
import { ProposalStatus } from "@/domain/models/Status";
import { UserRole } from "@/domain/models/User";

/**
 * Business rules for the proposal ("proposta") lifecycle:
 *
 *   IN_REVIEW ──► PRE_APPROVED ──► APPROVED ──► (project created)
 *       │  ▲           │   │           │
 *       ▼  └───────────┘   ▼           ▼
 *    REJECTED ◄────────────┴───────────┘   (REJECTED can be reopened to IN_REVIEW)
 *
 * Once a proposal has an active project it is frozen: its status can no
 * longer change and the author can no longer edit or delete it.
 */

export type ProposalActor = {
  userId?: string;
  role?: UserRole;
};

export const REVIEWER_ROLES: readonly UserRole[] = [UserRole.MEDIATOR, UserRole.ADMIN];

export const PROPOSAL_STATUS_TRANSITIONS: Record<ProposalStatus, readonly ProposalStatus[]> = {
  [ProposalStatus.IN_REVIEW]: [ProposalStatus.PRE_APPROVED, ProposalStatus.APPROVED, ProposalStatus.REJECTED],
  [ProposalStatus.PRE_APPROVED]: [ProposalStatus.APPROVED, ProposalStatus.REJECTED, ProposalStatus.IN_REVIEW],
  [ProposalStatus.APPROVED]: [ProposalStatus.IN_REVIEW, ProposalStatus.REJECTED],
  [ProposalStatus.REJECTED]: [ProposalStatus.IN_REVIEW],
};

export const isReviewer = (actor: ProposalActor): boolean =>
  actor.role !== undefined && REVIEWER_ROLES.includes(actor.role);

const isAuthor = (proposal: Proposal, actor: ProposalActor): boolean =>
  Boolean(actor.userId) && proposal.user.id === actor.userId;

const hasProject = (proposal: Proposal): boolean => Boolean(proposal.project);

/** Status a new proposal starts with. Only reviewers may choose another one. */
export function resolveInitialStatus(actor: ProposalActor, requested?: ProposalStatus): ProposalStatus {
  if (requested && isReviewer(actor)) {
    return requested;
  }

  return ProposalStatus.IN_REVIEW;
}

export function assertStatusTransition(proposal: Proposal, next: ProposalStatus): void {
  if (proposal.status === next) {
    return;
  }

  if (hasProject(proposal)) {
    throw new ConflictError("A proposta já foi convertida em projeto e não pode mudar de status");
  }

  if (!PROPOSAL_STATUS_TRANSITIONS[proposal.status].includes(next)) {
    throw new InvalidPayloadError(
      `Transição de status inválida: ${proposal.status} → ${next}`,
    );
  }
}

/**
 * Reviewers can edit any proposal. Authors can edit their own proposal only
 * while it is still under review (e.g. to answer a request for information).
 */
export function assertCanEditContent(proposal: Proposal, actor: ProposalActor): void {
  if (isReviewer(actor)) {
    return;
  }

  if (!isAuthor(proposal, actor)) {
    throw new ForbiddenError("Você só pode editar as suas próprias propostas");
  }

  if (proposal.status !== ProposalStatus.IN_REVIEW || hasProject(proposal)) {
    throw new ForbiddenError("A proposta só pode ser editada enquanto estiver em análise");
  }
}

export function assertCanDelete(proposal: Proposal, actor: ProposalActor): void {
  if (hasProject(proposal)) {
    throw new ConflictError("A proposta já foi convertida em projeto e não pode ser removida");
  }

  if (isReviewer(actor)) {
    return;
  }

  if (!isAuthor(proposal, actor)) {
    throw new ForbiddenError("Você só pode remover as suas próprias propostas");
  }
}

/** A project can only be opened from an approved proposal without a project. */
export function assertCanConvertToProject(proposal: Proposal): void {
  if (!proposal.active) {
    throw new ConflictError("A proposta foi removida");
  }

  if (hasProject(proposal)) {
    throw new ConflictError("Esta proposta já possui um projeto");
  }

  if (proposal.status !== ProposalStatus.APPROVED) {
    throw new InvalidPayloadError("Apenas propostas aprovadas podem virar projeto");
  }
}
