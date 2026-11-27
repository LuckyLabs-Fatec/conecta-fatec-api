import { beforeEach, describe, expect, it, vi } from "vitest";
import { faker } from "@faker-js/faker";

import { ClassifyProposal } from "./ClassifyProposal";

import { ProposalClassifier } from "@/domain/contracts/ProposalClassifier";
import { ProposalNotFoundError } from "@/domain/errors/ProposalNotFoundError";
import { ProposalStatus } from "@/domain/models/Status";
import { UserRole } from "@/domain/models/User";
import { CourseRepository } from "@/domain/repositories/CourseRepository";
import { ProposalRepository } from "@/domain/repositories/ProposalRepository";

const makeProposal = (overrides = {}) => ({
  id: faker.string.uuid(),
  title: faker.lorem.words(4),
  description: faker.lorem.paragraph(),
  submissionDate: new Date(),
  status: ProposalStatus.IN_REVIEW,
  attachments: Buffer.from("content"),
  optionalContactPhoneIsWhats: false,
  active: true,
  user: {
    id: faker.string.uuid(),
    email: faker.internet.email(),
    role: UserRole.SOCIETY,
  },
  ...overrides,
});

const makeCourse = (overrides = {}) => ({
  id: faker.string.uuid(),
  name: faker.commerce.department(),
  description: faker.lorem.sentence(),
  active: true,
  ...overrides,
});

describe("ClassifyProposal", () => {
  let proposalRepository: ProposalRepository;
  let courseRepository: CourseRepository;
  let classifier: ProposalClassifier;
  let classifyProposal: ClassifyProposal;

  beforeEach(() => {
    proposalRepository = {
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      findById: vi.fn(),
      classify: vi.fn(),
      findPaginated: vi.fn(),
      findPaginatedByUser: vi.fn(),
    };

    courseRepository = {
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      findAll: vi.fn(),
      findPaginated: vi.fn(),
    };

    classifier = {
      classify: vi.fn(),
    };

    classifyProposal = new ClassifyProposal(proposalRepository, courseRepository, classifier);
  });

  it("should throw ProposalNotFoundError when proposal does not exist", async () => {
    vi.mocked(proposalRepository.findById).mockResolvedValue(null);

    await expect(classifyProposal.execute(faker.string.uuid())).rejects.toThrow(
      ProposalNotFoundError,
    );

    expect(courseRepository.findAll).not.toHaveBeenCalled();
    expect(classifier.classify).not.toHaveBeenCalled();
  });

  it("should classify the proposal and persist the result", async () => {
    const course = makeCourse();
    const proposal = makeProposal();
    const classifiedProposal = makeProposal({
      id: proposal.id,
      suggestedCourseId: course.id,
      classificationConfidence: 0.9,
      classificationReason: "Matches the course area",
      classifiedAt: new Date(),
    });

    vi.mocked(proposalRepository.findById).mockResolvedValue(proposal);
    vi.mocked(courseRepository.findAll).mockResolvedValue([course]);
    vi.mocked(classifier.classify).mockResolvedValue({
      courseId: course.id,
      confidence: 0.9,
      reason: "Matches the course area",
    });
    vi.mocked(proposalRepository.classify).mockResolvedValue(classifiedProposal);

    const result = await classifyProposal.execute(proposal.id);

    expect(classifier.classify).toHaveBeenCalledWith({
      proposalTitle: proposal.title,
      proposalDescription: proposal.description,
      courses: [{ id: course.id, name: course.name, description: course.description }],
    });

    expect(proposalRepository.classify).toHaveBeenCalledWith(
      proposal.id,
      expect.objectContaining({
        suggestedCourseId: course.id,
        classificationConfidence: 0.9,
        classificationReason: "Matches the course area",
      }),
    );

    expect(result.suggestedCourseId).toBe(course.id);
  });

  it("should clamp confidence to [0, 1]", async () => {
    const course = makeCourse();
    const proposal = makeProposal();

    vi.mocked(proposalRepository.findById).mockResolvedValue(proposal);
    vi.mocked(courseRepository.findAll).mockResolvedValue([course]);
    vi.mocked(classifier.classify).mockResolvedValue({
      courseId: course.id,
      confidence: 1.5,
      reason: "Very confident",
    });
    vi.mocked(proposalRepository.classify).mockResolvedValue(makeProposal({ id: proposal.id }));

    await classifyProposal.execute(proposal.id);

    expect(proposalRepository.classify).toHaveBeenCalledWith(
      proposal.id,
      expect.objectContaining({ classificationConfidence: 1 }),
    );
  });

  it("should throw when classifier returns a courseId not in the active list", async () => {
    const proposal = makeProposal();

    vi.mocked(proposalRepository.findById).mockResolvedValue(proposal);
    vi.mocked(courseRepository.findAll).mockResolvedValue([makeCourse()]);
    vi.mocked(classifier.classify).mockResolvedValue({
      courseId: faker.string.uuid(),
      confidence: 0.8,
      reason: "Some reason",
    });

    await expect(classifyProposal.execute(proposal.id)).rejects.toThrow(ProposalNotFoundError);

    expect(proposalRepository.classify).not.toHaveBeenCalled();
  });
});
