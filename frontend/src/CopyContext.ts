import { createContext } from "react";
import { LanguageOptions } from "./constants";
import { Translations, type PageCopy } from "./translationConstants";

/** Gives every component the page copy in the language being shown. */
export const CopyContext = createContext<PageCopy>(
  Translations.BY_LANGUAGE[LanguageOptions.DEFAULT],
);
