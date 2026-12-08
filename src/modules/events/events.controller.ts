import { asyncHandler, sendError, sendSuccess } from "../../import";

import type { Request, Response } from "express";
import type { AddEventDto } from "./events.dto";
import { EventsService } from "./events.service";

export const notifyEvent = asyncHandler(
  async (req: Request<{}, {}, AddEventDto>, res: Response) => {
    const result = await EventsService.notifyEvent(req.body);

    if (result.error) {
      return sendError(res, result.error, result.statusCode || 400);
    }

    return sendSuccess(
      res,
      "Event accepted",
      result.data,
      result.statusCode,
    );
  },
);

export const getEventTrace = asyncHandler(
  async (req: Request<{ event_id: string }>, res: Response) => {
    const result = await EventsService.getEventTrace(req.params.event_id);

    if (result.error) {
      return sendError(res, result.error, result.statusCode || 400);
    }

    return sendSuccess(res, "Event found", result.data, result.statusCode);
  },
);
