"use client";
import { useEffect, useState } from "react";
import { useDemo } from "@/modules/demo/demo.context";
import { useAuth } from "@/modules/auth/auth.context";
import { questions } from "@/mocks/assessments.mock";
import { catalogService } from "@/services/catalog.service";
import {
  PageHeader,
  Select,
  Button,
  Input,
  ProgressBar,
  EmptyState,
} from "@/components/ui/primitives";
import { ConfirmDialog } from "@/components/ui/Modal";
import { normalize } from "@/utils/format";
import { isAssessmentAvailable } from "@/utils/academics";
export function AssessmentsView() {
  const { profile } = useAuth();
  const { data } = useDemo();
  const [courseId, setCourse] = useState("");
  const [assessmentId, setAssessment] = useState("");
  const [active, setActive] = useState(false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [seconds, setSeconds] = useState(300);
  const [confirm, setConfirm] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  useEffect(() => {
    if (!active || seconds <= 0) return;
    const timer = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [active, seconds]);
  if (!profile) return null;
  const enrolled = data.enrollments.filter(
    (e) => e.studentId === profile.id && ["Activa", "Confirmada", "Finalizada"].includes(e.status),
  );
  const selected = enrolled.find((e) => e.courseId === courseId)?.courseId ?? enrolled[0]?.courseId;
  if (!selected) return <EmptyState title="No hay evaluaciones disponibles para tu recorrido" />;
  const assessments = data.entries.filter(
    (entry) =>
      entry.kind === "assessment" && entry.courseId === selected && entry.status === "Publicado",
  );
  const assessment = assessments.find((a) => a.id === assessmentId) ?? assessments[0];
  if (!assessment)
    return (
      <EmptyState
        title="No hay evaluaciones publicadas para esta materia demo"
        description="El docente puede publicar una evaluación de ejemplo."
      />
    );
  const available = isAssessmentAvailable(assessment);
  const attemptTitle = `${assessment.title} · no oficial`;
  const previousAttempt = data.grades.find(
    (grade) =>
      grade.studentId === profile.id && grade.courseId === selected && grade.title === attemptTitle,
  );
  const question = questions[index];
  const submit = () => {
    if (previousAttempt) return;
    if (!isAssessmentAvailable(assessment)) return;
    const correct = questions.filter(
      (q) => normalize(answers[q.id] ?? "").trim() === normalize(q.answer),
    ).length;
    const result = Math.round((correct / questions.length) * 10);
    catalogService.saveGrade({
      id: crypto.randomUUID(),
      studentId: profile.id,
      courseId: selected,
      title: `${assessment.title} · no oficial`,
      score: result,
      feedback: "Resultado automático de ejemplo; no constituye evaluación académica oficial.",
      createdAt: new Date().toISOString(),
      published: true,
    });
    setScore(result);
    setActive(false);
  };
  return (
    <>
      <PageHeader
        eyebrow="EVALUACIONES / EJEMPLO SIN VALIDEZ"
        title="Poné a prueba el recorrido."
        description="Tres preguntas ficticias, un intento demo y un límite visual de cinco minutos."
      />
      {score !== null || previousAttempt ? (
        <section className="card">
          <h2>Resultado de demostración: {score ?? previousAttempt?.score}/10</h2>
          <p>
            Corrección automática ilustrativa. Tu resultado aparece en Calificaciones, sin validez
            oficial.
          </p>
          {previousAttempt ? (
            <p>{previousAttempt.feedback}</p>
          ) : (
            <>
              {questions.map((q) => (
                <p key={q.id}>
                  <strong>{q.title}</strong>
                  <br />
                  Respuesta esperada: {q.answer} · Tu respuesta: {answers[q.id] || "Sin responder"}
                </p>
              ))}
            </>
          )}
          <Button variant="outline" disabled>
            Intento demo utilizado
          </Button>
        </section>
      ) : !active ? (
        <section className="card">
          <Select label="Materia" value={selected} onChange={(e) => setCourse(e.target.value)}>
            {enrolled.map((e) => (
              <option key={e.id} value={e.courseId}>
                {data.courses.find((c) => c.id === e.courseId)?.title}
              </option>
            ))}
          </Select>
          <Select
            label="Evaluación publicada"
            value={assessment.id}
            onChange={(e) => setAssessment(e.target.value)}
          >
            {assessments.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title}
              </option>
            ))}
          </Select>
          <h3>{assessment.title}</h3>
          <p>{assessment.description}</p>
          <p>
            Preguntas de opción múltiple, verdadero/falso y respuesta corta. No habilita un
            certificado real.
          </p>
          {!available ? (
            <p role="alert" className="callout">
              Esta evaluación no está disponible en la fecha actual. Ventana:{" "}
              {assessment.startsAt || "sin inicio"} a {assessment.endsAt || "sin cierre"}.
            </p>
          ) : (
            <Button onClick={() => setActive(true)}>Comenzar evaluación demo</Button>
          )}
        </section>
      ) : (
        <section className="card">
          <div className="card-top">
            <strong>
              Pregunta {index + 1} de {questions.length}
            </strong>
            <span role="timer" aria-label="Tiempo restante">
              {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
            </span>
          </div>
          <ProgressBar
            value={Math.round((Object.keys(answers).length / questions.length) * 100)}
            label="Preguntas respondidas"
          />
          <h2>{question.title}</h2>
          {seconds === 0 && (
            <p role="alert" className="callout">
              El tiempo demo terminó. Entregá el intento para consultar el resultado.
            </p>
          )}
          <fieldset className="question-options" disabled={seconds === 0}>
            <legend>Tu respuesta</legend>
            {question.type === "short" ? (
              <Input
                label="Respuesta corta"
                value={answers[question.id] ?? ""}
                onChange={(e) => setAnswers({ ...answers, [question.id]: e.target.value })}
              />
            ) : (
              question.options.map((option) => (
                <label key={option}>
                  <input
                    type="radio"
                    name={question.id}
                    checked={answers[question.id] === option}
                    onChange={() => setAnswers({ ...answers, [question.id]: option })}
                  />
                  {option}
                </label>
              ))
            )}
          </fieldset>
          <div className="actions">
            <Button variant="outline" disabled={index === 0} onClick={() => setIndex(index - 1)}>
              Anterior pregunta
            </Button>
            <Button
              variant="outline"
              disabled={index === questions.length - 1}
              onClick={() => setIndex(index + 1)}
            >
              Siguiente pregunta
            </Button>
            <Button onClick={() => setConfirm(true)}>Revisar y entregar demo</Button>
          </div>
        </section>
      )}
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Entregar evaluación ficticia"
        description="El resultado se guardará localmente como una autoevaluación no oficial."
        onConfirm={submit}
      />
    </>
  );
}
