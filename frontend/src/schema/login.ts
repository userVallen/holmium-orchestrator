import { z } from "zod";

export const logInSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string(),
});

export type LogInForm = z.infer<typeof logInSchema>;
