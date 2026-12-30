import type { Role } from "@/modules/demo/demo.types";
import { demoCredentials } from "@/mocks/auth.mock";
import { demoStore } from "@/modules/demo/demo.store";
import { DEMO_ENABLED } from "@/modules/demo/demo.config";
const runtimePasswords = new Map<string, string>();
export const destinations: Record<Role, string> = {
  ALUMNO: "/autogestion",
  DOCENTE: "/docentes",
  ADMIN: "/admin",
  SUPER_ADMIN: "/admin",
  DIRECTOR_ACADEMICO: "/admin",
  ADMINISTRATIVO: "/admin",
  SOPORTE: "/admin",
};
export const authService = {
  validate(email: string, password: string, expected: Role) {
    if (!DEMO_ENABLED) throw new Error("La autenticación demo está deshabilitada en producción.");
    const state = demoStore.snapshot().data;
    const profile = state.profiles.find(
      (p) => p.email.toLowerCase() === email.toLowerCase() && p.active,
    );
    const original = demoCredentials.find((p) => p.profileId === profile?.id);
    const valid = password === (runtimePasswords.get(email.toLowerCase()) ?? original?.password);
    if (!profile || !valid)
      throw new Error("El correo o la contraseña de demostración no coinciden.");
    if (
      profile.role !== expected &&
      !(
        expected === "ADMIN" &&
        ["SUPER_ADMIN", "DIRECTOR_ACADEMICO", "ADMINISTRATIVO", "SOPORTE"].includes(profile.role)
      )
    )
      throw new Error("Usá el acceso correspondiente al rol de este perfil.");
    return profile;
  },
  login(profileId: string, remember: boolean) {
    demoStore.login(profileId, remember);
  },
  register(input: {
    name: string;
    surname: string;
    email: string;
    phone: string;
    password: string;
  }) {
    const id = crypto.randomUUID();
    demoStore.update((data) => {
      if (data.profiles.some((p) => p.email.toLowerCase() === input.email.toLowerCase()))
        throw new Error("Este correo de prueba ya está registrado.");
      data.profiles.push({
        id,
        name: `${input.name} ${input.surname}`,
        email: input.email,
        phone: input.phone,
        role: "ALUMNO",
        active: true,
        record: `DEMO-${data.profiles.length + 1}`,
        courseIds: [],
        programId: "",
      });
    }, "Registro ficticio de alumno");
    runtimePasswords.set(input.email.toLowerCase(), input.password);
    return id;
  },
  reset(email: string, password: string) {
    if (!DEMO_ENABLED) throw new Error("Demostración deshabilitada.");
    runtimePasswords.set(email.toLowerCase(), password);
  },
  logout: () => demoStore.logout(),
};
