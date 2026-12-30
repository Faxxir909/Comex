"use client";
import dynamic from "next/dynamic";
const Subjects = dynamic(() => import("./TeacherSubjects").then((m) => m.TeacherSubjects));
const Students = dynamic(() => import("./TeacherSubjects").then((m) => m.AssignedStudents));
const Classes = dynamic(() => import("./ClassesManager").then((m) => m.ClassesManager));
const Grades = dynamic(() => import("./GradeManager").then((m) => m.GradeManager));
const Assignments = dynamic(() => import("./AssignmentReview").then((m) => m.AssignmentReview));
const Academic = dynamic(() =>
  import("@/modules/admin/AcademicManager").then((m) => m.AcademicManager),
);
const Calendar = dynamic(() =>
  import("@/modules/academics/AcademicCalendar").then((m) => m.AcademicCalendar),
);
const Tickets = dynamic(() => import("@/modules/tickets/TicketsView").then((m) => m.TicketsView));
const Notices = dynamic(() =>
  import("@/modules/notifications/NotificationsView").then((m) => m.NotificationsView),
);
const Profile = dynamic(() => import("@/modules/auth/ProfileView").then((m) => m.ProfileView));
export function TeacherRouter({ section }: { section: string }) {
  switch (section) {
    case "materias":
      return <Subjects />;
    case "alumnos":
      return <Students />;
    case "clases":
      return <Classes />;
    case "calificaciones":
      return <Grades teacher />;
    case "trabajos-practicos":
      return <Assignments />;
    case "comisiones":
      return <Academic kind="commission" teacher />;
    case "materiales":
      return <Academic kind="resource" teacher />;
    case "evaluaciones":
      return <Academic kind="assessment" teacher />;
    case "calendario":
      return <Calendar />;
    case "consultas":
      return <Tickets staff teacher />;
    case "notificaciones":
      return <Notices />;
    case "perfil":
      return <Profile />;
    default:
      return null;
  }
}
