import { createContext } from "react";
import { LanguageOptions, type Language } from "@/shared/constants";
import {
  Translations,
  type PageCopy,
} from "@/shared/language/translationConstants";

/** What every component can reach: the language being shown, the page copy in it and how to choose another one. */
export interface LanguageContextValue {
  language: Language;
  copy: PageCopy;
  chooseLanguage: (language: Language) => void;
}

/** Gives every component the language being shown. Without a LanguageProvider, it is the default one and cannot change. */
export const LanguageContext = createContext<LanguageContextValue>({
  language: LanguageOptions.DEFAULT,
  copy: Translations.BY_LANGUAGE[LanguageOptions.DEFAULT],
  /** Do nothing, because only a LanguageProvider can change the language. */
  chooseLanguage: () => {},
});
