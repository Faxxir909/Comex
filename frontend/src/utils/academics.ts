import type { CatalogEntry } from "@/modules/demo/demo.types";

export function isAssessmentAvailable(entry: CatalogEntry, now = new Date()) {
  const today = now.toISOString().slice(0, 10);
  if (entry.status !== "Publicado") return false;
  if (entry.startsAt && today < entry.startsAt) return false;
  if (entry.endsAt && today > entry.endsAt) return false;
  return true;
}

export function weekStartKey(value: string) {
  const base = new Date(`${value}T12:00:00Z`);
  const mondayOffset = (base.getUTCDay() + 6) % 7;
  base.setUTCDate(base.getUTCDate() - mondayOffset);
  return base.toISOString().slice(0, 10);
}
