"use client";
import { useState } from "react";
import { z } from "zod";
import { useDemo } from "@/modules/demo/demo.context";
import { demoStore } from "@/modules/demo/demo.store";
import { useAuth } from "@/modules/auth/auth.context";
import { catalogService } from "@/services/catalog.service";
import { PageHeader, Button, Input, Check } from "@/components/ui/primitives";
import { ConfirmDialog } from "@/components/ui/Modal";
import { useAction, useToast } from "@/components/ui/Toast";
const schema = z.object({
  name: z.string().trim().min(2),
  email: z.email(),
  phone: z.string().max(30),
});
export function ProfileView({ settings = false }: { settings?: boolean }) {
  const { data } = useDemo();
  const { profile } = useAuth();
  const act = useAction();
  const toast = useToast();
  const [reset, setReset] = useState(false);
  if (!profile) return null;
  return (
    <>
      <PageHeader
        eyebrow="CUENTA DE DEMOSTRACIÓN"
        title={settings ? "Configuración y preferencias" : "Mi perfil"}
        description="Solo información ficticia. La edición no permite cambiar tu rol."
      />
      {!settings && (
        <section className="card">
          <div className="profile-heading">
            <span className="avatar">{profile.name[0]}</span>
            <div>
              <h2>{profile.name}</h2>
              <p>{profile.record || profile.role} · Perfil ficticio</p>
            </div>
          </div>
          <form
            className="form-stack"
            key={profile.id + profile.name}
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              const values = schema.safeParse({
                name: form.get("name"),
                email: form.get("email"),
                phone: form.get("phone"),
              });
              if (!values.success) {
                toast("Revisá el nombre, el correo y el teléfono de prueba.");
                return;
              }
              act(
                () => catalogService.saveProfile({ ...profile, ...values.data }),
                "Perfil ficticio actualizado en todos los portales.",
              );
            }}
          >
            <Input label="Nombre ficticio" name="name" defaultValue={profile.name} required />
            <Input
              label="Correo ficticio"
              name="email"
              type="email"
              defaultValue={profile.email}
              required
            />
            <Input label="Teléfono ficticio" name="phone" defaultValue={profile.phone} />
            <Input
              label="Foto de ejemplo (solo selección local)"
              type="file"
              accept="image/*"
              onChange={(e) =>
                toast(
                  e.target.files?.[0]
                    ? "Foto seleccionada solo como ejemplo. No se subió ni guardó su contenido."
                    : "No se seleccionó una foto.",
                )
              }
            />
            <Button>Guardar perfil de demostración</Button>
          </form>
          <p className="subtle">
            Las credenciales públicas de acceso se conservan en el módulo demo. La recuperación de
            contraseña es una simulación sin emails.
          </p>
        </section>
      )}
      <section className="card section">
        <h2>Preferencias del prototipo</h2>
        <div className="settings-list">
          <Check
            label="Modo oscuro de los portales"
            checked={data.settings.dark}
            onChange={(e) =>
              act(() =>
                demoStore.update((state) => {
                  state.settings.dark = e.target.checked;
                }, "Tema visual actualizado"),
              )
            }
          />
          <Check
            label="Recordatorios por correo (solo preferencia; no se envían)"
            checked={data.settings.emailNotices}
            onChange={(e) =>
              act(() =>
                demoStore.update((state) => {
                  state.settings.emailNotices = e.target.checked;
                }, "Preferencia de avisos guardada"),
              )
            }
          />
          <p>
            Las sesiones ficticias vencen a las 8 horas. No hay tokens ni contraseñas reales
            persistidos.
          </p>
          <Button variant="danger" onClick={() => setReset(true)}>
            Restablecer todos los datos de demostración
          </Button>
        </div>
      </section>
      <ConfirmDialog
        open={reset}
        onClose={() => setReset(false)}
        title="Restablecer datos ficticios"
        description="Se recuperarán los registros iniciales y se cerrará la sesión demo. Los cambios locales de todos los perfiles se perderán."
        onConfirm={() => demoStore.reset()}
      />
    </>
  );
}
