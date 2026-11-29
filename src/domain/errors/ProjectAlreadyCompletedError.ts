export class ProjectAlreadyCompletedError extends Error {
  readonly code = "PROJECT_ALREADY_COMPLETED";
  readonly statusCode = 409;

  constructor(message = "Project is already completed") {
    super(message);
    this.name = "ProjectAlreadyCompletedError";
  }
}
