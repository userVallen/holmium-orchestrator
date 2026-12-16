import { z } from "zod";

export const signUpSchema = z.object({
  email: z.email("Enter a valid email address"),
  name: z.string().trim().max(100).optional(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export type SignUpForm = z.infer<typeof signUpSchema>;
