import { z } from "zod";

// Espelha exatamente backend/src/schemas/auth.schemas.ts (Zod v4).
export const loginFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Informe seu e-mail.")
    .email("Digite um e-mail válido.")
    .transform((value) => value.toLowerCase()),
  password: z.string().min(1, "Informe sua senha."),
  sharedComputer: z.boolean(),
});

export const registerPasswordSchema = z
  .string()
  .min(8, "A senha deve ter no mínimo 8 caracteres.")
  .max(30, "A senha não deve ter mais que 30 caracteres.")
  .refine((value) => /[A-Z]/.test(value), {
    message: "A senha deve conter pelo menos uma letra maiúscula.",
  })
  .refine((value) => /\d/.test(value), {
    message: "A senha deve conter pelo menos um número.",
  });

export const registerFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Digite seu nome com pelo menos 3 caracteres."),
    email: z
      .string()
      .trim()
      .min(1, "Informe seu e-mail.")
      .email("Digite um e-mail válido.")
      .transform((value) => value.toLowerCase()),
    password: registerPasswordSchema,
    confirmPassword: z.string().min(1, "Confirme sua senha."),
    sharedComputer: z.boolean(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "As senhas não coincidem.",
  });

export type LoginFormValues = z.input<typeof loginFormSchema>;
export type LoginPayload = z.output<typeof loginFormSchema>;
export type RegisterFormValues = z.input<typeof registerFormSchema>;
export type RegisterPayload = z.output<typeof registerFormSchema>;

export function getZodFieldErrors(
  issues: z.core.$ZodIssue[]
): Record<string, string> {
  const errors: Record<string, string> = {};

  for (const issue of issues) {
    const field = issue.path[0];
    if (typeof field === "string" && !errors[field]) {
      errors[field] = issue.message;
    }
  }

  return errors;
}
