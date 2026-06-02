import { z } from "zod";

const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : undefined));

export const createBookingSchema = z.object({
  categoryId: z.string().min(1, "Please select a service category."),
  serviceId: optionalText,
  areaId: z.string().min(1, "Please select a service area."),
  applianceType: optionalText,
  problemDescription: z.string().trim().min(10, "Problem description must be at least 10 characters."),
  address: z.string().trim().min(5, "Address must be at least 5 characters."),
  preferredDate: optionalText.refine((value) => !value || !Number.isNaN(Date.parse(value)), {
    message: "Please enter a valid preferred date.",
  }),
  preferredTimeSlot: optionalText,
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
