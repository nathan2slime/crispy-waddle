"use client";

import type { PropsWithChildren } from "react";
import { Provider } from "react-redux";
import { I18nProvider } from "@/features/i18n/i18n-provider";
import { ToastProvider } from "@/features/toast/toast-provider";
import { store } from "@/lib/store";

/**
 * Connects Next.js routes to Redux and RTK Query.
 *
 * @param props - Provider props containing the current route tree.
 * @returns Route tree wrapped with shared frontend providers.
 */
export const Providers = ({ children }: PropsWithChildren) => {
  return (
    <Provider store={store}>
      <I18nProvider>
        <ToastProvider>{children}</ToastProvider>
      </I18nProvider>
    </Provider>
  );
};
