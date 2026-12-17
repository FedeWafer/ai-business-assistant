import { z } from "zod";

export const createRequestSchema = z.object({
  customer_id: z.string().uuid().nullable().optional(),

  contact_name: z.string().min(2).max(150),

  contact_email: z.string().email().max(255).optional().or(z.literal("")),

  subject: z.string().min(2).max(200),

  message: z.string().min(1),

  source: z.enum(["manual", "website", "email", "phone", "other"]).optional(),

  status: z
    .enum(["new", "in_progress", "waiting", "converted", "rejected"])
    .optional(),
});

export const updateRequestSchema = createRequestSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Inserisci almeno un campo da aggiornare.",
  });
