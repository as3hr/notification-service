class HttpError extends Error {
  code: string;
  statusCode: number;

  constructor(message: string, errorCode: string, statusCode: number) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
    this.message = message;
    this.code = errorCode;
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }

  static referenceError(message: string) {
    return new HttpError(message, "reference-error", 400);
  }

  static notFound(message: string) {
    return new HttpError(message, "not-found", 404);
  }

  static rateLimitExceeded(message: string) {
    return new HttpError(message, "rate-limit-exceeded", 429);
  }

  static invalidParameters(message: string) {
    return new HttpError(message, "invalid-parameters", 400);
  }

  static missingParameters(message: string) {
    return new HttpError(message, "missing-parameters", 400);
  }

  static alreadyExists(resource: string) {
    return new HttpError(`${resource} already exists`, "already-exists", 409);
  }

  static databaseError(message: string = "Database operation failed") {
    return new HttpError(message, "database-error", 500);
  }

  static validationError(message: string) {
    return new HttpError(message, "validation-error", 400);
  }
}

export { HttpError };