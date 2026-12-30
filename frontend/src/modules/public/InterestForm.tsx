"use client";
import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { demoStore } from "@/modules/demo/demo.store";
import { DEMO_ENABLED } from "@/modules/demo/demo.config";
import { Input, Select, Textarea, Check, Button } from "@/components/ui/primitives";
const schema = z.object({
  name: z.string().trim().min(2, "Ingresá un nombre ficticio."),
  email: z.email("Revisá el formato del correo."),
  topic: z.string().min(1),
  message: z.string().trim().min(10, "Escribí al menos 10 caracteres."),
  privacy: z.literal(true, { error: "Aceptá el aviso de privacidad demo." }),
  marketing: z.boolean(),
});
type Values = z.infer<typeof schema>;
export function InterestForm({ business = false }: { business?: boolean }) {
  const [sent, setSent] = useState(false);
  const [failure, setFailure] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { topic: business ? "Capacitación empresarial" : "Formación", marketing: false },
  });
  const submit = handleSubmit((values) => {
    try {
      demoStore.update(
        (data) =>
          data.leads.unshift({
            id: crypto.randomUUID(),
            name: values.name,
            email: values.email,
            topic: values.topic,
            message: values.message,
            marketing: values.marketing,
            createdAt: new Date().toISOString(),
          }),
        "Formulario público de demostración",
      );
      setSent(true);
      reset();
      setFailure("");
    } catch (e) {
      setFailure(e instanceof Error ? e.message : "No pudimos guardar la prueba.");
    }
  });
  return (
    <form className="form-stack" onSubmit={submit}>
      <p className="callout">Solo datos ficticios. Se guardan localmente; no se envían correos.</p>
      <Input label="Nombre de prueba" {...register("name")} error={errors.name?.message} />
      <Input
        label="Correo ficticio"
        type="email"
        placeholder="persona@demo.example"
        {...register("email")}
        error={errors.email?.message}
      />
      <Select
        label={business ? "Objetivo de capacitación" : "Área de interés"}
        {...register("topic")}
      >
        {[
          "Formación",
          "Importaciones",
          "Exportaciones",
          "Capacitación empresarial",
          "Consulta general",
        ].map((v) => (
          <option key={v}>{v}</option>
        ))}
      </Select>
      <Textarea
        label={business ? "Equipo, objetivos y disponibilidad (datos ficticios)" : "Tu consulta"}
        {...register("message")}
      />
      {errors.message && <p className="field-error">{errors.message.message}</p>}
      <Check
        {...register("privacy")}
        label={
          <>
            Leí el <Link href="/privacidad">aviso de privacidad demo</Link> y acepto guardar esta
            prueba.
          </>
        }
      />
      {errors.privacy && <p className="field-error">{errors.privacy.message}</p>}
      <Check
        {...register("marketing")}
        label="Quiero recibir novedades de demostración (opcional; no se envían)."
      />
      <Button disabled={!DEMO_ENABLED || isSubmitting}>
        {isSubmitting
          ? "Guardando…"
          : business
            ? "Simular solicitud de presupuesto"
            : "Guardar interés de demostración"}
      </Button>
      {sent && (
        <p className="success" role="status">
          Prueba guardada en este navegador. Administración puede consultarla en Formularios de
          interés.
        </p>
      )}
      {failure && (
        <p className="field-error" role="alert">
          {failure}
        </p>
      )}
    </form>
  );
}
