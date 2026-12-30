import { demoStore } from "@/modules/demo/demo.store";
import type { Course, CatalogEntry, Grade, Lesson, Profile } from "@/modules/demo/demo.types";
const id = () => crypto.randomUUID();
const now = () => new Date().toISOString();
function replace<T extends { id: string }>(items: T[], value: T) {
  const index = items.findIndex((i) => i.id === value.id);
  if (index < 0) items.unshift(value);
  else items[index] = value;
}
export const catalogService = {
  saveCourse(course: Course) {
    demoStore.update((data) => {
      if (data.courses.some((c) => c.slug === course.slug && c.id !== course.id))
        throw new Error("Ese slug ya existe.");
      const previous = data.courses.find((c) => c.id === course.id);
      if (previous?.teacherId !== course.teacherId) {
        for (const profile of data.profiles) {
          if (profile.id === previous?.teacherId)
            profile.courseIds = profile.courseIds.filter((id) => id !== course.id);
        }
      }
      const teacher = data.profiles.find((p) => p.id === course.teacherId && p.role === "DOCENTE");
      if (teacher && !teacher.courseIds.includes(course.id)) teacher.courseIds.push(course.id);
      replace(data.courses, course);
    }, "Ficha de formación guardada");
  },
  duplicateCourse(course: Course) {
    catalogService.saveCourse({
      ...course,
      id: id(),
      slug: course.slug + "-" + Date.now(),
      title: course.title + " (copia)",
      status: "Borrador",
      commissionId: "",
    });
  },
  saveEntry(entry: CatalogEntry) {
    demoStore.update((data) => {
      if (entry.title.trim().length < 3 || !Number.isFinite(entry.capacity) || entry.capacity < 0)
        throw new Error("Revisá el nombre y los cupos del registro.");
      if (entry.startsAt && entry.endsAt && entry.endsAt < entry.startsAt)
        throw new Error("La fecha de cierre debe ser posterior al inicio.");
      replace(data.entries, entry);
      if (["subject", "commission"].includes(entry.kind)) {
        const teacher = data.profiles.find((p) => p.id === entry.teacherId && p.role === "DOCENTE");
        if (teacher && entry.courseId && !teacher.courseIds.includes(entry.courseId))
          teacher.courseIds.push(entry.courseId);
      }
    }, "Registro académico actualizado");
  },
  saveProfile(profile: Profile) {
    demoStore.update((data) => {
      if (
        data.profiles.some(
          (p) => p.email.toLowerCase() === profile.email.toLowerCase() && p.id !== profile.id,
        )
      )
        throw new Error("El correo de demostración ya existe.");
      replace(data.profiles, profile);
    }, "Perfil de demostración actualizado");
  },
  saveLesson(lesson: Lesson) {
    demoStore.update((data) => {
      replace(data.lessons, lesson);
      data.events = data.events.filter((e) => e.id !== `class-${lesson.id}`);
      if (lesson.published && lesson.scheduledAt)
        data.events.push({
          id: `class-${lesson.id}`,
          courseId: lesson.courseId,
          title: lesson.title,
          type: "Clase",
          startsAt: lesson.scheduledAt,
          description: lesson.description,
        });
    }, "Clase demo actualizada");
  },
  saveGrade(grade: Grade) {
    demoStore.update((data) => {
      if (!Number.isFinite(grade.score) || grade.score < 0 || grade.score > 10)
        throw new Error("La nota debe estar entre 0 y 10.");
      replace(data.grades, grade);
      if (grade.published)
        data.notices.unshift({
          id: id(),
          userId: grade.studentId,
          title: `Calificación demo publicada: ${grade.title}`,
          type: "Calificación",
          read: false,
          createdAt: now(),
        });
    }, "Calificación de demostración guardada");
  },
};
