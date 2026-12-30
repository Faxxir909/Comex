"use client";
import { createContext, useContext, useState, useCallback } from "react";
const Context = createContext<(message: string) => void>(() => {});
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState("");
  const notify = useCallback((text: string) => setMessage(text), []);
  return (
    <Context.Provider value={notify}>
      {children}
      {message && (
        <div className="toast" role="status">
          <span>{message}</span>
          <button aria-label="Cerrar aviso" onClick={() => setMessage("")}>
            ×
          </button>
        </div>
      )}
    </Context.Provider>
  );
}
export function useToast() {
  return useContext(Context);
}
export function useAction() {
  const toast = useToast();
  return (action: () => void, message = "Cambio de demostración guardado.") => {
    try {
      action();
      toast(message);
    } catch (error) {
      toast(error instanceof Error ? error.message : "No se pudo completar la acción.");
    }
  };
}
