import type { AnimatedToast, ToastInput } from "@/components/motion/animated-toast-stack";

/** Toast context value exposed to app features. */
export type ToastContextValue = {
  toasts: AnimatedToast[];
  showToast: (input: ToastInput) => string;
  updateToast: (id: string, patch: Partial<ToastInput>) => void;
  dismissToast: (id: string) => void;
  clearToasts: () => void;
};
