import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("public routes and unknown route", async ({ page }) => {
  for (const route of ["/", "/cursos", "/cursos/fundamentos", "/muestra", "/contacto"]) {
    await page.goto(route);
    await expect(page.locator("body")).toBeVisible();
  }
  await page.goto("/ruta-inexistente");
  await expect(page.getByText("Retomemos el camino.")).toBeVisible();
});

test("three demo logins reach their portals", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Usar perfil alumno demo" }).click();
  await page.getByRole("button", { name: "Iniciar sesión de demostración" }).click();
  await expect(page).toHaveURL(/\/autogestion$/);

  await page.goto("/docentes/login");
  await page.getByRole("button", { name: "Usar perfil docente demo" }).click();
  await page.getByRole("button", { name: "Iniciar sesión de demostración" }).click();
  await expect(page).toHaveURL(/\/docentes$/);

  await page.goto("/admin/login");
  await page.getByRole("button", { name: "Usar perfil administrador demo" }).click();
  await page.getByRole("button", { name: "Iniciar sesión de demostración" }).click();
  await page.getByPlaceholder("000000").fill("000000");
  await page.getByRole("button", { name: "Confirmar acceso demo" }).click();
  await expect(page).toHaveURL(/\/admin$/);
});

test("role mismatch and logout return to the correct access", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Usar perfil alumno demo" }).click();
  await page.getByRole("button", { name: "Iniciar sesión de demostración" }).click();
  await expect(page).toHaveURL(/\/autogestion$/);

  await page.goto("/admin");
  await expect(page.getByText("403 · Este acceso corresponde a otro perfil")).toBeVisible();
  await page.goto("/autogestion/perfil");
  await page.locator("details.profile-menu summary").click();
  await page.locator("details.profile-menu").getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page).toHaveURL(/\/login$/);
});

test("mobile menu Escape and classroom overflow", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await page.getByRole("button", { name: "Abrir menú" }).click();
  await expect(page.getByRole("button", { name: "Cerrar menú" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Abrir menú" })).toBeFocused();

  await page.goto("/login");
  await page.getByRole("button", { name: "Usar perfil alumno demo" }).click();
  await page.getByRole("button", { name: "Iniciar sesión de demostración" }).click();
  await page.goto("/autogestion/aula");
  const widths = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
  }));
  expect(widths.document).toBeLessThanOrEqual(widths.viewport);
});

test("catalog filters, interest form and sample player", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/cursos");
  await page.getByRole("textbox", { name: "Buscar formación" }).fill("sin resultado");
  await expect(page.getByText("No encontramos propuestas")).toBeVisible();
  await page.getByRole("button", { name: "Restablecer filtros" }).click();
  await expect(
    page.getByRole("heading", { name: "Fundamentos de comercio exterior" }),
  ).toBeVisible();

  await page.goto("/muestra");
  await page.getByRole("button", { name: "Iniciar demostración visual" }).click();
  await expect(page.getByRole("button", { name: "Pausar demostración" })).toBeVisible();
  await page.getByRole("button", { name: "Siguiente" }).click();
  await expect(page.getByText(/2 \/ 3/)).toBeVisible();

  await page.goto("/contacto");
  await page.getByRole("textbox", { name: "Nombre de prueba" }).fill("Persona Demo");
  await page.getByRole("textbox", { name: "Correo ficticio" }).fill("persona@demo.example");
  await page.getByRole("textbox", { name: "Tu consulta" }).fill("Consulta de prueba ficticia");
  await page.getByRole("checkbox", { name: /Leí el/ }).check();
  await page.getByRole("button", { name: "Guardar interés de demostración" }).click();
  await expect(page.getByRole("status")).toContainText("Prueba guardada");
});

test("classroom tabs support arrow-key navigation", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Usar perfil alumno demo" }).click();
  await page.getByRole("button", { name: "Iniciar sesión de demostración" }).click();
  await page.goto("/autogestion/aula");
  const firstTab = page.getByRole("tab", { name: "Transcripción" });
  await firstTab.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Materiales" })).toBeFocused();
  await expect(page.getByRole("tab", { name: "Materiales" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
});

test("key screens pass automated WCAG A/AA checks", async ({ page }) => {
  for (const route of ["/", "/login", "/cursos"]) {
    await page.goto(route);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(result.violations, `${route}: ${result.violations.map((v) => v.id).join(", ")}`).toEqual(
      [],
    );
  }
});

test("student reservation and simulated payment create a demo receipt", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Usar perfil alumno demo" }).click();
  await page.getByRole("button", { name: "Iniciar sesión de demostración" }).click();

  await page.goto("/autogestion/inscripciones");
  await page.getByLabel("Formación").selectOption("exportaciones");
  await page
    .getByRole("checkbox", { name: "Revisé los requisitos y acepto simular esta inscripción." })
    .check();
  await page.getByRole("button", { name: "Revisar y confirmar reserva demo" }).click();
  await expect(page.getByRole("dialog", { name: "Confirmar reserva ficticia" })).toBeVisible();
  await page.getByRole("button", { name: "Confirmar demostración" }).click();
  await expect(page.getByText("Reserva demo creada")).toBeVisible();

  await page.goto("/autogestion/pagos");
  const row = page.getByRole("row").filter({ hasText: "Operaciones de exportación" });
  await expect(row).toBeVisible();
  await row.getByRole("button", { name: "Simular pago" }).click();
  await expect(page.getByRole("dialog", { name: "Resumen de pago simulado" })).toBeVisible();
  await page.getByRole("button", { name: "Confirmar demostración" }).click();
  await expect(page.getByText("Pago de demostración aprobado")).toBeVisible();
  await expect(page.getByRole("button", { name: "Descargar demo" }).first()).toBeVisible();
});

test("admin duplicates a course and teacher publishes a grade", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByRole("button", { name: "Usar perfil administrador demo" }).click();
  await page.getByRole("button", { name: "Iniciar sesión de demostración" }).click();
  await page.getByPlaceholder("000000").fill("000000");
  await page.getByRole("button", { name: "Confirmar acceso demo" }).click();
  await page.goto("/admin/cursos");
  const firstCourse = page.getByRole("row").filter({ hasText: "Fundamentos de comercio exterior" });
  await firstCourse.getByRole("button", { name: "Duplicar" }).click();
  await expect(page.getByText("Copia demo creada como borrador")).toBeVisible();

  await page.goto("/docentes/login");
  await page.getByRole("button", { name: "Usar perfil docente demo" }).click();
  await page.getByRole("button", { name: "Iniciar sesión de demostración" }).click();
  await page.goto("/docentes/calificaciones");
  await page.getByRole("button", { name: "Nueva nota demo" }).click();
  await page.getByLabel("Materia asignada").selectOption("importaciones");
  await page.getByLabel("Evaluación").fill("Nota docente Playwright");
  await page.getByLabel("Nota ficticia (0 a 10)").fill("7");
  await page.getByLabel("Devolución").fill("Devolución ficticia persistente.");
  await page.getByRole("checkbox", { name: "Publicar resultado de demostración" }).check();
  await page.getByRole("button", { name: "Guardar calificación demo" }).click();
  await expect(page.getByText("Nota demo guardada")).toBeVisible();
  await expect(page.getByText("Nota docente Playwright")).toBeVisible();
});

test("registration and recovery forms complete their demo flows", async ({ page }) => {
  await page.goto("/registro");
  await page.getByLabel("Nombre ficticio").fill("Persona");
  await page.getByLabel("Apellido ficticio").fill("Playwright");
  await page.getByLabel("Correo ficticio").fill("playwright@demo.example");
  await page.getByLabel("Contraseña de prueba").fill("RegistroDemo123!");
  await page.getByLabel("Confirmar contraseña").fill("RegistroDemo123!");
  await page
    .getByRole("checkbox", { name: /Acepto los términos de demostración/ })
    .check();
  await page
    .getByRole("checkbox", { name: /Acepto el aviso de privacidad demo/ })
    .check();
  await page.getByRole("button", { name: "Crear cuenta ficticia" }).click();
  await expect(page.getByText("Registro simulado completado")).toBeVisible();

  await page.goto("/recuperar-password");
  await page.getByLabel("Correo ficticio").fill("alumno@demo.example");
  await page.getByRole("button", { name: "Simular solicitud" }).click();
  await expect(page.getByText("Solicitud simulada registrada")).toBeVisible();
  await page.getByRole("link", { name: "Abrir enlace de prueba" }).click();
  await page.getByLabel("Nueva contraseña de prueba").fill("ReinicioDemo123!");
  await page.getByLabel("Confirmación").fill("ReinicioDemo123!");
  await page.getByRole("button", { name: "Simular restablecimiento" }).click();
  await expect(page.getByText("Contraseña de prueba modificada")).toBeVisible();

  await page.goto("/restablecer-password?token=demo-expired");
  await expect(page.getByText("El enlace demo venció")).toBeVisible();
});

test("expired and manual logout end the demo session", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Usar perfil alumno demo" }).click();
  await page.getByRole("button", { name: "Iniciar sesión de demostración" }).click();
  await page.evaluate(() => {
    const sessionKey = "comex.frontend.profile.v1";
    const session = JSON.parse(sessionStorage.getItem(sessionKey) ?? "null");
    if (session) {
      session.expiresAt = Date.now() - 1000;
      sessionStorage.setItem(sessionKey, JSON.stringify(session));
      localStorage.setItem(sessionKey, JSON.stringify(session));
    }
  });
  await page.goto("/login?expired=1");
  await expect(page.getByText("La sesión de demostración expiró")).toBeVisible();
  await page.getByRole("button", { name: "Usar perfil alumno demo" }).click();
  await page.getByRole("button", { name: "Iniciar sesión de demostración" }).click();
  await page.goto("/autogestion/perfil");
  await page.locator("details.profile-menu summary").click();
  await page.locator("details.profile-menu").getByRole("button", { name: "Cerrar sesión" }).click();
  await expect(page).toHaveURL(/\/login$/);
});

test("cross-role routes stay blocked and tables expose empty states", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Usar perfil alumno demo" }).click();
  await page.getByRole("button", { name: "Iniciar sesión de demostración" }).click();
  await page.goto("/docentes");
  await expect(page.getByText("403 · Este acceso corresponde a otro perfil")).toBeVisible();
  await page.goto("/admin");
  await expect(page.getByText("403 · Este acceso corresponde a otro perfil")).toBeVisible();

  await page.goto("/autogestion/pagos");
  const tableSearch = page.getByRole("textbox", { name: "Buscar en Movimientos ficticios" });
  await tableSearch.fill("sin-registros-playwright");
  await expect(page.getByText("No encontramos resultados")).toBeVisible();
  await page.getByRole("button", { name: "Restablecer búsqueda" }).click();
  await expect(tableSearch).toHaveValue("");
});

test("administration validates academic records, calendar and conceptual installments", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByRole("button", { name: "Usar perfil administrador demo" }).click();
  await page.getByRole("button", { name: "Iniciar sesión de demostración" }).click();
  await page.getByPlaceholder("000000").fill("000000");
  await page.getByRole("button", { name: "Confirmar acceso demo" }).click();

  await page.goto("/admin/materias");
  await page.getByRole("button", { name: "Crear registro demo" }).click();
  await page.getByLabel("Nombre del registro").fill("Materia Playwright");
  await page.getByLabel("Código").fill("MAT-PW");
  await page.getByLabel("Cupos / cantidad ficticia").fill("18");
  await page.getByLabel("Fin / cierre demo").fill("2026-01-01");
  await page.getByRole("button", { name: "Guardar registro demo" }).click();
  await expect(page.getByText("La fecha de fin debe ser posterior al inicio")).toBeVisible();
  await page.getByLabel("Fin / cierre demo").fill("2027-06-01");
  await page.getByRole("button", { name: "Guardar registro demo" }).click();
  await expect(page.getByText("Materia Playwright")).toBeVisible();

  await page.goto("/admin/cuotas");
  await expect(page.getByText("Plan ilustrativo sin cobranza")).toBeVisible();
  await expect(page.getByText("Cuota conceptual 1")).toBeVisible();

  await page.goto("/admin/calendario");
  await page.getByLabel("Vista").selectOption("week");
  await expect(page.getByLabel("Vista")).toHaveValue("week");
});

test("student demo resources and ticket attachment keep only metadata", async ({ page }) => {
  await page.goto("/recursos");
  await page.getByLabel("Buscar recurso").fill("sin recurso Playwright");
  await expect(page.getByText("Sin recursos para esta búsqueda")).toBeVisible();
  await page.getByLabel("Buscar recurso").fill("");

  await page.goto("/login");
  await page.getByRole("button", { name: "Usar perfil alumno demo" }).click();
  await page.getByRole("button", { name: "Iniciar sesión de demostración" }).click();
  await page.goto("/autogestion/consultas");
  await page.getByRole("button", { name: "Nueva consulta demo" }).click();
  await page.getByLabel("Asunto").fill("Consulta Playwright");
  await page.getByLabel("Descripción ficticia").fill("Descripción ficticia para validar adjuntos.");
  await page
    .getByLabel("Adjunto de ejemplo (solo nombre; máximo 5 MB)")
    .setInputFiles({
      name: "demostracion.txt",
      mimeType: "text/plain",
      buffer: Buffer.from("Contenido demo que no se almacena."),
    });
  await page.getByRole("button", { name: "Guardar consulta demo" }).click();
  await expect(page.getByText("Consulta Playwright")).toBeVisible();
});

test("role portals and components pass automated WCAG A/AA checks", async ({ page }) => {
  const screens = [
    { login: "/login", profile: "Usar perfil alumno demo", route: "/autogestion/aula" },
    { login: "/docentes/login", profile: "Usar perfil docente demo", route: "/docentes/calificaciones" },
  ];
  for (const screen of screens) {
    await page.goto(screen.login);
    await page.getByRole("button", { name: screen.profile }).click();
    await page.getByRole("button", { name: "Iniciar sesión de demostración" }).click();
    await page.goto(screen.route);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(
      result.violations,
      `${screen.route}: ${result.violations.map((v) => `${v.id}:${v.nodes.length}`).join(", ")}`,
    ).toEqual([]);
  }

  await page.goto("/admin/login");
  await page.getByRole("button", { name: "Usar perfil administrador demo" }).click();
  await page.getByRole("button", { name: "Iniciar sesión de demostración" }).click();
  await page.getByPlaceholder("000000").fill("000000");
  await page.getByRole("button", { name: "Confirmar acceso demo" }).click();
  for (const route of ["/admin", "/admin/cursos", "/admin/pagos", "/admin/calendario"]) {
    await page.goto(route);
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(
      result.violations,
      `${route}: ${result.violations.map((v) => `${v.id}:${v.nodes.length}`).join(", ")}`,
    ).toEqual([]);
  }
});
