import { isCountryCode } from "@/lib/geo";
import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email(),
  phone: z.string().trim().max(20).optional(),
  city: z.string().trim().min(2).max(80),
  country: z.string().trim().toUpperCase().refine(isCountryCode),
  password: z.string().min(8).max(128),
});

export type RegisterInput = z.infer<typeof registerSchema>;
