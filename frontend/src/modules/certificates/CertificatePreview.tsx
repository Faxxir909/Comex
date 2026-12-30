"use client";
import Image from "next/image";
import { useState, useEffect } from "react";

import QRCode from "qrcode";
import { useDemo } from "@/modules/demo/demo.context";
import type { Certificate } from "@/modules/demo/demo.types";
import { date } from "@/utils/format";
import { downloadText } from "@/utils/download";
import { Button, Input, Badge } from "@/components/ui/primitives";
function escape(text: string) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
}
export function CertificatePreview({ certificate }: { certificate: Certificate }) {
  const { data } = useDemo();
  const [qr, setQr] = useState("");
  const student = data.profiles.find((p) => p.id === certificate.studentId);
  const course = data.courses.find((c) => c.id === certificate.courseId);
  useEffect(() => {
    let active = true;
    QRCode.toDataURL(
      `http://localhost:3000/certificados/verificar?codigo=${encodeURIComponent(certificate.id)}`,
    ).then((value) => {
      if (active) setQr(value);
    });
    return () => {
      active = false;
    };
  }, [certificate.id]);
  const download = () =>
    downloadText(
      `${certificate.id}.html`,
      `<!doctype html><html lang="es"><meta charset="utf-8"><title>Muestra de certificado</title><body style="font:20px Arial;padding:60px;border:8px solid #102c3c;text-align:center"><p>COMEX ACADEMY</p><h1>DEMOSTRACIÓN — NO VÁLIDO</h1><h2>Certificado privado de muestra</h2><p>${escape(student?.name ?? "Perfil demo")}</p><p>${escape(course?.title ?? "Formación demo")}</p><p>${course?.hours ?? 0} horas ficticias · ${escape(date(certificate.createdAt))}</p><p>${escape(certificate.id)} · ${certificate.revoked ? "REVOCADO" : "MUESTRA"}</p><img width="120" alt="QR de demostración" src="${qr}"><p>No es un título oficial ni una habilitación profesional. Solo verifica un registro local ficticio.</p></body></html>`,
      "text/html;charset=utf-8",
    );
  return (
    <section className="certificate">
      <p>COMEX ACADEMY</p>
      <span className="certificate-watermark">DEMOSTRACIÓN — NO VÁLIDO</span>
      <h2>Certificado privado de muestra</h2>
      <h3>{student?.name}</h3>
      <p>{course?.title}</p>
      <p>
        {course?.hours} horas ficticias · {date(certificate.createdAt)}
      </p>
      <Badge tone={certificate.revoked ? "yellow" : "green"}>
        {certificate.revoked ? "Revocado en demo" : "Muestra disponible"}
      </Badge>
      <p>{certificate.id}</p>
      {qr && (
        <Image
          src={qr}
          width={110}
          height={110}
          unoptimized
          alt="QR que abre la verificación local de demostración"
        />
      )}
      <p>No constituye un título oficial ni una habilitación profesional.</p>
      <div className="actions">
        <Button onClick={download}>Descargar muestra HTML</Button>
        <Button variant="outline" onClick={() => window.print()}>
          Imprimir / guardar PDF
        </Button>
      </div>
    </section>
  );
}
export function VerifyCertificate({ initialCode = "" }: { initialCode?: string }) {
  const { data } = useDemo();
  const [code, setCode] = useState(initialCode);
  const [searched, setSearched] = useState(false);
  const cert = data.certificates.find((c) => c.id === code.trim());
  return (
    <section>
      <form
        className="inline-form"
        onSubmit={(e) => {
          e.preventDefault();
          setSearched(true);
        }}
      >
        <Input
          label="Código de demostración"
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setSearched(false);
          }}
          placeholder="DEMO-CERT-0001"
          required
        />
        <Button>Consultar muestra</Button>
      </form>
      {searched &&
        (cert ? (
          <CertificatePreview certificate={cert} />
        ) : (
          <p className="callout" role="status">
            No encontramos ese código en este navegador. No es una verificación oficial.
          </p>
        ))}
    </section>
  );
}
