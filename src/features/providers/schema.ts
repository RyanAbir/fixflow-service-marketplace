import { z } from "zod";

const selectedIdsSchema = z.array(z.string().min(1)).min(1);

export const updateProviderProfileSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters."),
  phone: z.string().trim().min(8, "Phone must be at least 8 characters."),
  categoryIds: selectedIdsSchema,
  areaIds: selectedIdsSchema,
});

export const updateProviderAvailabilitySchema = z.object({
  availability: z.enum(["OFFLINE", "AVAILABLE"]),
});

export type UpdateProviderProfileInput = z.infer<typeof updateProviderProfileSchema>;
export type UpdateProviderAvailabilityInput = z.infer<typeof updateProviderAvailabilitySchema>;
