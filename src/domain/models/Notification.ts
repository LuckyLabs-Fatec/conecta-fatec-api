export enum NotificationType {
  PROPOSAL_SUBMITTED = "PROPOSAL_SUBMITTED",
  PROPOSAL_STATUS_CHANGED = "PROPOSAL_STATUS_CHANGED",
  PROPOSAL_CONVERTED_TO_PROJECT = "PROPOSAL_CONVERTED_TO_PROJECT",
  PROJECT_COMPLETED = "PROJECT_COMPLETED",
  GENERAL = "GENERAL",
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
  proposalId?: string;
  readAt?: Date;
  active: boolean;
  createdAt: Date;
  userId: string;
}
