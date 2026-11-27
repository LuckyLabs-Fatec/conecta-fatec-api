export class ProposalNotFoundError extends Error {
  readonly code = "PROPOSAL_NOT_FOUND";
  readonly statusCode = 404;

  constructor(message = "Proposal not found") {
    super(message);
    this.name = "ProposalNotFoundError";
  }
}
