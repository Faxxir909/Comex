"use client";
import dynamic from "next/dynamic";
import { useAuth } from "@/modules/auth/auth.context";
import { useDemo } from "@/modules/demo/demo.context";
import { canVisit } from "@/modules/auth/permissions";
import { EmptyState } from "@/components/ui/primitives";
const Courses = dynamic(() => import("./CoursesManager").then((m) => m.CoursesManager));
const People = dynamic(() => import("./PeopleManager").then((m) => m.PeopleManager));
const Academic = dynamic(() => import("./AcademicManager").then((m) => m.AcademicManager));
const Enrollments = dynamic(() => import("./EnrollmentManager").then((m) => m.EnrollmentManager));
const Payments = dynamic(() =>
  import("@/modules/payments/PaymentsView").then((m) => m.PaymentsView),
);
const Grades = dynamic(() => import("@/modules/teachers/GradeManager").then((m) => m.GradeManager));
const Content = dynamic(() => import("./ContentManager").then((m) => m.ContentManager));
const Leads = dynamic(() => import("./ContentManager").then((m) => m.LeadsView));
const Tickets = dynamic(() => import("@/modules/tickets/TicketsView").then((m) => m.TicketsView));
const Notices = dynamic(() =>
  import("@/modules/notifications/NotificationsView").then((m) => m.NotificationsView),
);
const Profile = dynamic(() => import("@/modules/auth/ProfileView").then((m) => m.ProfileView));
const Permissions = dynamic(() => import("./PermissionsView").then((m) => m.PermissionsView));
const Audit = dynamic(() => import("./SystemViews").then((m) => m.AuditView));
const Integrations = dynamic(() => import("./SystemViews").then((m) => m.IntegrationsView));
const Calendar = dynamic(() =>
  import("@/modules/academics/AcademicCalendar").then((m) => m.AcademicCalendar),
);
const Lab = dynamic(() => import("@/modules/lab/LabWorkbench").then((m) => m.LabWorkbench));
const Charts = dynamic(() => import("./OverviewCharts").then((m) => m.OverviewCharts));
export function AdminRouter({ section }: { section: string }) {
  const { data } = useDemo();
  const { profile } = useAuth();
  if (!profile) return null;
  if (!canVisit(profile.role, section, data.permissions))
    return (
      <EmptyState
        title="403 · Sección fuera de tus permisos simulados"
        description="La autorización definitiva se implementará en el backend."
      />
    );
  switch (section) {
    case "cursos":
      return <Courses />;
    case "alumnos":
    case "legajos":
      return <People />;
    case "docentes":
      return <People kind="teachers" />;
    case "usuarios":
      return <People kind="users" />;
    case "programas":
    case "planes":
      return <Academic kind="program" />;
    case "materias":
      return <Academic kind="subject" />;
    case "comisiones":
      return <Academic kind="commission" />;
    case "empresas":
      return <Academic kind="company" />;
    case "recursos":
      return <Academic kind="resource" />;
    case "evaluaciones":
      return <Academic kind="assessment" />;
    case "calificaciones":
      return <Grades />;
    case "inscripciones":
      return <Enrollments />;
    case "ventas":
    case "pagos":
    case "cuentas":
    case "cuotas":
    case "reembolsos":
      return (
        <Payments
          admin
          title={
            {
              ventas: "Ventas ficticias",
              pagos: "Pagos de demostración",
              cuentas: "Cuentas corrientes ficticias",
              cuotas: "Cuotas conceptuales demo",
              reembolsos: "Reembolsos simulados",
            }[section]
          }
        />
      );
    case "reportes":
      return (
        <>
          <h1>Reportes del entorno de demostración</h1>
          <Charts />
          <Payments admin title="Exportación financiera ficticia" />
        </>
      );
    case "contenidos":
      return <Content />;
    case "intereses":
      return <Leads />;
    case "consultas":
      return <Tickets staff />;
    case "notificaciones":
      return <Notices />;
    case "perfil":
      return <Profile />;
    case "configuracion":
      return <Profile settings />;
    case "permisos":
      return <Permissions />;
    case "auditoria":
      return <Audit />;
    case "integraciones":
      return <Integrations />;
    case "calendario":
      return <Calendar />;
    case "lab":
      return <Lab />;
    default:
      return null;
  }
}
