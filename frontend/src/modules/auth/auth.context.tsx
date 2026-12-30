"use client";
import { useDemo } from "@/modules/demo/demo.context";
export function useAuth() {
  const { data, session, ready } = useDemo();
  const profile = session
    ? (data.profiles.find((p) => p.id === session.profileId && p.active) ?? null)
    : null;
  return { profile, session, ready };
}
