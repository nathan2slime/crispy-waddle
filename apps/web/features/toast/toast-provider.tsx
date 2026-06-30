"use client";

import { createContext, type PropsWithChildren, useEffect } from "react";
import {
  AnimatedToastStack,
  useAnimatedToastStack,
} from "@/components/motion/animated-toast-stack";
import { setToastPublisher } from "@/features/toast/toast-bus";
import type { ToastContextValue } from "@/features/toast/types";

/** Context used by feature code to display global app toasts. */
export const ToastContext = createContext<ToastContextValue | null>(null);

/** Provides the BeUI animated toast stack to the application. */
export const ToastProvider = ({ children }: PropsWithChildren) => {
  const toastStack = useAnimatedToastStack({ defaultDuration: 4200, limit: 5 });

  useEffect(() => {
    setToastPublisher(toastStack.showToast);

    return () => setToastPublisher(null);
  }, [toastStack.showToast]);

  return (
    <ToastContext.Provider value={toastStack}>
      {children}
      <AnimatedToastStack
        toasts={toastStack.toasts}
        onDismiss={toastStack.dismissToast}
        position="bottom-right"
        placement="fixed"
        maxVisible={4}
      />
    </ToastContext.Provider>
  );
};
