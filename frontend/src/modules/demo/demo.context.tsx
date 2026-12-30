"use client";
import { useEffect, useSyncExternalStore } from "react";
import { demoStore } from "./demo.store";
export function useDemo() {
  return useSyncExternalStore(demoStore.subscribe, demoStore.snapshot, demoStore.serverSnapshot);
}
export function DemoProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    demoStore.hydrate();
    window.addEventListener("storage", demoStore.sync);
    return () => window.removeEventListener("storage", demoStore.sync);
  }, []);
  return children;
}
