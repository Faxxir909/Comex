import { z } from "zod";
export const loginSchema = z.object({
  email: z.email("Revisá el correo electrónico."),
  password: z.string().min(1, "Ingresá la contraseña de demostración."),
  remember: z.boolean(),
});
export const passwordSchema = z
  .string()
  .min(12, "Usá al menos 12 caracteres.")
  .regex(/[A-Z]/, "Incluí una mayúscula.")
  .regex(/[a-z]/, "Incluí una minúscula.")
  .regex(/[0-9]/, "Incluí un número.")
  .regex(/[^a-zA-Z0-9]/, "Incluí un símbolo.");
export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Ingresá un nombre ficticio."),
    surname: z.string().trim().min(2, "Ingresá un apellido ficticio."),
    email: z.email(),
    phone: z.string().max(30),
    password: passwordSchema,
    confirm: z.string(),
    terms: z.literal(true, { error: "Aceptá las condiciones de demostración." }),
    privacy: z.literal(true, { error: "Aceptá el aviso de privacidad." }),
    marketing: z.boolean(),
  })
  .refine((data) => data.password === data.confirm, {
    path: ["confirm"],
    message: "Las contraseñas no coinciden.",
  });
