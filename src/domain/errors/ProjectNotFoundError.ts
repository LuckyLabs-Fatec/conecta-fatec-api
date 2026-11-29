export class ProjectNotFoundError extends Error {
  readonly code = "PROJECT_NOT_FOUND";
  readonly statusCode = 404;

  constructor(message = "Project not found") {
    super(message);
    this.name = "ProjectNotFoundError";
  }
}
