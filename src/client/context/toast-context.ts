import { createContext } from "react";

export interface ToastContextValue {
  pushToast: (message: string, tone?: "info" | "success") => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);
