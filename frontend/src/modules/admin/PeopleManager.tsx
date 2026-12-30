"use client";
import { useState } from "react";
import { z } from "zod";
import type { Profile, Role } from "@/modules/demo/demo.types";
import { useDemo } from "@/modules/demo/demo.context";
import { useAuth } from "@/modules/auth/auth.context";
import { catalogService } from "@/services/catalog.service";
import { profileDetails, profileTabs } from "./profile-details";
import { DataTable } from "@/components/ui/DataTable";
import { Modal, ConfirmDialog } from "@/components/ui/Modal";
import { PageHeader, Button, Input, Select, Check } from "@/components/ui/primitives";
import { useAction, useToast } from "@/components/ui/Toast";
import { balance } from "@/modules/demo/demo.selectors";
import { money } from "@/utils/format";
const roles: Role[] = [
  "ALUMNO",
  "DOCENTE",
  "ADMIN",
  "SUPER_ADMIN",
  "DIRECTOR_ACADEMICO",
  "ADMINISTRATIVO",
  "SOPORTE",
];
export function PeopleManager({ kind = "students" }: { kind?: "students" | "teachers" | "users" }) {
  const { data } = useDemo();
  const { profile } = useAuth();
  const act = useAction();
  const toast = useToast();
  const [editing, setEditing] = useState<Profile | null>(null);
  const [detail, setDetail] = useState("");
  const [tab, setTab] = useState("General");
  const [confirm, setConfirm] = useState<Profile | null>(null);
  const [status, setStatus] = useState("Todos");
  if (!profile) return null;
  const rows = data.profiles.filter(
    (p) =>
      (kind === "users" || p.role === (kind === "teachers" ? "DOCENTE" : "ALUMNO")) &&
      (status === "Todos" || p.active === (status === "Activo")),
  );
  const person = data.profiles.find((p) => p.id === detail);
  const title =
    kind === "teachers" ? "Docentes" : kind === "users" ? "Usuarios y roles" : "Alumnos y legajos";
  const blank = (): Profile => ({
    id: crypto.randomUUID(),
    name: "",
    email: "",
    phone: "",
    role: kind === "teachers" ? "DOCENTE" : "ALUMNO",
    active: true,
    record: `DEMO-${data.profiles.length + 1}`,
    courseIds: [],
    programId: "",
  });
  return (
    <>
      <PageHeader
        eyebrow="COMUNIDAD EDUCATIVA / PERFILES FICTICIOS"
        title={title}
        description="Altas y cambios locales. No se crean credenciales ni invitaciones reales."
        action={<Button onClick={() => setEditing(blank())}>Nuevo perfil demo</Button>}
      />
      <Select label="Estado de perfil" value={status} onChange={(e) => setStatus(e.target.value)}>
        {["Todos", "Activo", "Inactivo"].map((s) => (
          <option key={s}>{s}</option>
        ))}
      </Select>
      <DataTable
        title={title}
        rows={rows}
        columns={[
          { label: "Nombre", value: (p) => p.name },
          { label: "Correo", value: (p) => p.email },
          { label: "Legajo / rol", value: (p) => p.record || p.role },
          {
            label: "Programa",
            value: (p) =>
              data.entries.find((e) => e.id === p.programId)?.title ?? "Individual / no aplica",
          },
          { label: "Estado", value: (p) => (p.active ? "Activo" : "Inactivo") },
          {
            label: "Estado financiero demo",
            value: (p) => (p.role === "ALUMNO" ? money(balance(data, p.id)) : "No aplica"),
          },
        ]}
        actions={(p) => (
          <>
            <Button
              variant="outline"
              onClick={() => {
                setDetail(p.id);
                setTab("General");
              }}
            >
              Detalle
            </Button>
            <Button variant="outline" onClick={() => setEditing(p)}>
              Editar
            </Button>
            <Button variant="outline" disabled={p.id === profile.id} onClick={() => setConfirm(p)}>
              {p.active ? "Desactivar" : "Activar"}
            </Button>
          </>
        )}
      />
      <Modal open={!!editing} onClose={() => setEditing(null)} title="Perfil de demostración">
        {editing && (
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (!z.email().safeParse(editing.email).success || editing.name.trim().length < 2) {
                toast("Revisá el nombre y el correo ficticios.");
                return;
              }
              act(() => {
                catalogService.saveProfile(editing);
                setEditing(null);
              });
            }}
          >
            <Input
              label="Nombre ficticio"
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              required
            />
            <Input
              label="Correo de prueba"
              type="email"
              value={editing.email}
              onChange={(e) => setEditing({ ...editing, email: e.target.value })}
              required
            />
            <Input
              label="Teléfono de prueba"
              value={editing.phone}
              onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
            />
            <Input
              label="Legajo ficticio"
              value={editing.record}
              onChange={(e) => setEditing({ ...editing, record: e.target.value })}
            />
            <Select
              label="Rol simulado"
              disabled={editing.id === profile.id || kind !== "users"}
              value={editing.role}
              onChange={(e) => setEditing({ ...editing, role: e.target.value as Role })}
            >
              {roles.map((role) => (
                <option key={role}>{role}</option>
              ))}
            </Select>
            <Select
              label="Programa"
              value={editing.programId}
              onChange={(e) => setEditing({ ...editing, programId: e.target.value })}
            >
              <option value="">Sin programa</option>
              {data.entries
                .filter((e) => e.kind === "program")
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
            </Select>
            {editing.role === "DOCENTE" && (
              <fieldset className="question-options">
                <legend>Materias asignadas en demo</legend>
                {data.courses.map((c) => (
                  <Check
                    key={c.id}
                    label={c.title}
                    checked={editing.courseIds.includes(c.id)}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        courseIds: e.target.checked
                          ? [...editing.courseIds, c.id]
                          : editing.courseIds.filter((id) => id !== c.id),
                      })
                    }
                  />
                ))}
              </fieldset>
            )}
            <p className="callout">
              Este alta solo agrega un perfil ficticio, sin contraseñas. Los accesos rápidos
              originales se conservan en el módulo de autenticación demo.
            </p>
            <Button>Guardar perfil ficticio</Button>
          </form>
        )}
      </Modal>
      <Modal open={!!person} onClose={() => setDetail("")} title={person?.name ?? "Perfil"}>
        {person && (
          <>
            <nav className="tabs" aria-label="Detalle del legajo">
              {profileTabs.map((t) => (
                <button
                  key={t}
                  aria-current={t === tab ? "page" : undefined}
                  onClick={() => setTab(t)}
                >
                  {t}
                </button>
              ))}
            </nav>
            <DataTable
              title={`Detalle · ${tab}`}
              rows={profileDetails(data, person, tab)}
              columns={[
                { label: "Registro", value: (r) => r.label },
                { label: "Información demo", value: (r) => r.value },
              ]}
              exportable={false}
            />
          </>
        )}
      </Modal>
      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title="Cambiar estado de perfil ficticio"
        description="Se modificará su disponibilidad en la navegación simulada. No afecta cuentas reales."
        onConfirm={() =>
          act(() => {
            if (confirm) catalogService.saveProfile({ ...confirm, active: !confirm.active });
          })
        }
      />
    </>
  );
}
