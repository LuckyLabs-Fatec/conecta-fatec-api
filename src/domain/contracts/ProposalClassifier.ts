export type ClassificationInput = {
  proposalTitle: string;
  proposalDescription: string;
  courses: { id: string; name: string; description?: string }[];
};

export type ClassificationResult = {
  courseId: string;
  confidence: number;
  reason: string;
};

export interface ProposalClassifier {
  classify(input: ClassificationInput): Promise<ClassificationResult>;
}
