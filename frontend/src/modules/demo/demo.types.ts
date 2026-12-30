export type Role =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "DIRECTOR_ACADEMICO"
  | "ADMINISTRATIVO"
  | "DOCENTE"
  | "ALUMNO"
  | "SOPORTE";
export type Profile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  active: boolean;
  record: string;
  courseIds: string[];
  programId: string;
};
export type CourseStatus = "Borrador" | "Próximamente" | "Publicado" | "Sin cupos" | "Archivado";
export type Course = {
  id: string;
  title: string;
  slug: string;
  category: string;
  level: string;
  modality: string;
  weeks: number;
  priceCents: number;
  status: CourseStatus;
  summary: string;
  objectives: string;
  requirements: string;
  competencies: string;
  audience: string;
  syllabus: string[];
  teacherId: string;
  commissionId: string;
  cover: "globe" | "ship" | "boxes";
  hours: number;
};
export type Enrollment = {
  id: string;
  studentId: string;
  courseId: string;
  commissionId: string;
  createdAt: string;
  status: "Pendiente" | "Reservada" | "Confirmada" | "Activa" | "Finalizada" | "Cancelada";
  completedLessons: string[];
};
export type Lesson = {
  id: string;
  courseId: string;
  title: string;
  module: string;
  description: string;
  transcript: string;
  published: boolean;
  scheduledAt: string;
};
export type Grade = {
  id: string;
  studentId: string;
  courseId: string;
  title: string;
  score: number;
  feedback: string;
  createdAt: string;
  published: boolean;
};
export type Payment = {
  id: string;
  studentId: string;
  courseId: string;
  amountCents: number;
  dueAt: string;
  paidAt: string;
  status: "Pendiente" | "Aprobado" | "Reembolsado";
  method: string;
  receipt: string;
  reconciled: boolean;
};
export type TicketMessage = { authorId: string; text: string; createdAt: string };
export type Ticket = {
  id: string;
  studentId: string;
  courseId: string;
  category: string;
  subject: string;
  status: "Abierto" | "En revisión" | "En proceso" | "Respondido" | "Cerrado";
  priority: string;
  responsibleId: string;
  messages: TicketMessage[];
  attachment: string;
  createdAt: string;
};
export type Notice = {
  id: string;
  userId: string;
  title: string;
  type: string;
  read: boolean;
  createdAt: string;
};
export type Certificate = {
  id: string;
  studentId: string;
  courseId: string;
  createdAt: string;
  revoked: boolean;
};
export type Submission = {
  id: string;
  studentId: string;
  courseId: string;
  title: string;
  description?: string;
  dueAt?: string;
  filename: string;
  bytes: number;
  createdAt: string;
  feedback: string;
  status: "Pendiente" | "Entregado" | "Corregido";
};
export type CalendarEvent = {
  id: string;
  courseId: string;
  title: string;
  type: string;
  startsAt: string;
  description: string;
};
export type CatalogEntry = {
  id: string;
  kind: "program" | "subject" | "commission" | "company" | "resource" | "assessment";
  title: string;
  description: string;
  courseId: string;
  teacherId: string;
  code: string;
  modality: string;
  capacity: number;
  startsAt: string;
  endsAt: string;
  status: string;
  format: string;
};
export type LabAttempt = {
  id: string;
  userId: string;
  exercise: string;
  result: string;
  createdAt: string;
};
export type Lead = {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  marketing: boolean;
  createdAt: string;
};
export type Settings = {
  headline: string;
  description: string;
  about: string;
  faq: string;
  contact: string;
  banner: string;
  emailNotices: boolean;
  dark: boolean;
  featuredCourseIds?: string[];
  lineDescriptions?: Record<string, string>;
};
export type AuditEntry = { id: string; actorId: string; action: string; createdAt: string };
export type DemoState = {
  version: 1;
  profiles: Profile[];
  courses: Course[];
  enrollments: Enrollment[];
  lessons: Lesson[];
  grades: Grade[];
  payments: Payment[];
  tickets: Ticket[];
  notices: Notice[];
  certificates: Certificate[];
  submissions: Submission[];
  events: CalendarEvent[];
  entries: CatalogEntry[];
  lab: LabAttempt[];
  leads: Lead[];
  audit: AuditEntry[];
  settings: Settings;
  permissions: Record<Role, string[]>;
};
export type DemoSession = { profileId: string; expiresAt: number } | null;
