import type { NextFunction, Request, Response } from "express";
import { HttpError } from "../utils/http_error.js";

const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.error("ERROR DETAILS:", err);

  let error = { ...err };
  error.message = err.message;

  if (err instanceof HttpError) {
    error = err;
  } else if (err.code) {
    switch (err.code) {
      case "23505":
        error = HttpError.alreadyExists(`Record already exists`);
        break;
      case "23503":
        error = HttpError.referenceError(`Referenced record does not exist`);
        break;
      case "23514":
        error = HttpError.invalidParameters(`Data validation failed`);
        break;
      case "23502":
        error = HttpError.missingParameters(`Required data is missing`);
        break;
      case "08000":
      case "08003":
      case "08006":
      case "08001":
      case "08004":
        error = HttpError.databaseError(`Database connection issue`);
        break;
      case "22012":
        error = HttpError.invalidParameters(
          `Mathematical error: division by zero`,
        );
        break;
      case "22001":
        error = HttpError.invalidParameters(`Input value too long`);
        break;
      default:
        error = HttpError.databaseError(
          err.message || "Database error occurred",
        );
    }
  } else {
    error = HttpError.databaseError("An unexpected server error occurred");
  }

  return res.status(error.statusCode).json({
    message: error.message,
    statusCode: error.statusCode,
    data: {},
  });
};

export { errorHandler };