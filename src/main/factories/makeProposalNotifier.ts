import { ProposalNotifier } from "@/domain/usecases/notification/ProposalNotifier";
import { PrismaNotificationRepository } from "@/infra/repositories/PrismaNotificationRepository";
import { PrismaUserRepository } from "@/infra/repositories/PrismaUserRepository";

export function makeProposalNotifier(): ProposalNotifier {
  return new ProposalNotifier(new PrismaNotificationRepository(), new PrismaUserRepository());
}
