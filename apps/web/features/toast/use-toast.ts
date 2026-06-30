"use client";

import { useContext } from "react";
import { ToastContext } from "@/features/toast/toast-provider";

/** Returns the global BeUI toast stack API. */
export const useToast = () => {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used within ToastProvider.");
  }

  return context;
};
