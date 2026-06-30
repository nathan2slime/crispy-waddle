export type AppLanguage = "en" | "pt-BR";

const LANGUAGE_STORAGE_KEY = "mikanote-language";
const DEFAULT_LANGUAGE: AppLanguage = "en";

let currentLanguage: AppLanguage = DEFAULT_LANGUAGE;

const isAppLanguage = (value: string | null): value is AppLanguage => {
  return value === "en" || value === "pt-BR";
};

export const getStoredLanguage = () => {
  if (typeof window === "undefined") {
    return DEFAULT_LANGUAGE;
  }

  const storedLanguage = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
  currentLanguage = isAppLanguage(storedLanguage) ? storedLanguage : DEFAULT_LANGUAGE;
  document.documentElement.lang = currentLanguage;

  return currentLanguage;
};

export const getCurrentLanguage = () => currentLanguage;

export const setStoredLanguage = (language: AppLanguage) => {
  currentLanguage = language;

  if (typeof window !== "undefined") {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    document.documentElement.lang = language;
  }
};
