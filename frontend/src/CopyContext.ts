import { createContext } from "react";
import { LanguageOptions, Translations, type PageCopy } from "./constants";

/** Gives every component the page copy in the language being shown. */
export const CopyContext = createContext<PageCopy>(
  Translations.BY_LANGUAGE[LanguageOptions.DEFAULT],
);
