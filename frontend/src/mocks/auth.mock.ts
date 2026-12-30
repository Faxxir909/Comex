import type { Profile } from "@/modules/demo/demo.types";
export const profiles: Profile[] = [
  {
    id: "student-1",
    name: "Alumno de demostración",
    email: "alumno@demo.example",
    phone: "",
    role: "ALUMNO",
    active: true,
    record: "DEMO-0001",
    courseIds: [],
    programId: "program-1",
  },
  {
    id: "admin-1",
    name: "Administración demo",
    email: "admin@demo.example",
    phone: "",
    role: "ADMIN",
    active: true,
    record: "",
    courseIds: [],
    programId: "",
  },
  {
    id: "teacher-1",
    name: "Docente de demostración",
    email: "docente@demo.example",
    phone: "",
    role: "DOCENTE",
    active: true,
    record: "",
    courseIds: ["fundamentos", "importaciones"],
    programId: "",
  },
  {
    id: "teacher-2",
    name: "Segundo docente ficticio",
    email: "docente2@demo.example",
    phone: "",
    role: "DOCENTE",
    active: true,
    record: "",
    courseIds: ["exportaciones"],
    programId: "",
  },
];
// Credenciales públicas EXCLUSIVAS del prototipo. Nunca representan seguridad real.
export const demoCredentials = [
  {
    profileId: "student-1",
    email: "alumno@demo.example",
    password: "AlumnoDemo123!",
    label: "Alumno",
  },
  {
    profileId: "admin-1",
    email: "admin@demo.example",
    password: "AdminDemo123!",
    label: "Administrador",
  },
  {
    profileId: "teacher-1",
    email: "docente@demo.example",
    password: "DocenteDemo123!",
    label: "Docente",
  },
];
