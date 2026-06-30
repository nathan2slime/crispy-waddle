import type { ToastInput } from "@/components/motion/animated-toast-stack";

type ToastPublisher = (input: ToastInput) => string;

let toastPublisher: ToastPublisher | null = null;

/** Registers the app toast publisher for non-React utilities like Axios interceptors. */
export const setToastPublisher = (publisher: ToastPublisher | null) => {
  toastPublisher = publisher;
};

/** Emits a toast from code that cannot call React hooks. */
export const showGlobalToast = (input: ToastInput) => {
  return toastPublisher?.(input) ?? null;
};
