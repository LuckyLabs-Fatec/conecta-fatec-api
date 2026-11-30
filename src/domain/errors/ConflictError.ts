export class ConflictError extends Error {
  readonly code = "CONFLICT";
  readonly statusCode = 409;

  constructor(message = "Conflict") {
    super(message);
    this.name = "ConflictError";
  }
}
