"use client";
import { useState } from "react";
import Link from "next/link";
import { z } from "zod";
import { AuthLayout } from "./AuthLayout";
import { PasswordInput } from "./PasswordInput";
import { authService } from "./auth.service";
import { passwordSchema } from "./auth.schema";
import { Input, Button } from "@/components/ui/primitives";
import { DEMO_ENABLED, REAL_API_ENABLED } from "@/modules/demo/demo.config";
import { apiClient, ApiClientError } from "@/services/api.client";
export function RecoveryPage({
  mode,
  email = "alumno@demo.example",
  expired = false,
}: {
  mode: "request" | "reset" | "verify";
  email?: string;
  expired?: boolean;
}) {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [address, setAddress] = useState(email);
  const [verified, setVerified] = useState(false);
  const title = expired
    ? "El enlace demo venció."
    : mode === "verify"
      ? "Verificá tu correo ficticio."
      : mode === "reset"
        ? "Elegí una nueva clave de prueba."
        : "Recuperá tu acceso demo.";
  return (
    <AuthLayout
      title={title}
      description="Este circuito no envía mensajes ni modifica credenciales reales."
    >
      {expired ? (
        <>
          <p className="callout">Solicitá un nuevo enlace de demostración.</p>
          <Link className="button button-primary" href="/recuperar-password">
            Volver a solicitar
          </Link>
        </>
      ) : mode === "verify" ? (
        <>
          <p className={verified ? "success" : "callout"} role="status">
            {verified
              ? "Correo verificado de forma simulada."
              : "La verificación es exclusivamente visual. No se envió un correo."}
          </p>
          <div className="actions">
            <Button disabled={!DEMO_ENABLED} onClick={() => setVerified(true)}>
              Simular verificación
            </Button>
            <Button
              variant="outline"
              disabled={!DEMO_ENABLED}
              onClick={() => {
                setSent(true);
                setVerified(false);
              }}
            >
              Simular reenvío
            </Button>
          </div>
          {sent && <p role="status">Solicitud de reenvío simulada, sin correo real.</p>}
          <Link href="/login" className="text-link">
            Volver al acceso →
          </Link>
        </>
      ) : sent ? (
        <>
          <p className="success" role="status">
            {mode === "reset"
              ? "Contraseña de prueba modificada solo en memoria. Se restablece al recargar."
              : "Solicitud simulada registrada. No se envió ningún correo."}
          </p>
          {mode === "request" ? (
            <div className="actions">
              <Link
                className="button button-primary"
                href={`/restablecer-password?email=${encodeURIComponent(address)}&token=demo-valid`}
              >
                Abrir enlace de prueba
              </Link>
              <Link href="/restablecer-password?token=demo-expired" className="text-link">
                Probar enlace vencido
              </Link>
            </div>
          ) : (
            <Link className="button button-primary" href="/login">
              Iniciar sesión demo
            </Link>
          )}
        </>
      ) : (
        <form
          className="form-stack"
          onSubmit={async (e) => {
            e.preventDefault();
            setError("");
            const form = new FormData(e.currentTarget);
            if (mode === "request") {
              if (!z.email().safeParse(address).success) {
                setError("Revisá el formato del correo ficticio.");
                return;
              }
              if (REAL_API_ENABLED) {
                try {
                  await apiClient.forgotPassword(address);
                  setSent(true);
                } catch (error) {
                  setError(
                    error instanceof ApiClientError
                      ? error.message
                      : "No pudimos procesar la solicitud.",
                  );
                }
              } else {
                setSent(true);
              }
            } else {
              const password = String(form.get("password"));
              const parsed = passwordSchema.safeParse(password);
              if (!parsed.success) {
                setError(parsed.error.issues[0].message);
                return;
              }
              if (password !== form.get("confirm")) {
                setError("Las claves no coinciden.");
                return;
              }
              if (REAL_API_ENABLED) {
                const token = new URLSearchParams(window.location.search).get("token");
                if (!token) {
                  setError("El enlace no contiene un token válido.");
                  return;
                }
                try {
                  await apiClient.resetPassword(token, password);
                  setSent(true);
                } catch (error) {
                  setError(
                    error instanceof ApiClientError
                      ? error.message
                      : "No pudimos restablecer la contraseña.",
                  );
                }
              } else {
                authService.reset(address, password);
                setSent(true);
              }
            }
          }}
        >
          {mode === "request" ? (
            <Input
              label="Correo ficticio"
              type="email"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          ) : (
            <>
              <PasswordInput label="Nueva contraseña de prueba" name="password" required />
              <PasswordInput label="Confirmación" name="confirm" required />
            </>
          )}
          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
          <Button disabled={!DEMO_ENABLED}>
            {mode === "request" ? "Simular solicitud" : "Simular restablecimiento"}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
