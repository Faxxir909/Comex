import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { demoStore } from "../src/modules/demo/demo.store";
import { authService } from "../src/modules/auth/auth.service";
import { studentService } from "../src/services/student.service";
import { catalogService } from "../src/services/catalog.service";
import { academicProgress, balance, academicSummary } from "../src/modules/demo/demo.selectors";
import { canVisit } from "../src/modules/auth/permissions";
import { isAssessmentAvailable, weekStartKey } from "../src/utils/academics";
class MemoryStorage {
  private values = new Map<string, string>();
  getItem(key: string) {
    return this.values.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.values.set(key, value);
  }
  removeItem(key: string) {
    this.values.delete(key);
  }
  clear() {
    this.values.clear();
  }
  key(index: number) {
    return [...this.values.keys()][index] ?? null;
  }
  get length() {
    return this.values.size;
  }
}
Object.defineProperty(globalThis, "localStorage", { value: new MemoryStorage() });
Object.defineProperty(globalThis, "sessionStorage", { value: new MemoryStorage() });
beforeEach(() => {
  demoStore.hydrate();
  demoStore.reset();
});
test("tres perfiles demo y rechazo de rol incorrecto", () => {
  assert.equal(
    authService.validate("alumno@demo.example", "AlumnoDemo123!", "ALUMNO").id,
    "student-1",
  );
  assert.equal(authService.validate("admin@demo.example", "AdminDemo123!", "ADMIN").id, "admin-1");
  assert.equal(
    authService.validate("docente@demo.example", "DocenteDemo123!", "DOCENTE").id,
    "teacher-1",
  );
  assert.throws(() => authService.validate("alumno@demo.example", "incorrecta", "ALUMNO"));
  assert.throws(() => authService.validate("alumno@demo.example", "AlumnoDemo123!", "ADMIN"));
});
test("la sesión persistida no contiene contraseñas", () => {
  authService.login("student-1", true);
  assert.equal(demoStore.snapshot().session?.profileId, "student-1");
  const stored = Array.from({ length: localStorage.length }, (_, i) =>
    localStorage.getItem(localStorage.key(i)!),
  ).join("");
  assert.ok(!stored.includes("AlumnoDemo123!"));
  authService.logout();
  assert.equal(demoStore.snapshot().session, null);
});
test("la sesión demo vence dentro de ocho horas y se puede cerrar", () => {
  const before = Date.now();
  authService.login("student-1", false);
  const session = demoStore.snapshot().session!;
  assert.ok(session.expiresAt > before);
  assert.ok(session.expiresAt <= before + 8 * 60 * 60 * 1000 + 100);
  authService.logout();
  assert.equal(demoStore.snapshot().session, null);
});
test("reserva, duplicados, pago e inscripción comparten estado", () => {
  studentService.enroll("student-1", "exportaciones", "commission-3");
  assert.throws(() => studentService.enroll("student-1", "exportaciones", "commission-3"));
  let state = demoStore.snapshot().data;
  assert.equal(state.enrollments.find((e) => e.courseId === "exportaciones")?.status, "Reservada");
  const payment = state.payments.find((p) => p.courseId === "exportaciones")!;
  studentService.pay(payment.id);
  state = demoStore.snapshot().data;
  assert.equal(state.payments.find((p) => p.id === payment.id)?.status, "Aprobado");
  assert.equal(state.enrollments.find((e) => e.courseId === "exportaciones")?.status, "Confirmada");
  assert.equal(balance(state, "student-1"), 12000000);
  assert.throws(() => studentService.pay(payment.id));
});
test("cupos y correlación de comisión se validan", () => {
  assert.throws(() => studentService.enroll("student-1", "exportaciones", "commission-1"));
  demoStore.update((state) => {
    state.entries.find((e) => e.id === "commission-3")!.capacity = 0;
  }, "Test cupos");
  assert.throws(() => studentService.enroll("student-1", "exportaciones", "commission-3"));
});
test("reembolso ficticio cancela inscripción y revoca muestra", () => {
  studentService.refund("payment-2");
  const state = demoStore.snapshot().data;
  assert.equal(state.enrollments.find((e) => e.id === "enrollment-2")?.status, "Cancelada");
  assert.equal(state.certificates[0].revoked, true);
});
test("cambios de catálogo reflejados y slug único", () => {
  const course = demoStore.snapshot().data.courses[0];
  catalogService.saveCourse({ ...course, title: "Título de prueba", status: "Archivado" });
  assert.equal(demoStore.snapshot().data.courses[0].title, "Título de prueba");
  assert.ok(
    !demoStore
      .snapshot()
      .data.courses.filter((c) => c.status === "Publicado")
      .some((c) => c.id === course.id),
  );
  assert.throws(() => catalogService.saveCourse({ ...course, id: "duplicate" }));
});
test("clase completa actualiza avance, sin duplicar", () => {
  studentService.completeLesson("student-1", "fundamentos-2");
  studentService.completeLesson("student-1", "fundamentos-2");
  const state = demoStore.snapshot().data;
  assert.equal(state.enrollments[0].completedLessons.length, 2);
  assert.equal(academicProgress(state, "student-1"), 83);
});
test("nota docente y notificación aparecen al alumno", () => {
  catalogService.saveGrade({
    id: "grade-test",
    studentId: "student-1",
    courseId: "fundamentos",
    title: "Prueba docente",
    score: 7,
    feedback: "Ejemplo",
    createdAt: new Date().toISOString(),
    published: true,
  });
  const state = demoStore.snapshot().data;
  assert.equal(state.grades.find((g) => g.id === "grade-test")?.score, 7);
  assert.ok(state.notices.some((n) => n.userId === "student-1" && n.type === "Calificación"));
});
test("respuesta administrativa visible en ticket del alumno", () => {
  studentService.reply("ticket-1", "admin-1", "Respuesta ficticia compartida");
  const ticket = demoStore.snapshot().data.tickets[0];
  assert.equal(ticket.status, "Respondido");
  assert.equal(ticket.messages.at(-1)?.text, "Respuesta ficticia compartida");
});
test("permisos visuales y restablecimiento de datos", () => {
  assert.equal(canVisit("ALUMNO", "usuarios", demoStore.snapshot().data.permissions), false);
  assert.equal(canVisit("ADMIN", "usuarios", demoStore.snapshot().data.permissions), true);
  demoStore.reset();
  assert.equal(demoStore.snapshot().data.enrollments.length, 2);
  assert.equal(demoStore.snapshot().session, null);
});

test("registro ficticio y recuperación permanecen en memoria", () => {
  const input = {
    name: "Persona",
    surname: "Ficticia",
    email: "registro@demo.example",
    phone: "",
    password: "RegistroDemo123!",
  };
  const id = authService.register(input);
  assert.equal(authService.validate(input.email, input.password, "ALUMNO").id, id);
  assert.throws(() => authService.register(input));
  authService.reset(input.email, "ReinicioDemo123!");
  assert.throws(() => authService.validate(input.email, input.password, "ALUMNO"));
  assert.equal(authService.validate(input.email, "ReinicioDemo123!", "ALUMNO").id, id);
  const stored = localStorage.getItem("comex.frontend.demo.v1")!;
  assert.ok(!stored.includes(input.password));
  assert.ok(!stored.includes("ReinicioDemo123!"));
});

test("el resumen académico ignora borradores y notas repetidas", () => {
  const state = structuredClone(demoStore.snapshot().data);
  state.courses.push({
    ...state.courses[0],
    id: "draft-test",
    slug: "draft-test",
    status: "Borrador",
  });
  state.grades.push({ ...state.grades[0], id: "grade-repeat" });
  assert.deepEqual(academicSummary(state, "student-1"), { approved: 1, pending: 1 });
});

test("ventana de evaluación e inicio semanal siguen reglas simples", () => {
  const assessment = {
    ...demoStore.snapshot().data.entries.find((entry) => entry.kind === "assessment")!,
  };
  assessment.startsAt = "2026-12-01";
  assessment.endsAt = "2026-12-31";
  assessment.status = "Publicado";
  assert.equal(isAssessmentAvailable(assessment, new Date("2026-12-15T12:00:00Z")), true);
  assert.equal(isAssessmentAvailable(assessment, new Date("2027-01-01T12:00:00Z")), false);
  assessment.status = "Borrador";
  assert.equal(isAssessmentAvailable(assessment, new Date("2026-12-15T12:00:00Z")), false);
  assert.equal(weekStartKey("2026-12-30"), "2026-12-28");
});

test("programas, materias, comisiones y recursos demo validan registros académicos", () => {
  for (const kind of ["program", "subject", "commission", "resource"] as const) {
    const entry = {
      ...demoStore.snapshot().data.entries.find((item) => item.kind === kind)!,
      id: `entry-${kind}-test`,
      title: `Registro ${kind} Playwright`,
      capacity: 10,
      startsAt: "2026-12-01",
      endsAt: "2026-12-31",
    };
    catalogService.saveEntry(entry);
    assert.ok(demoStore.snapshot().data.entries.some((item) => item.id === entry.id));
  }
  const invalidName = {
    ...demoStore.snapshot().data.entries.find((item) => item.kind === "subject")!,
    id: "entry-invalid-name",
    title: "No",
  };
  assert.throws(() => catalogService.saveEntry(invalidName));
  const invalidCapacity = {
    ...demoStore.snapshot().data.entries.find((item) => item.kind === "commission")!,
    id: "entry-invalid-capacity",
    capacity: -1,
  };
  assert.throws(() => catalogService.saveEntry(invalidCapacity));
  const invalidWindow = {
    ...demoStore.snapshot().data.entries.find((item) => item.kind === "assessment")!,
    id: "entry-invalid-window",
    startsAt: "2026-12-31",
    endsAt: "2026-12-01",
  };
  assert.throws(() => catalogService.saveEntry(invalidWindow));
});
