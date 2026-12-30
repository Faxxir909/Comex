import { demoStore } from "@/modules/demo/demo.store";
import type { Enrollment, Ticket } from "@/modules/demo/demo.types";
const id = () => crypto.randomUUID();
const now = () => new Date().toISOString();
export const studentService = {
  enroll(studentId: string, courseId: string, commissionId: string) {
    demoStore.update((data) => {
      const course = data.courses.find((c) => c.id === courseId);
      const commission = data.entries.find(
        (e) => e.id === commissionId && e.kind === "commission" && e.courseId === courseId,
      );
      if (!course || course.status !== "Publicado" || !commission || commission.status !== "Activo")
        throw new Error("La comisión no está disponible.");
      if (
        data.enrollments.some(
          (e) => e.studentId === studentId && e.courseId === courseId && e.status !== "Cancelada",
        )
      )
        throw new Error("Ya tenés una inscripción para esta formación.");
      if (
        data.enrollments.filter((e) => e.commissionId === commissionId && e.status !== "Cancelada")
          .length >= commission.capacity
      )
        throw new Error("Esta comisión no tiene cupos demo.");
      data.enrollments.push({
        id: id(),
        studentId,
        courseId,
        commissionId,
        status: "Reservada",
        createdAt: now(),
        completedLessons: [],
      });
      data.payments.push({
        id: id(),
        studentId,
        courseId,
        amountCents: course.priceCents,
        dueAt: new Date(Date.now() + 7 * 86400000).toISOString(),
        paidAt: "",
        status: "Pendiente",
        method: "",
        receipt: "",
        reconciled: false,
      });
      data.notices.push({
        id: id(),
        userId: studentId,
        title: "Reserva de demostración registrada",
        type: "Inscripción",
        read: false,
        createdAt: now(),
      });
    }, "Inscripción simulada");
  },
  changeEnrollment(enrollmentId: string, status: Enrollment["status"], commissionId?: string) {
    demoStore.update((data) => {
      const row = data.enrollments.find((e) => e.id === enrollmentId);
      if (!row) throw new Error("Inscripción inexistente.");
      if (commissionId) {
        const commission = data.entries.find(
          (c) => c.id === commissionId && c.courseId === row.courseId && c.kind === "commission",
        );
        if (!commission) throw new Error("La comisión no corresponde a la formación.");
        if (
          data.enrollments.filter(
            (e) => e.commissionId === commissionId && e.id !== row.id && e.status !== "Cancelada",
          ).length >= commission.capacity
        )
          throw new Error("Sin cupos en la comisión seleccionada.");
        row.commissionId = commissionId;
      }
      row.status = status;
      if (status === "Cancelada")
        data.payments = data.payments.filter(
          (p) =>
            !(
              p.studentId === row.studentId &&
              p.courseId === row.courseId &&
              p.status === "Pendiente"
            ),
        );
    }, "Estado de inscripción modificado");
  },
  pay(paymentId: string) {
    demoStore.update((data) => {
      const payment = data.payments.find((p) => p.id === paymentId);
      if (!payment || payment.status !== "Pendiente")
        throw new Error("Este concepto ya no está pendiente.");
      payment.status = "Aprobado";
      payment.paidAt = now();
      payment.method = "Mercado Pago · SIMULADO";
      payment.receipt = `DEMO-${id().slice(0, 8)}`;
      data.enrollments
        .filter(
          (e) =>
            e.studentId === payment.studentId &&
            e.courseId === payment.courseId &&
            e.status === "Reservada",
        )
        .forEach((e) => (e.status = "Confirmada"));
      data.notices.push({
        id: id(),
        userId: payment.studentId,
        title: "Pago ficticio aprobado. No se movió dinero.",
        type: "Pago",
        read: false,
        createdAt: now(),
      });
    }, "Pago simulado sin operación financiera");
  },
  refund(paymentId: string) {
    demoStore.update((data) => {
      const payment = data.payments.find((p) => p.id === paymentId);
      if (!payment || payment.status !== "Aprobado")
        throw new Error("Solo se pueden revertir pagos aprobados de demostración.");
      payment.status = "Reembolsado";
      data.enrollments
        .filter((e) => e.studentId === payment.studentId && e.courseId === payment.courseId)
        .forEach((e) => (e.status = "Cancelada"));
      data.certificates
        .filter((c) => c.studentId === payment.studentId && c.courseId === payment.courseId)
        .forEach((c) => (c.revoked = true));
    }, "Reembolso simulado");
  },
  completeLesson(studentId: string, lessonId: string) {
    demoStore.update((data) => {
      const lesson = data.lessons.find((l) => l.id === lessonId && l.published);
      const enrollment = data.enrollments.find(
        (e) =>
          e.studentId === studentId &&
          e.courseId === lesson?.courseId &&
          ["Activa", "Confirmada", "Finalizada"].includes(e.status),
      );
      if (!lesson || !enrollment) throw new Error("No hay acceso demo activo a esa materia.");
      if (!enrollment.completedLessons.includes(lessonId))
        enrollment.completedLessons.push(lessonId);
    }, "Avance de clase simulado");
  },
  ticket(ticket: Ticket) {
    demoStore.update((data) => {
      data.tickets.unshift(ticket);
    }, "Consulta de demostración creada");
  },
  reply(ticketId: string, authorId: string, text: string) {
    demoStore.update((data) => {
      const ticket = data.tickets.find((t) => t.id === ticketId);
      if (!ticket || !text.trim()) throw new Error("Escribí una respuesta.");
      ticket.messages.push({ authorId, text: text.trim(), createdAt: now() });
      ticket.status = authorId === ticket.studentId ? "Abierto" : "Respondido";
      data.notices.push({
        id: id(),
        userId: ticket.studentId,
        title: `Respuesta a ${ticket.subject}`,
        type: "Consulta",
        read: false,
        createdAt: now(),
      });
    }, "Respuesta local registrada");
  },
};
