import { z } from "zod";

const providerIdSchema = z.string().trim().min(1, "Provider is required.");

const noteSchema = z.string().trim().max(500, "Note must be 500 characters or less.").optional();

export const approveProviderSchema = z.object({
  providerId: providerIdSchema,
  note: noteSchema,
});

export const suspendProviderSchema = z.object({
  providerId: providerIdSchema,
  note: noteSchema,
});

export type ApproveProviderInput = z.infer<typeof approveProviderSchema>;
export type SuspendProviderInput = z.infer<typeof suspendProviderSchema>;
