"use client";
import { demoStore } from "@/modules/demo/demo.store";
import { useDemo } from "@/modules/demo/demo.context";
import { DEMO_ENABLED } from "@/modules/demo/demo.config";
export function DemoBanner() {
  const { data, storageError } = useDemo();
  return (
    <>
      <div className="preview-bar">
        {DEMO_ENABLED
          ? data.settings.banner
          : "Prototipo de demostración deshabilitado en producción"}
        <span className="demo-label">Sin operaciones reales</span>
      </div>
      {storageError && (
        <div className="storage-warning" role="alert">
          {storageError}{" "}
          <button className="text-link" onClick={() => demoStore.reset()}>
            Restablecer demo
          </button>
        </div>
      )}
    </>
  );
}
