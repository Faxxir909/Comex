"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useDemo } from "@/modules/demo/demo.context";
import { demoCredentials } from "@/mocks/auth.mock";
import { DEMO_ENABLED, REAL_API_ENABLED } from "@/modules/demo/demo.config";
import { loginSchema } from "./auth.schema";
import { authService, destinations } from "./auth.service";
import { Input, Check, Button } from "@/components/ui/primitives";
import { AuthLayout } from "./AuthLayout";
import { PasswordInput } from "./PasswordInput";
import { apiClient, ApiClientError } from "@/services/api.client";
type Values = z.infer<typeof loginSchema>;
const titles = {
  ALUMNO: "Ingresá a tu autogestión",
  ADMIN: "Acceso administrativo",
  DOCENTE: "Portal docente",
};
export function LoginForm({
  role,
  expired = false,
}: {
  role: "ALUMNO" | "ADMIN" | "DOCENTE";
  expired?: boolean;
}) {
  const router = useRouter();
  const { data } = useDemo();
  const [error, setError] = useState("");
  const [factor, setFactor] = useState(false);
  const form = useForm<Values>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: false },
  });
  const submit = form.handleSubmit(async (values) => {
    setError("");
    if (REAL_API_ENABLED) {
      if (role !== "ALUMNO") {
        setError("Este portal requiere invitación y MFA reales. El acceso aún no está habilitado.");
        return;
      }
      try {
        const result = await apiClient.login(values.email, values.password);
        if (!result.data.roles.includes("ALUMNO")) {
          setError("Usá el acceso correspondiente a tu perfil.");
          return;
        }
        router.push("/autogestion");
      } catch (e) {
        setError(e instanceof ApiClientError ? e.message : "No se pudo iniciar la sesión.");
      }
      return;
    }
    try {
      const profile = authService.validate(values.email, values.password, role);
      if (role === "ADMIN" && !factor) {
        setFactor(true);
        return;
      }
      authService.login(profile.id, values.remember);
      router.push(destinations[profile.role]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo iniciar la demostración.");
    }
  });
  return (
    <AuthLayout
      title={titles[role]}
      description={
        REAL_API_ENABLED
          ? "Acceso real a COMEX Academy. Las credenciales se validan en el servidor."
          : "Usá un perfil ficticio. Este acceso no es una medida de seguridad real."
      }
    >
      {!DEMO_ENABLED ? (
        <p className="callout">
          El modo demostración está completamente deshabilitado en producción. Ejecutá npm run dev
          para probarlo localmente.
        </p>
      ) : (
        <>
          {expired && (
            <p className="callout">La sesión de demostración expiró. Volvé a ingresar.</p>
          )}
          <form className="form-stack" onSubmit={submit}>
            <Input
              label="Correo electrónico"
              type="email"
              autoComplete="username"
              {...form.register("email")}
              error={form.formState.errors.email?.message}
            />
            <PasswordInput
              label="Contraseña"
              autoComplete="current-password"
              {...form.register("password")}
              error={form.formState.errors.password?.message}
            />
            <Check
              label={
                REAL_API_ENABLED
                  ? "Mantener sesión iniciada"
                  : "Recordar perfil de demostración por 8 horas"
              }
              {...form.register("remember")}
            />
            {factor && !REAL_API_ENABLED && (
              <label className="field">
                Código de segundo factor de demostración
                <input
                  required
                  pattern="000000"
                  title="Usá 000000; no es MFA real"
                  inputMode="numeric"
                  placeholder="000000"
                />
                <small>
                  Maqueta de doble factor: usá 000000. Sin validación de seguridad real.
                </small>
              </label>
            )}
            {error && (
              <p role="alert" className="field-error">
                {error}
              </p>
            )}
            <Button disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting
                ? "Ingresando…"
                : factor && !REAL_API_ENABLED
                  ? "Confirmar acceso demo"
                  : REAL_API_ENABLED
                    ? "Iniciar sesión"
                    : "Iniciar sesión de demostración"}
            </Button>
          </form>
          <div className="auth-links">
            <Link href="/recuperar-password">¿Olvidaste tu contraseña?</Link>
            {role === "ALUMNO" && (
              <Link href="/registro">
                {REAL_API_ENABLED ? "Crear una cuenta" : "Crear una cuenta ficticia"}
              </Link>
            )}
          </div>
          {!REAL_API_ENABLED && (
            <div className="quick-profiles">
              <span className="eyebrow">COMPLETAR PERFIL DE PRUEBA</span>
              {demoCredentials
                .filter((c) =>
                  c.profileId.startsWith(
                    role === "ALUMNO" ? "student" : role === "ADMIN" ? "admin" : "teacher",
                  ),
                )
                .map((c) => (
                  <Button
                    key={c.profileId}
                    variant="outline"
                    onClick={() => {
                      form.setValue(
                        "email",
                        data.profiles.find((p) => p.id === c.profileId)?.email ?? c.email,
                      );
                      form.setValue("password", c.password);
                    }}
                  >
                    Usar perfil {c.label.toLowerCase()} demo
                  </Button>
                ))}
            </div>
          )}
        </>
      )}
      <nav className="auth-links" aria-label="Otros accesos">
        <Link href="/login">Alumno</Link>
        <Link href="/docentes/login">Docente</Link>
        <Link href="/admin/login">Administrador</Link>
      </nav>
    </AuthLayout>
  );
}
