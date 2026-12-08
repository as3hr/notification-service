import { ZodObject } from "zod";
import type { Request, Response, NextFunction } from "express";
import { sendError } from "../utils/response_types";

export const validate =
  (schema: ZodObject) => (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!schema) {
        return sendError(
          res,
          "Schema is undefined, check your import or parameter",
          400,
        );
      }

      const result = schema.safeParse(req.body);
      if (!result.success)
        return sendError(
          res,
          "Invalid data",
          400,
          result.error.flatten().fieldErrors,
        );

      req.body = result.data;
      next();
    } catch (e) {
      return sendError(res, "Invalid data", 400);
    }
  };