import assert from "node:assert/strict";
import { test } from "node:test";
import { TOTP, Secret } from "otpauth";
import { createTotpSecret, encryptSecret, decryptSecret, verifyTotp } from "../src/modules/auth/mfa.js";

test("MFA TOTP cifra el secreto y valida un código generado", () => {
  const created = createTotpSecret("administrador@demo.example");
  const encrypted = encryptSecret(created.secret);
  const decrypted = decryptSecret(encrypted);
  const totp = new TOTP({
    issuer: "COMEX Academy",
    algorithm: "SHA1",
    digits: 6,
    period: 30,
    secret: Secret.fromBase32(decrypted),
  });
  assert.equal(verifyTotp(decrypted, totp.generate()), true);
  const wrong = totp.generate() === "000000" ? "000001" : "000000";
  assert.equal(verifyTotp(decrypted, wrong), false);
});
