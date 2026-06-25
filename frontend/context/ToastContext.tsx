"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useRef,
  useCallback,
} from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

type ToastType = "success" | "error" | "info";

type Toast = {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
};

type ToastContextType = {
  showToast: (
    message: string,
    type?: ToastType,
    duration?: number
  ) => void;
};

const ToastContext = createContext<ToastContextType | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<Map<string, NodeJS.Timeout>>(new Map());

  /* ---------------- SHOW TOAST ---------------- */

  const showToast = useCallback(
    (message: string, type: ToastType = "success", duration = 3000) => {
      const id = crypto.randomUUID();

      const newToast: Toast = { id, message, type, duration };

      setToasts((prev) => [...prev, newToast]);

      if (duration > 0) {
        const timer = setTimeout(() => {
          removeToast(id);
        }, duration);

        timers.current.set(id, timer);
      }
    },
    []
  );

  /* ---------------- REMOVE TOAST ---------------- */

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));

    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {/* TOAST STACK */}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`
              pointer-events-auto flex items-center gap-3 min-w-[280px] px-4 py-4 rounded-2xl shadow-2xl border 
              animate-in fade-in slide-in-from-right-10 duration-300
              ${t.type === "success" ? "bg-white border-green-100 text-green-800" : ""}
              ${t.type === "error" ? "bg-white border-red-100 text-red-800" : ""}
              ${t.type === "info" ? "bg-black text-white border-neutral-800" : ""}
            `}
          >
            {t.type === "success" && (
              <CheckCircle2 size={18} className="text-green-500" />
            )}
            {t.type === "error" && (
              <AlertCircle size={18} className="text-red-500" />
            )}
            {t.type === "info" && (
              <Info size={18} className="text-blue-400" />
            )}

            <p className="text-[11px] font-black uppercase tracking-widest flex-1">
              {t.message}
            </p>

            <button
              onClick={() => removeToast(t.id)}
              className="opacity-40 hover:opacity-100 transition-opacity"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);

  if (!ctx) {
    throw new Error("useToast must be used inside ToastProvider");
  }

  return ctx;
}
