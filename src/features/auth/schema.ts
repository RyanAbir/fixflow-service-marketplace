import { z } from "zod";

export const publicRoleSchema = z.enum(["CUSTOMER", "PROVIDER"]);

export const registerSchema = z.object({
  email: z.string().email("Enter a valid email address").trim().toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  fullName: z.string().min(2, "Full name is required").trim(),
  phone: z.string().min(6, "Phone is required").trim(),
  role: publicRoleSchema,
});

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address").trim().toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
