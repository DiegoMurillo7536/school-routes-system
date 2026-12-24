import { LanguageOptions, type Language } from "@/shared/constants";

/** Chooses the page's language from what the visitor's browser prefers. */
export class BrowserLanguage {
  /** Return English if the browser's first preferred language is English, and the default language otherwise. */
  static preferred(): Language {
    const firstPreference = navigator.languages?.[0] ?? "";
    return LanguageOptions.ENGLISH_TAG.test(firstPreference)
      ? "en"
      : LanguageOptions.DEFAULT;
  }
}
