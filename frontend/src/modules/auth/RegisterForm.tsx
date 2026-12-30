"use client";
import { useState } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AuthLayout } from "./AuthLayout";
import { PasswordInput } from "./PasswordInput";
import { registerSchema } from "./auth.schema";
import { authService } from "./auth.service";
import { Input, Check, Button } from "@/components/ui/primitives";
import { DEMO_ENABLED, REAL_API_ENABLED } from "@/modules/demo/demo.config";
import { apiClient, ApiClientError } from "@/services/api.client";
type Values = z.infer<typeof registerSchema>;
export function RegisterForm() {
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const form = useForm<Values>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      surname: "",
      email: "",
      phone: "",
      password: "",
      confirm: "",
      marketing: false,
    },
  });
  const password = useWatch({ control: form.control, name: "password" }) ?? "";
  return (
    <AuthLayout
      title={success ? "Tu registro demo está preparado." : "Empezá tu recorrido."}
      description={
        REAL_API_ENABLED
          ? "Registro real de alumno. Las credenciales se almacenan en el servidor."
          : "Registro ficticio de alumno. No se crean credenciales reales ni se envían correos."
      }
    >
      {success ? (
        <>
          <p className="success" role="status">
            {REAL_API_ENABLED
              ? "Cuenta creada. Podés iniciar sesión."
              : "Registro simulado completado. La clave solo existe en memoria hasta recargar; nunca se guarda en el navegador."}
          </p>
          <Link className="button button-primary" href="/verificar-email">
            Ver confirmación de correo demo
          </Link>
          <Link className="text-link" href="/login">
            Ir al acceso de alumno
          </Link>
        </>
      ) : (
        <form
          className="form-stack"
          onSubmit={form.handleSubmit(async (values) => {
            try {
              if (REAL_API_ENABLED) {
                await apiClient.register({
                  name: `${values.name} ${values.surname}`,
                  email: values.email,
                  password: values.password,
                  termsAccepted: values.terms,
                  privacyAccepted: values.privacy,
                  marketing: values.marketing,
                });
                setSuccess(true);
                form.reset();
                return;
              }
              authService.register(values);
              setSuccess(true);
              form.reset();
            } catch (e) {
              setError(
                e instanceof ApiClientError
                  ? e.message
                  : e instanceof Error
                    ? e.message
                    : "No pudimos registrar el ejemplo.",
              );
            }
          })}
        >
          <div className="form-grid">
            <Input
              label="Nombre ficticio"
              {...form.register("name")}
              error={form.formState.errors.name?.message}
            />
            <Input
              label="Apellido ficticio"
              {...form.register("surname")}
              error={form.formState.errors.surname?.message}
            />
          </div>
          <Input
            label="Correo ficticio"
            type="email"
            {...form.register("email")}
            error={form.formState.errors.email?.message}
          />
          <Input label="Teléfono ficticio (opcional)" {...form.register("phone")} />
          <PasswordInput
            label="Contraseña de prueba"
            {...form.register("password")}
            error={form.formState.errors.password?.message}
          />
          <div className="password-requirements" aria-label="Requisitos de contraseña">
            {[
              [password.length >= 12, "12 caracteres"],
              [/[A-Z]/.test(password), "Mayúscula"],
              [/[a-z]/.test(password), "Minúscula"],
              [/[0-9]/.test(password), "Número"],
              [/[^a-zA-Z0-9]/.test(password), "Símbolo"],
            ].map(([valid, text]) => (
              <span key={String(text)}>
                {valid ? "✓" : "○"} {text}
              </span>
            ))}
          </div>
          <PasswordInput
            label="Confirmar contraseña"
            {...form.register("confirm")}
            error={form.formState.errors.confirm?.message}
          />
          <Check
            {...form.register("terms")}
            label={
              <>
                Acepto los <Link href="/terminos">términos de demostración</Link>.
              </>
            }
          />
          <Check
            {...form.register("privacy")}
            label={
              <>
                Acepto el <Link href="/privacidad">aviso de privacidad demo</Link>.
              </>
            }
          />
          <Check {...form.register("marketing")} label="Autorizo novedades ficticias (opcional)." />
          {(form.formState.errors.terms || form.formState.errors.privacy) && (
            <p className="field-error">Aceptá los términos y la privacidad para continuar.</p>
          )}
          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
          <Button disabled={(!DEMO_ENABLED && !REAL_API_ENABLED) || form.formState.isSubmitting}>
            {REAL_API_ENABLED ? "Crear cuenta" : "Crear cuenta ficticia"}
          </Button>
          <Link className="text-link" href="/login">
            Ya tengo una cuenta de prueba
          </Link>
        </form>
      )}
    </AuthLayout>
  );
}
