"use client";
import { useDemo } from "@/modules/demo/demo.context";
import { demoStore } from "@/modules/demo/demo.store";
import { useAuth } from "@/modules/auth/auth.context";
import type { Role } from "@/modules/demo/demo.types";
import { permissionModules } from "@/modules/auth/permissions";
import { PageHeader } from "@/components/ui/primitives";
import { useAction } from "@/components/ui/Toast";
export function PermissionsView() {
  const { data } = useDemo();
  const { profile } = useAuth();
  const act = useAction();
  return (
    <>
      <PageHeader
        eyebrow="MATRIZ VISUAL / SIN SEGURIDAD REAL"
        title="Roles y permisos de demostración"
        description="Configura solo la navegación del prototipo. El backend deberá autorizar cada operación y recurso."
      />
      <div className="table-scroll">
        <table className="permissions-table">
          <caption>Permisos simulados por módulo</caption>
          <thead>
            <tr>
              <th>Rol</th>
              {permissionModules.map((m) => (
                <th key={m}>{m}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.entries(data.permissions).map(([role, modules]) => (
              <tr key={role}>
                <td>{role}</td>
                {permissionModules.map((module) => (
                  <td key={module}>
                    <input
                      type="checkbox"
                      aria-label={`${role}: ${module}`}
                      checked={modules.includes("all") || modules.includes(module)}
                      disabled={
                        role === profile?.role ||
                        role === "SUPER_ADMIN" ||
                        ["ALUMNO", "DOCENTE"].includes(role)
                      }
                      onChange={(e) =>
                        act(() =>
                          demoStore.update((state) => {
                            const base = modules.includes("all") ? permissionModules : modules;
                            state.permissions[role as Role] = e.target.checked
                              ? [...new Set([...base, module])]
                              : base.filter((m) => m !== module);
                          }, "Permisos de navegación ficticios modificados"),
                        )
                      }
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="callout">
        No podés modificar los permisos de tu propio rol desde esta vista. Los alumnos no tienen
        acceso a esta interfaz.
      </p>
    </>
  );
}
