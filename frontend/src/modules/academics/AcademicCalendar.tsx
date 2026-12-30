"use client";
import { useState } from "react";
import { useDemo } from "@/modules/demo/demo.context";
import { useAuth } from "@/modules/auth/auth.context";
import type { CalendarEvent } from "@/modules/demo/demo.types";
import { Button, PageHeader, Select, Badge, EmptyState } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/Modal";
import { dateTime } from "@/utils/format";
import { downloadText } from "@/utils/download";
import { weekStartKey } from "@/utils/academics";
const dayKey = (d: Date) => d.toISOString().slice(0, 10);
export function AcademicCalendar() {
  const { data } = useDemo();
  const { profile } = useAuth();
  const [anchor, setAnchor] = useState(() => new Date().toISOString().slice(0, 10));
  const [view, setView] = useState("month");
  const [event, setEvent] = useState<CalendarEvent | null>(null);
  if (!profile) return null;
  const courseIds =
    profile.role === "ALUMNO"
      ? data.enrollments
          .filter((e) => e.studentId === profile.id && e.status !== "Cancelada")
          .map((e) => e.courseId)
      : profile.role === "DOCENTE"
        ? profile.courseIds
        : data.courses.map((c) => c.id);
  const events = data.events.filter((e) => courseIds.includes(e.courseId));
  const base = new Date(anchor + "T12:00:00Z");
  const month = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), 1, 12));
  const start = new Date(month);
  start.setUTCDate(1 - ((month.getUTCDay() + 6) % 7));
  const days = Array.from({ length: 42 }, (_, i) => new Date(start.getTime() + i * 86400000));
  const filtered = events.filter((e) =>
    view === "day"
      ? e.startsAt.slice(0, 10) === anchor
      : view === "week"
        ? e.startsAt.slice(0, 10) >= weekStartKey(anchor) &&
          e.startsAt.slice(0, 10) <=
            new Date(new Date(`${weekStartKey(anchor)}T12:00:00Z`).getTime() + 6 * 86400000)
              .toISOString()
              .slice(0, 10)
        : e.startsAt.slice(0, 7) === anchor.slice(0, 7),
  );
  const shift = (direction: number) => {
    const next = new Date(base);
    if (view === "month") next.setUTCMonth(next.getUTCMonth() + direction, 1);
    else next.setUTCDate(next.getUTCDate() + direction * (view === "week" ? 7 : 1));
    setAnchor(dayKey(next));
  };
  return (
    <>
      <PageHeader
        eyebrow="AGENDA ACADÉMICA DEMO"
        title="Cada paso, en su momento."
        description="Fechas ficticias. Horarios visualizados en America/Argentina/Cordoba."
      />
      <div className="calendar-controls">
        <div className="actions">
          <Button variant="outline" aria-label="Período anterior" onClick={() => shift(-1)}>
            ←
          </Button>
          <h2>
            {new Intl.DateTimeFormat("es-AR", {
              month: "long",
              year: "numeric",
              timeZone: "UTC",
            }).format(base)}
          </h2>
          <Button variant="outline" aria-label="Período siguiente" onClick={() => shift(1)}>
            →
          </Button>
        </div>
        <div className="actions">
          <Select label="Vista" value={view} onChange={(e) => setView(e.target.value)}>
            <option value="month">Mensual</option>
            <option value="week">Semanal</option>
            <option value="day">Diaria</option>
          </Select>
          <label className="field">
            Fecha
            <input
              type="date"
              value={anchor}
              onChange={(e) => {
                if (e.target.value) setAnchor(e.target.value);
              }}
            />
          </label>
          <Button
            variant="outline"
            onClick={() =>
              downloadText(
                "agenda-demo.ics",
                [
                  "BEGIN:VCALENDAR",
                  "VERSION:2.0",
                  "PRODID:-//COMEX//DEMO//ES",
                  ...events.flatMap((e) => [
                    "BEGIN:VEVENT",
                    `UID:${e.id}@demo.example`,
                    `DTSTAMP:20261224T120000Z`,
                    `DTSTART:${e.startsAt.replace(/[-:]/g, "")}`,
                    `SUMMARY:DEMO ${e.title.replace(/[\r\n,;]/g, " ")}`,
                    "END:VEVENT",
                  ]),
                  "END:VCALENDAR",
                ].join("\r\n"),
                "text/calendar",
              )
            }
          >
            Exportar ICS demo
          </Button>
        </div>
      </div>
      {view === "month" ? (
        <div className="calendar-grid">
          {["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((day) => (
            <div key={day} className="calendar-weekday">
              {day}
            </div>
          ))}
          {days.map((day) => (
            <div
              className={`calendar-day ${day.getUTCMonth() !== base.getUTCMonth() ? "is-muted" : ""}`}
              key={dayKey(day)}
            >
              <button
                onClick={() => {
                  setAnchor(dayKey(day));
                  setView("day");
                }}
              >
                {day.getUTCDate()}
              </button>
              {events
                .filter((e) => e.startsAt.slice(0, 10) === dayKey(day))
                .map((e) => (
                  <button
                    key={e.id}
                    className={`calendar-event event-${e.type}`}
                    onClick={() => setEvent(e)}
                  >
                    {e.type}: {e.title}
                  </button>
                ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="feature-grid">
          {filtered.map((e) => (
            <article key={e.id} className="card">
              <Badge>{e.type}</Badge>
              <h3>{e.title}</h3>
              <p>{dateTime(e.startsAt)}</p>
              <Button variant="outline" onClick={() => setEvent(e)}>
                Ver detalle
              </Button>
            </article>
          ))}
          {!filtered.length && <EmptyState title="Sin eventos en este período demo" />}
        </div>
      )}
      <Modal open={!!event} onClose={() => setEvent(null)} title={event?.title ?? "Evento"}>
        {event && (
          <>
            <Badge>{event.type}</Badge>
            <p>{dateTime(event.startsAt)}</p>
            <p>{event.description}</p>
            <p>Evento ficticio, sin recordatorios externos.</p>
          </>
        )}
      </Modal>
    </>
  );
}
