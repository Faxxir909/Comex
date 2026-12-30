import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

test("producción rechaza login y mutaciones demo", () => {
  const code = `
    import assert from "node:assert/strict";
    import { DEMO_ENABLED } from "./src/modules/demo/demo.config.ts";
    import { demoStore } from "./src/modules/demo/demo.store.ts";
    import { authService } from "./src/modules/auth/auth.service.ts";
    assert.equal(DEMO_ENABLED, false);
    assert.throws(() => authService.validate("alumno@demo.example", "AlumnoDemo123!", "ALUMNO"));
    assert.throws(() => authService.login("student-1", true));
    assert.throws(() => demoStore.update(() => {}, "test"));
  `;
  const result = spawnSync(
    process.execPath,
    ["--import", "tsx", "--input-type=module", "-e", code],
    {
      cwd: process.cwd(),
      env: { ...process.env, NODE_ENV: "production" },
      encoding: "utf8",
    },
  );
  assert.equal(result.status, 0, result.stderr);
});
