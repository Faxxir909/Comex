import { initialState } from "@/mocks/initial-state";
import type { DemoSession, DemoState } from "./demo.types";
import { DEMO_ENABLED, DEMO_STORAGE_KEY, SESSION_STORAGE_KEY } from "./demo.config";
type Snapshot = {
  data: DemoState;
  session: DemoSession;
  ready: boolean;
  storageError: string;
  expiredSession: boolean;
};
const server: Snapshot = {
  data: initialState,
  session: null,
  ready: false,
  storageError: "",
  expiredSession: false,
};
let snapshot = server;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());
function isDemoState(value: unknown): value is DemoState {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  const collections = [
    "profiles",
    "courses",
    "entries",
    "enrollments",
    "lessons",
    "grades",
    "payments",
    "tickets",
    "notices",
    "certificates",
    "submissions",
    "events",
    "lab",
    "leads",
    "audit",
  ];
  return (
    item.version === 1 &&
    collections.every((key) => Array.isArray(item[key])) &&
    !!item.settings &&
    typeof item.settings === "object" &&
    typeof (item.settings as Record<string, unknown>).headline === "string" &&
    !!item.permissions
  );
}

export const demoStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  snapshot: () => snapshot,
  serverSnapshot: () => server,
  hydrate() {
    if (snapshot.ready) return;
    snapshot = { ...server, ready: true, expiredSession: false };
    if (DEMO_ENABLED) {
      try {
        const raw = localStorage.getItem(DEMO_STORAGE_KEY);
        const state = raw ? (JSON.parse(raw) as DemoState) : null;
        if (state) {
          if (!isDemoState(state)) throw new Error("Estado de demostración inválido");
          snapshot.data = state;
        }
        const session =
          localStorage.getItem(SESSION_STORAGE_KEY) ?? sessionStorage.getItem(SESSION_STORAGE_KEY);
        if (session) {
          const value = JSON.parse(session) as NonNullable<DemoSession>;
          if (typeof value.profileId === "string" && value.expiresAt > Date.now())
            snapshot.session = value;
          else if (typeof value.profileId === "string" && value.expiresAt <= Date.now())
            snapshot.expiredSession = true;
        }
      } catch {
        snapshot.storageError =
          "No pudimos recuperar los datos locales. Podés restablecer la demostración.";
      }
    }
    emit();
  },
  update(change: (data: DemoState) => void, action: string) {
    if (!DEMO_ENABLED) throw new Error("Demostración deshabilitada en producción.");
    const data = structuredClone(snapshot.data);
    change(data);
    data.audit.unshift({
      id: crypto.randomUUID(),
      actorId: snapshot.session?.profileId ?? "visitor",
      action,
      createdAt: new Date().toISOString(),
    });
    snapshot = { ...snapshot, data };
    try {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(data));
    } catch {
      snapshot.storageError =
        "El almacenamiento está lleno o bloqueado. Los cambios duran solo esta sesión.";
    }
    emit();
  },
  login(profileId: string, remember: boolean) {
    if (!DEMO_ENABLED) throw new Error("Demostración deshabilitada.");
    const session = { profileId, expiresAt: Date.now() + 8 * 60 * 60 * 1000 };
    snapshot = { ...snapshot, session, expiredSession: false };
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
      (remember ? localStorage : sessionStorage).setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify(session),
      );
    } catch {
      snapshot.storageError = "La sesión de demostración se mantendrá solo en memoria.";
    }
    emit();
  },
  logout() {
    snapshot = { ...snapshot, session: null, expiredSession: false };
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {}
    emit();
  },
  reset() {
    if (!DEMO_ENABLED) return;
    try {
      localStorage.removeItem(DEMO_STORAGE_KEY);
      localStorage.removeItem(SESSION_STORAGE_KEY);
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {}
    snapshot = {
      data: structuredClone(initialState),
      session: null,
      ready: true,
      storageError: "",
      expiredSession: false,
    };
    emit();
  },
  sync(event: StorageEvent) {
    if (event.key === DEMO_STORAGE_KEY || event.key === SESSION_STORAGE_KEY) {
      snapshot = { ...snapshot, ready: false };
      demoStore.hydrate();
    }
  },
};
