/** Controls what the page can read from the visitor's browser: the preferred languages and the saved data. */
export class BrowserFake {
  /** Make the browser prefer the given language, both in navigator.languages and in navigator.language. */
  static prefer(language: string) {
    Object.defineProperty(window.navigator, "languages", {
      value: Object.freeze([language]),
      configurable: true,
    });
    Object.defineProperty(window.navigator, "language", {
      value: language,
      configurable: true,
    });
  }

  /** Remove the faked languages, so the test browser's own ones show again, and clear the saved data if there is storage. */
  static reset() {
    Reflect.deleteProperty(window.navigator, "languages");
    Reflect.deleteProperty(window.navigator, "language");
    window.localStorage?.clear();
  }
}
