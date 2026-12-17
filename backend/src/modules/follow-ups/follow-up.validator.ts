import { z } from "zod";

export const createFollowUpSchema = z.object({
  request_id: z.string().uuid(),
  title: z.string().min(2).max(200),
  description: z.string().optional().nullable(),
  due_at: z.string().datetime(),
});

export const updateFollowUpSchema = z.object({
  title: z.string().min(2).max(200).optional(),
  description: z.string().optional().nullable(),
  due_at: z.string().datetime().optional(),
  status: z.enum(["pending", "completed", "cancelled"]).optional(),
});

export type CreateFollowUpInput = z.infer<typeof createFollowUpSchema>;
export type UpdateFollowUpInput = z.infer<typeof updateFollowUpSchema>;
