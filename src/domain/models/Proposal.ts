import { UserRole } from "@/domain/models/User";
import { ProjectStatus, ProposalStatus } from "@/domain/models/Status";

export interface ProposalUser {
  id: string;
  email: string;
  name?: string;
  avatar?: string;
  role: UserRole;
}

export interface Proposal {
  id: string;
  title: string;
  description: string;
  submissionDate: Date;
  status: ProposalStatus;
  attachments: Buffer;
  optionalContactPhone?: string;
  optionalContactPhoneIsWhats: boolean;
  optionalContactEmail?: string;
  active: boolean;
  user: ProposalUser;
  suggestedCourseId?: string;
  classificationConfidence?: number;
  classificationReason?: string;
  classifiedAt?: Date;
  /** Latest feedback written by a mediator to the author. */
  mediatorNotes?: string;
  reviewedAt?: Date;
  /** Active project opened from this proposal, if any. */
  project?: ProposalProjectSummary;
}

export interface ProposalProjectSummary {
  id: string;
  status: ProjectStatus;
}
