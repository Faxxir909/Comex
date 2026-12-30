"use client";
import type { LucideIcon } from "lucide-react";
export type DashboardMenuItem = { label: string; icon: LucideIcon; active?: boolean };

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, LogOut, Bell, Search, PanelLeftClose } from "lucide-react";
import { canVisit } from "@/modules/auth/permissions";
import { adminNavigation, studentNavigation, teacherNavigation } from "@/config/navigation";
import { useAuth } from "@/modules/auth/auth.context";
import { authService, destinations } from "@/modules/auth/auth.service";
import { useDemo } from "@/modules/demo/demo.context";
import { DEMO_ENABLED } from "@/modules/demo/demo.config";
import { Skeleton, EmptyState } from "@/components/ui/primitives";
type Area = "student" | "admin" | "teacher";
const roots = { student: "/autogestion", admin: "/admin", teacher: "/docentes" };
const allowed = {
  student: ["ALUMNO"],
  teacher: ["DOCENTE"],
  admin: ["ADMIN", "SUPER_ADMIN", "DIRECTOR_ACADEMICO", "ADMINISTRATIVO", "SOPORTE"],
};
export function DashboardShell({ area, children }: { area: Area; children: React.ReactNode }) {
  const { profile, ready, session } = useAuth();
  const { data, expiredSession } = useDemo();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState("");
  const root = roots[area];
  const login = area === "student" ? "/login" : `${root}/login`;
  const navigation =
    area === "student" ? studentNavigation : area === "admin" ? adminNavigation : teacherNavigation;
  const unread = data.notices.filter((n) => n.userId === profile?.id && !n.read).length;
  useEffect(() => {
    if (ready && !profile && DEMO_ENABLED) {
      router.replace(expiredSession ? `${login}?expired=1` : login);
    }
  }, [ready, profile, login, router, expiredSession]);
  useEffect(() => {
    if (!session) return;
    const timer = setTimeout(
      () => {
        authService.logout();
        router.replace(`${login}?expired=1`);
      },
      Math.max(0, session.expiresAt - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [session, login, router]);
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        document.querySelector<HTMLButtonElement>(".portal-menu-toggle")?.focus();
      }
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);
  if (!ready)
    return (
      <main id="contenido" className="site-width section">
        <Skeleton />
      </main>
    );
  if (!DEMO_ENABLED)
    return (
      <main id="contenido" className="site-width section">
        <EmptyState
          title="Demostración deshabilitada en producción"
          action={
            <Link href="/" className="button button-primary">
              Volver al sitio
            </Link>
          }
        />
      </main>
    );
  if (!profile)
    return (
      <main id="contenido" className="site-width section">
        <Skeleton />
        <Link href={login}>Ir al acceso de demostración</Link>
      </main>
    );
  if (!allowed[area].includes(profile.role))
    return (
      <main id="contenido" className="site-width section">
        <EmptyState
          title="403 · Este acceso corresponde a otro perfil"
          description="La navegación por rol es simulada y no reemplaza autorización del backend."
          action={
            <Link href={destinations[profile.role]} className="button button-primary">
              Ir a mi portal
            </Link>
          }
        />
      </main>
    );
  const title =
    navigation.find(([path]) => pathname === `${root}${path ? "/" + path : ""}`)?.[1] ?? "Detalle";
  return (
    <div
      className={`portal-shell ${open ? "sidebar-open" : ""} ${collapsed ? "sidebar-collapsed" : ""} ${data.settings.dark ? "theme-dark" : ""}`}
    >
      <aside className="portal-sidebar" id="portal-navigation">
        <Link className="brand" href="/">
          COMEX <small>ACADEMY</small>
        </Link>
        <p className="sidebar-eyebrow">
          {area === "student"
            ? "MI RECORRIDO"
            : area === "admin"
              ? "ADMINISTRACIÓN"
              : "PORTAL DOCENTE"}
        </p>
        <label className="sidebar-search">
          <Search size={15} />
          <input
            aria-label="Buscar sección"
            placeholder="Buscar sección…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <nav aria-label="Secciones del portal">
          {navigation
            .filter(
              ([path, label]) =>
                label.toLowerCase().includes(search.toLowerCase()) &&
                (area !== "admin" || canVisit(profile.role, path, data.permissions)),
            )
            .map(([path, label]) => (
              <Link
                key={path}
                aria-current={pathname === `${root}${path ? "/" + path : ""}` ? "page" : undefined}
                href={`${root}${path ? "/" + path : ""}`}
                onClick={() => setOpen(false)}
              >
                <span className="sidebar-dot" />
                {label}
              </Link>
            ))}
        </nav>
        <button
          className="sidebar-logout"
          onClick={() => {
            authService.logout();
            router.push(login);
          }}
        >
          <LogOut size={16} /> Cerrar sesión
        </button>
      </aside>
      {open && (
        <button
          className="sidebar-backdrop"
          aria-label="Cerrar navegación"
          onClick={() => setOpen(false)}
        />
      )}
      <div className="portal-main">
        <header className="portal-topbar">
          <button
            className="desktop-collapse"
            aria-label="Plegar o desplegar sidebar"
            onClick={() => setCollapsed(!collapsed)}
          >
            <PanelLeftClose size={20} />
          </button>
          <button
            className="portal-menu-toggle"
            aria-controls="portal-navigation"
            aria-expanded={open}
            aria-label={open ? "Cerrar navegación" : "Abrir navegación"}
            onClick={() => setOpen(!open)}
          >
            <Menu size={21} />
          </button>
          <nav aria-label="Ruta de navegación" className="breadcrumb">
            <Link href={root}>Inicio</Link>
            <span>/</span>
            <span>{title}</span>
          </nav>
          <div className="topbar-right">
            <Link
              className="notification-link"
              href={`${root}/notificaciones`}
              aria-label={`${unread} notificaciones sin leer`}
            >
              <Bell size={19} />
              {unread > 0 && <span>{unread}</span>}
            </Link>
            <details
              className="profile-menu"
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  const details = event.currentTarget;
                  details.open = false;
                  details.querySelector<HTMLElement>("summary")?.focus();
                }
              }}
            >
              <summary>
                <span className="avatar">{profile.name[0]}</span>
                <span>{profile.name}</span>
              </summary>
              <div>
                <Link href={`${root}/perfil`}>Mi perfil</Link>
                <Link href={`${root}/${area === "admin" ? "consultas" : "consultas"}`}>
                  Soporte
                </Link>
                <button
                  onClick={() => {
                    authService.logout();
                    router.push(login);
                  }}
                >
                  Cerrar sesión
                </button>
              </div>
            </details>
          </div>
        </header>
        <main id="contenido" className="portal-content">
          {children}
        </main>
      </div>
    </div>
  );
}
