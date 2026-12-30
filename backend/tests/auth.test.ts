import assert from "node:assert/strict";
import { test } from "node:test";
import type { AddressInfo } from "node:net";
import crypto from "node:crypto";
import { createApp } from "../src/app.js";
import { prisma } from "../src/config/database.js";

test("registro, sesión, me y logout real", async () => {
  const email = `auth-${crypto.randomUUID()}@demo.example`;
  const password = "AuthDemo123!";
  const server = createApp().listen(0, "127.0.0.1");
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const address = server.address() as AddressInfo;
  const base = `http://127.0.0.1:${address.port}`;

  try {
    const register = await fetch(`${base}/api/v1/auth/register`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Persona Auth",
        email,
        password,
        termsAccepted: true,
        privacyAccepted: true,
        marketing: false,
      }),
    });
    assert.equal(register.status, 201);
    const registered = (await register.json()) as {
      data: { id: string; roles: string[]; csrfToken: string };
    };
    const cookie = register.headers.get("set-cookie")?.split(";")[0];
    assert.ok(cookie);
    assert.deepEqual(registered.data.roles, ["ALUMNO"]);

    const me = await fetch(`${base}/api/v1/auth/me`, {
      headers: { cookie },
    });
    assert.equal(me.status, 200);
    const meBody = (await me.json()) as { data: { email: string } };
    assert.equal(meBody.data.email, email);

    const logout = await fetch(`${base}/api/v1/auth/logout`, {
      method: "POST",
      headers: {
        cookie,
        "x-csrf-token": registered.data.csrfToken,
      },
    });
    assert.equal(logout.status, 204);
  } finally {
    await prisma.user.deleteMany({ where: { email } });
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});

test("login rechaza contraseñas incorrectas", async () => {
  const server = createApp().listen(0, "127.0.0.1");
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const address = server.address() as AddressInfo;
  try {
    const response = await fetch(`http://127.0.0.1:${address.port}/api/v1/auth/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: "no-existe@demo.example",
        password: "Inexistente123!",
      }),
    });
    assert.equal(response.status, 401);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});
