"use client";
import dynamic from "next/dynamic";
import { useAuth } from "@/modules/auth/auth.context";
import { useDemo } from "@/modules/demo/demo.context";
const AcademicOverview = dynamic(() =>
  import("@/modules/academics/AcademicOverview").then((m) => m.AcademicOverview),
);
const EnrollmentsView = dynamic(() =>
  import("@/modules/enrollments/EnrollmentsView").then((m) => m.EnrollmentsView),
);
const Classroom = dynamic(() => import("@/modules/learning/Classroom").then((m) => m.Classroom));
const Calendar = dynamic(() =>
  import("@/modules/academics/AcademicCalendar").then((m) => m.AcademicCalendar),
);
const Assessments = dynamic(() =>
  import("@/modules/learning/AssessmentsView").then((m) => m.AssessmentsView),
);
const Assignments = dynamic(() =>
  import("@/modules/learning/AssignmentsView").then((m) => m.AssignmentsView),
);
const Grades = dynamic(() => import("@/modules/academics/GradesView").then((m) => m.GradesView));
const Resources = dynamic(() =>
  import("@/modules/learning/ResourceLibrary").then((m) => m.ResourceLibrary),
);
const Payments = dynamic(() =>
  import("@/modules/payments/PaymentsView").then((m) => m.PaymentsView),
);
const Certificates = dynamic(() =>
  import("@/modules/certificates/CertificatesView").then((m) => m.CertificatesView),
);
const Tickets = dynamic(() => import("@/modules/tickets/TicketsView").then((m) => m.TicketsView));
const Notices = dynamic(() =>
  import("@/modules/notifications/NotificationsView").then((m) => m.NotificationsView),
);
const Profile = dynamic(() => import("@/modules/auth/ProfileView").then((m) => m.ProfileView));
const Lab = dynamic(() => import("@/modules/lab/LabWorkbench").then((m) => m.LabWorkbench));
export function StudentRouter({
  section,
  initialCourse = "",
}: {
  section: string;
  initialCourse?: string;
}) {
  const { profile } = useAuth();
  const { data } = useDemo();
  switch (section) {
    case "formacion":
      return <AcademicOverview mode="formation" />;
    case "materias":
      return <AcademicOverview mode="subjects" />;
    case "inscripciones":
      return <EnrollmentsView initialCourse={initialCourse} />;
    case "aula":
      return <Classroom initialCourse={initialCourse} />;
    case "calendario":
      return <Calendar />;
    case "evaluaciones":
      return <Assessments />;
    case "trabajos-practicos":
      return <Assignments />;
    case "calificaciones":
      return <Grades />;
    case "historial":
      return <Grades history />;
    case "biblioteca":
      return (
        <>
          <h1>Biblioteca digital</h1>
          <Resources
            courseIds={data.enrollments
              .filter((e) => e.studentId === profile?.id && e.status !== "Cancelada")
              .map((e) => e.courseId)}
          />
        </>
      );
    case "cuenta":
      return <Payments title="Estado de cuenta" />;
    case "pagos":
      return <Payments />;
    case "certificados":
      return <Certificates />;
    case "consultas":
      return <Tickets />;
    case "notificaciones":
      return <Notices />;
    case "perfil":
      return <Profile />;
    case "configuracion":
      return <Profile settings />;
    case "lab":
      return <Lab />;
    default:
      return null;
  }
}
