import { ProposalClassifier } from "@/domain/contracts/ProposalClassifier";
import { ProposalNotFoundError } from "@/domain/errors/ProposalNotFoundError";
import { Proposal } from "@/domain/models/Proposal";
import { CourseRepository } from "@/domain/repositories/CourseRepository";
import { ProposalRepository } from "@/domain/repositories/ProposalRepository";

export class ClassifyProposal {
  constructor(
    private readonly proposalRepository: ProposalRepository,
    private readonly courseRepository: CourseRepository,
    private readonly classifier: ProposalClassifier,
  ) {}

  async execute(proposalId: string): Promise<Proposal> {
    const proposal = await this.proposalRepository.findById(proposalId);

    if (!proposal) {
      throw new ProposalNotFoundError();
    }

    const courses = await this.courseRepository.findAll();

    const result = await this.classifier.classify({
      proposalTitle: proposal.title,
      proposalDescription: proposal.description,
      courses: courses.map((c) => ({ id: c.id, name: c.name, description: c.description })),
    });

    const validCourse = courses.find((c) => c.id === result.courseId);

    if (!validCourse) {
      throw new ProposalNotFoundError("Classifier returned an invalid course ID");
    }

    return this.proposalRepository.classify(proposalId, {
      suggestedCourseId: result.courseId,
      classificationConfidence: Math.min(1, Math.max(0, result.confidence)),
      classificationReason: result.reason,
      classifiedAt: new Date(),
    });
  }
}
