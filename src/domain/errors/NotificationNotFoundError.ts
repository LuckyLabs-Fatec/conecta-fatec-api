export class NotificationNotFoundError extends Error {
  readonly code = "NOTIFICATION_NOT_FOUND";
  readonly statusCode = 404;

  constructor(message = "Notification not found") {
    super(message);
    this.name = "NotificationNotFoundError";
  }
}
