import { NotificationType } from "@/domain/models/Notification";
import { ProposalStatus } from "@/domain/models/Status";
import { UserRole } from "@/domain/models/User";
import { CreateNotificationParams, NotificationRepository } from "@/domain/repositories/NotificationRepository";
import { UserRepository } from "@/domain/repositories/UserRepository";

export type NotifiableProposal = {
  id: string;
  title: string;
  status: ProposalStatus;
  user: { id: string; name?: string; email: string };
};

export type NotifiableProject = {
  id: string;
  title: string;
  publishToCommunity?: boolean;
};

export type ProposalStatusChangeContext = {
  /** User who performed the change; never notified about their own action. */
  actorId?: string;
  /** Free-text message from the mediator, forwarded to the proposal author. */
  note?: string;
};

type Logger = Pick<Console, "error">;

/** Front-end routes the notifications point to. */
export const NOTIFICATION_LINKS = {
  mediatorProposals: "/acompanhar-projetos",
  authorProposals: "/minhas-propostas",
  showcase: "/vitrine",
} as const;

const STATUS_TITLES: Record<ProposalStatus, string> = {
  [ProposalStatus.APPROVED]: "Proposta aprovada",
  [ProposalStatus.PRE_APPROVED]: "Proposta pré-aprovada",
  [ProposalStatus.REJECTED]: "Proposta rejeitada",
  [ProposalStatus.IN_REVIEW]: "Proposta em análise",
};

const STATUS_DESCRIPTIONS: Record<ProposalStatus, string> = {
  [ProposalStatus.APPROVED]: "foi aprovada",
  [ProposalStatus.PRE_APPROVED]: "foi pré-aprovada e segue para as próximas etapas",
  [ProposalStatus.REJECTED]: "foi rejeitada",
  [ProposalStatus.IN_REVIEW]: "voltou para análise",
};

const MEDIATOR_ROLES = [UserRole.MEDIATOR, UserRole.ADMIN];

/**
 * Creates in-app notifications for proposal ("ideia") lifecycle events.
 *
 * Every public method is best-effort: failures are logged and swallowed so a
 * notification problem never breaks the operation that triggered it.
 */
export class ProposalNotifier {
  constructor(
    private readonly notificationRepository: NotificationRepository,
    private readonly userRepository: UserRepository,
    private readonly logger: Logger = console,
  ) {}

  async proposalSubmitted(proposal: NotifiableProposal): Promise<void> {
    await this.safely("proposalSubmitted", async () => {
      const recipientIds = await this.userRepository.findActiveIdsByRoles(MEDIATOR_ROLES);
      const authorName = proposal.user.name || proposal.user.email;

      const notifications: CreateNotificationParams[] = recipientIds
        .filter((userId) => userId !== proposal.user.id)
        .map((userId) => ({
          userId,
          type: NotificationType.PROPOSAL_SUBMITTED,
          title: "Nova proposta para análise",
          message: `${authorName} enviou a proposta "${proposal.title}".`,
          link: NOTIFICATION_LINKS.mediatorProposals,
          proposalId: proposal.id,
        }));

      await this.notificationRepository.createMany(notifications);
    });
  }

  async proposalStatusChanged(
    proposal: NotifiableProposal,
    previousStatus: ProposalStatus,
    context: ProposalStatusChangeContext = {},
  ): Promise<void> {
    const note = context.note?.trim();
    const statusChanged = proposal.status !== previousStatus;

    if (!statusChanged && !note) return;
    if (context.actorId && context.actorId === proposal.user.id) return;

    await this.safely("proposalStatusChanged", async () => {
      const isInfoRequest = !statusChanged || proposal.status === ProposalStatus.IN_REVIEW;
      const title = statusChanged ? STATUS_TITLES[proposal.status] : "Nova mensagem sobre sua proposta";
      const summary = statusChanged
        ? `Sua proposta "${proposal.title}" ${STATUS_DESCRIPTIONS[proposal.status]}.`
        : `O mediador enviou uma mensagem sobre a proposta "${proposal.title}".`;
      const noteLabel = isInfoRequest ? "Mensagem do mediador" : "Comentário do mediador";

      await this.notificationRepository.create({
        userId: proposal.user.id,
        type: NotificationType.PROPOSAL_STATUS_CHANGED,
        title,
        message: note ? `${summary}\n\n${noteLabel}: ${note}` : summary,
        link: NOTIFICATION_LINKS.authorProposals,
        proposalId: proposal.id,
      });
    });
  }

  async proposalConvertedToProject(proposal: NotifiableProposal, project: NotifiableProject): Promise<void> {
    await this.safely("proposalConvertedToProject", async () => {
      await this.notificationRepository.create({
        userId: proposal.user.id,
        type: NotificationType.PROPOSAL_CONVERTED_TO_PROJECT,
        title: "Sua proposta virou um projeto",
        message: `A proposta "${proposal.title}" foi transformada no projeto "${project.title}" e será desenvolvida por estudantes da Fatec.`,
        link: NOTIFICATION_LINKS.authorProposals,
        proposalId: proposal.id,
      });
    });
  }

  async projectCompleted(proposal: NotifiableProposal, project: NotifiableProject): Promise<void> {
    await this.safely("projectCompleted", async () => {
      const published = project.publishToCommunity === true;
      const summary = `O projeto "${project.title}", criado a partir da sua proposta "${proposal.title}", foi concluído`;

      await this.notificationRepository.create({
        userId: proposal.user.id,
        type: NotificationType.PROJECT_COMPLETED,
        title: "Projeto concluído",
        message: published ? `${summary} e está na vitrine da comunidade.` : `${summary}.`,
        link: published ? NOTIFICATION_LINKS.showcase : NOTIFICATION_LINKS.authorProposals,
        proposalId: proposal.id,
      });
    });
  }

  private async safely(event: string, action: () => Promise<void>): Promise<void> {
    try {
      await action();
    } catch (error: unknown) {
      this.logger.error(`[ProposalNotifier] failed to send "${event}" notification`, error);
    }
  }
}
