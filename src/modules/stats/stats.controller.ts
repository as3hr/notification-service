import type { Request, Response } from "express";
import { asyncHandler, queue, sendSuccess } from "../../import";
import { StatsRepository } from "./stats.repository";

export const getStats = asyncHandler(async (_req: Request, res: Response) => {
  const [deliveries, latency, oldestPendingSeconds, jobs] = await Promise.all([
    StatsRepository.countByStatus(),
    StatsRepository.latencyByPriority(),
    StatsRepository.oldestPendingSeconds(),
    queue.getJobCounts("prioritized", "waiting", "active", "delayed", "failed"),
  ]);

  return sendSuccess(res, "Stats", {
    deliveries,
    latency,
    oldest_pending_seconds: oldestPendingSeconds,
    queue: jobs,
  });
});
