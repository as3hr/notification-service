import { z } from "zod";

export const priorityEnum = z.enum(["high", "normal"], {
  message: "Priority must be one of 'high', or 'normal'",
});

export const addEventSchema = z.object({
  event_id: z.string({ message: "Event ID is required" }),
  recipient_user_id: z.string({ message: "Recipient User ID is required" }),
  title: z.string({ message: "Title is required" }).min(1, { message: "Title cannot be empty" }),
  body: z.string({ message: "Body is required" }).min(1, { message: "Body cannot be empty" }),
  priority: priorityEnum,
  occurred_at: z.string({ message: "Occurred At is required" }).refine((date) => !isNaN(Date.parse(date)), {
    message: "Occurred At must be a valid date string",
  }),
});

export type AddEventDto = z.infer<typeof addEventSchema>;