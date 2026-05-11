import { create } from "zustand";
import { persist } from "zustand/middleware";
import { translations } from "./translations";
import type { TranslationKey } from "./translations";

type Language = "en" | "ta";

interface I18nState {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
  isTamil: boolean;
}

export const useI18n = create<I18nState>()(
  persist(
    (set, get) => ({
      language: "en",
      isTamil: false,
      setLanguage: (lang: Language) =>
        set({ language: lang, isTamil: lang === "ta" }),
      t: (key: TranslationKey) => {
        const { language } = get();
        return translations[language][key] ?? translations.en[key] ?? key;
      },
    }),
    {
      name: "bono-i18n",
      partialize: (state) => ({ language: state.language }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.isTamil = state.language === "ta";
        }
      },
    },
  ),
);

// Convenience re-export for translation key type
export type { TranslationKey };
