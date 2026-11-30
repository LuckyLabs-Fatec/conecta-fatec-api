import { AnthropicProposalClassifier } from "@/infra/classifiers/AnthropicProposalClassifier";
import { PrismaCourseRepository } from "@/infra/repositories/PrismaCourseRepository";
import { PrismaProposalRepository } from "@/infra/repositories/PrismaProposalRepository";
import { ClassifyProposal } from "@/domain/usecases/proposal/ClassifyProposal";
import { ProposalNotFoundError } from "@/domain/errors/ProposalNotFoundError";
import {
  assertCanDelete,
  assertCanEditContent,
  assertStatusTransition,
  isReviewer,
} from "@/domain/usecases/proposal/proposalWorkflow";
import { makeProposalNotifier } from "@/main/factories/makeProposalNotifier";
import {
  ClassifyProposalContract,
  CreateProposalRequest,
  DeleteProposalContext,
  UpdateProposalContext,
  UpdateProposalRequest,
  ProposalController,
  ProposalResponse,
} from "@/presentation/controllers/ProposalController";

export function makeProposalController(): ProposalController {
  const proposalRepository = new PrismaProposalRepository();
  const courseRepository = new PrismaCourseRepository();
  const classifier = new AnthropicProposalClassifier();
  const classifyProposalUseCase = new ClassifyProposal(proposalRepository, courseRepository, classifier);
  const notifier = makeProposalNotifier();

  return new ProposalController(
    {
      async execute(data: CreateProposalRequest) {
        const createdProposal = await proposalRepository.create({
          title: data.title,
          description: data.description,
          submissionDate: data.submissionDate,
          status: data.status,
          attachments: data.attachments,
          createdByUserId: data.createdByUserId,
          optionalContactPhone: data.optionalContactPhone,
          optionalContactPhoneIsWhats: data.optionalContactPhoneIsWhats,
          optionalContactEmail: data.optionalContactEmail,
        });

        await notifier.proposalSubmitted(createdProposal);

        return createdProposal;
      },
    },
    {
      async execute({ page, limit }): Promise<{
        items: ProposalResponse[];
        page: number;
        limit: number;
        totalItems: number;
        totalPages: number;
      }> {
        return proposalRepository.findPaginated({ page, limit });
      },
    },
    {
      async execute({ page, limit, userId }): Promise<{
        items: ProposalResponse[];
        page: number;
        limit: number;
        totalItems: number;
        totalPages: number;
      }> {
        return proposalRepository.findPaginatedByUser({ page, limit, userId });
      },
    },
    {
      async execute(id: string, data: UpdateProposalRequest, context: UpdateProposalContext = {}) {
        const currentProposal = await proposalRepository.findById(id);

        if (!currentProposal || !currentProposal.active) {
          throw new ProposalNotFoundError();
        }

        const actor = { userId: context.actorId, role: context.actorRole };
        const { status, ...contentChanges } = data;
        const editsContent = Object.values(contentChanges).some((value) => value !== undefined);

        if (editsContent) {
          assertCanEditContent(currentProposal, actor);
        }

        if (status !== undefined) {
          assertStatusTransition(currentProposal, status);
        }

        const note = isReviewer(actor) ? context.note?.trim() : undefined;
        const statusChanged = status !== undefined && status !== currentProposal.status;

        const updatedProposal = await proposalRepository.update(id, {
          ...data,
          // Keep the latest mediator feedback so the author can read it later.
          ...(note ? { mediatorNotes: note } : {}),
          ...(note || statusChanged ? { reviewedAt: new Date() } : {}),
        });

        await notifier.proposalStatusChanged(updatedProposal, currentProposal.status, context);

        return updatedProposal;
      },
    },
    {
      async execute(id: string, context: DeleteProposalContext = {}) {
        const currentProposal = await proposalRepository.findById(id);

        if (!currentProposal || !currentProposal.active) {
          throw new ProposalNotFoundError();
        }

        assertCanDelete(currentProposal, { userId: context.actorId, role: context.actorRole });
        await proposalRepository.delete(id);
      },
    },
    {
      async execute(id: string): Promise<ProposalResponse> {
        return classifyProposalUseCase.execute(id);
      },
    } satisfies ClassifyProposalContract,
  );
}
