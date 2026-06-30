"use client";

import { createContext, type PropsWithChildren, useEffect, useState } from "react";
import { type DictionaryKey, dictionaries } from "@/features/i18n/dictionaries";
import {
  type AppLanguage,
  getStoredLanguage,
  setStoredLanguage,
} from "@/features/i18n/language-store";

type I18nContextValue = {
  language: AppLanguage;
  setLanguage: (language: AppLanguage) => void;
  t: (key: DictionaryKey) => string;
};

export const I18nContext = createContext<I18nContextValue | null>(null);

/** Provides app language state and translations. */
export const I18nProvider = ({ children }: PropsWithChildren) => {
  const [language, setLanguageState] = useState<AppLanguage>("en");

  useEffect(() => {
    setLanguageState(getStoredLanguage());
  }, []);

  const setLanguage = (nextLanguage: AppLanguage) => {
    setStoredLanguage(nextLanguage);
    setLanguageState(nextLanguage);
  };

  const value = {
    language,
    setLanguage,
    t: (key: DictionaryKey) => dictionaries[language][key],
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};
