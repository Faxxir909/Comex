"use client";
import { useState } from "react";
import { useDemo } from "@/modules/demo/demo.context";
import { demoStore } from "@/modules/demo/demo.store";
import { useAuth } from "@/modules/auth/auth.context";
import { Button, PageHeader, Select, Badge, EmptyState } from "@/components/ui/primitives";
import { useAction } from "@/components/ui/Toast";
import { dateTime } from "@/utils/format";
export function NotificationsView() {
  const { data } = useDemo();
  const { profile } = useAuth();
  const act = useAction();
  const [filter, setFilter] = useState("Todas");
  if (!profile) return null;
  const own = data.notices.filter(
    (n) =>
      n.userId === profile.id &&
      (filter === "Todas" || (filter === "Sin leer" && !n.read) || filter === n.type),
  );
  return (
    <>
      <PageHeader
        eyebrow="CENTRO DE NOTIFICACIONES DEMO"
        title="Tus novedades, en un lugar."
        action={
          <Button
            onClick={() =>
              act(() =>
                demoStore.update(
                  (state) =>
                    state.notices
                      .filter((n) => n.userId === profile.id)
                      .forEach((n) => (n.read = true)),
                  "Avisos marcados como leídos",
                ),
              )
            }
          >
            Marcar todas como leídas
          </Button>
        }
      />
      <Select
        label="Filtrar notificaciones"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
      >
        {[
          "Todas",
          "Sin leer",
          "Institucional",
          "Inscripción",
          "Pago",
          "Calificación",
          "Consulta",
          "Clase",
          "Certificado",
        ].map((t) => (
          <option key={t}>{t}</option>
        ))}
      </Select>
      <div className="section">
        {own.map((notice) => (
          <article
            className={`card notification-card ${!notice.read ? "unread" : ""}`}
            key={notice.id}
          >
            <div>
              <Badge>
                {notice.type} · {notice.read ? "Leída" : "Sin leer"}
              </Badge>
              <h3>{notice.title}</h3>
              <small>{dateTime(notice.createdAt)}</small>
            </div>
            <Button
              variant="outline"
              disabled={notice.read}
              onClick={() =>
                act(() =>
                  demoStore.update((state) => {
                    const row = state.notices.find((n) => n.id === notice.id);
                    if (row) row.read = true;
                  }, "Notificación leída"),
                )
              }
            >
              Marcar leída
            </Button>
          </article>
        ))}
        {!own.length && <EmptyState title="No hay notificaciones con ese filtro" />}
      </div>
    </>
  );
}
