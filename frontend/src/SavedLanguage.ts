import { LanguageOptions, type Language } from "./constants";

/** Keeps the language the visitor chose in their browser, so the next visit opens in it. */
export class SavedLanguage {
  /** Return the saved language, or undefined if nothing is saved or the page is not available in it. */
  static read(): Language | undefined {
    const saved = window.localStorage.getItem(LanguageOptions.STORAGE_KEY);
    return LanguageOptions.IN_ORDER.find(({ language }) => language === saved)
      ?.language;
  }

  /** Save the language the visitor chose. */
  static save(language: Language) {
    window.localStorage.setItem(LanguageOptions.STORAGE_KEY, language);
  }
}
