import type { DemoState, Profile } from "@/modules/demo/demo.types";
export function studentEnrollments(data: DemoState, id: string) {
  return data.enrollments.filter((e) => e.studentId === id && e.status !== "Cancelada");
}
export function assignedCourses(data: DemoState, profile: Profile) {
  return profile.role === "DOCENTE"
    ? data.courses.filter((c) => profile.courseIds.includes(c.id))
    : data.courses;
}
export function academicProgress(data: DemoState, id: string) {
  const enrollments = studentEnrollments(data, id);
  const total = enrollments.reduce(
    (n, e) => n + data.lessons.filter((l) => l.courseId === e.courseId && l.published).length,
    0,
  );
  const completed = enrollments.reduce(
    (n, e) =>
      n +
      e.completedLessons.filter((id) => data.lessons.some((l) => l.id === id && l.published))
        .length,
    0,
  );
  return total ? Math.round((completed / total) * 100) : 0;
}
export function approvedGrades(data: DemoState, id: string) {
  return data.grades.filter((g) => g.studentId === id && g.published && g.score >= 6);
}
export function balance(data: DemoState, id: string) {
  return data.payments
    .filter((p) => p.studentId === id && p.status === "Pendiente")
    .reduce((n, p) => n + p.amountCents, 0);
}
export function courseTitle(data: DemoState, id: string) {
  return data.courses.find((c) => c.id === id)?.title ?? "Formación archivada";
}

export function academicSummary(data: DemoState, studentId: string) {
  const enrollments = studentEnrollments(data, studentId);
  const enrolledCourses = new Set(enrollments.map((entry) => entry.courseId));
  const approvedCourses = new Set(
    approvedGrades(data, studentId)
      .filter((grade) => enrolledCourses.has(grade.courseId))
      .map((grade) => grade.courseId),
  );
  return { approved: approvedCourses.size, pending: enrolledCourses.size - approvedCourses.size };
}
