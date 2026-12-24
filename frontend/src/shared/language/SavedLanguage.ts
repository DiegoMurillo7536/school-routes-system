import { LanguageOptions, type Language } from "@/shared/constants";

/** Keeps the language the visitor chose in their browser, so the next visit opens in it. */
export class SavedLanguage {
  /** Return the saved language, or undefined if none can be read or the page is not available in it. */
  static read(): Language | undefined {
    try {
      const saved = window.localStorage.getItem(LanguageOptions.STORAGE_KEY);
      return LanguageOptions.IN_ORDER.find(({ language }) => language === saved)
        ?.language;
    } catch {
      // The browser can block the storage. The page then opens as on a first visit.
      return undefined;
    }
  }

  /** Save the language the visitor chose, if the browser allows it. */
  static save(language: Language) {
    try {
      window.localStorage.setItem(LanguageOptions.STORAGE_KEY, language);
    } catch {
      // The storage can be blocked or full. The language still changes, only for this visit.
    }
  }
}
