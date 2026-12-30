import assert from "node:assert/strict";
import { test } from "node:test";
import type { AddressInfo } from "node:net";
import crypto from "node:crypto";
import { createApp } from "../src/app.js";
import { prisma } from "../src/config/database.js";

async function withServer(run: (base: string) => Promise<void>) {
  const server = createApp().listen(0, "127.0.0.1");
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const address = server.address() as AddressInfo;
  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
}

test("catálogo público no expone borradores", async () => {
  const slug = `curso-publico-${crypto.randomUUID()}`;
  const category = await prisma.category.create({
    data: { slug: `categoria-${crypto.randomUUID()}`, title: "Categoría prueba" },
  });
  await prisma.course.create({
    data: {
      slug,
      title: "Curso público de prueba",
      summary: "Resumen suficiente de demostración.",
      description: "Descripción suficiente para una prueba aislada.",
      status: "PUBLISHED",
      categoryId: category.id,
    },
  });
  await prisma.course.create({
    data: {
      slug: `${slug}-borrador`,
      title: "Curso borrador",
      summary: "Resumen suficiente de demostración.",
      description: "Descripción suficiente para una prueba aislada.",
      status: "DRAFT",
      categoryId: category.id,
    },
  });

  try {
    await withServer(async (base) => {
      const response = await fetch(`${base}/api/v1/courses`);
      assert.equal(response.status, 200);
      const body = (await response.json()) as { data: Array<{ slug: string }> };
      assert.ok(body.data.some((course) => course.slug === slug));
      assert.ok(!body.data.some((course) => course.slug === `${slug}-borrador`));
    });
  } finally {
    await prisma.course.deleteMany({ where: { slug: { startsWith: slug } } });
    await prisma.category.delete({ where: { id: category.id } });
  }
});

test("interés y consulta persistentes aceptan consentimiento separado", async () => {
  const email = `captacion-${crypto.randomUUID()}@demo.example`;
  await withServer(async (base) => {
    const interest = await fetch(`${base}/api/v1/interests`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email,
        privacyAccepted: true,
        privacyPolicyVersion: "2026-12",
        marketing: false,
      }),
    });
    assert.equal(interest.status, 201);

    const contact = await fetch(`${base}/api/v1/contact`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email,
        category: "Académica",
        message: "Consulta académica de prueba aislada.",
        privacyAccepted: true,
        privacyPolicyVersion: "2026-12",
      }),
    });
    assert.equal(contact.status, 201);
  });
  await prisma.contactRequest.deleteMany({ where: { email } });
  await prisma.consentRecord.deleteMany({
    where: { lead: { email } },
  });
  await prisma.lead.delete({ where: { email } });
});

test("administración rechaza acceso anónimo", async () => {
  await withServer(async (base) => {
    const response = await fetch(`${base}/api/v1/admin/courses`);
    assert.equal(response.status, 401);
  });
});
