/** Controls what the page can read from the visitor's browser: the preferred languages, the saved data and the path the page is opened at. */
export class BrowserFake {
  /** The functions that undo each storage fake in use, latest first. */
  private static storageRestorers: (() => void)[] = [];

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

  /** Open the page at the given path, as a visitor who types that address does, before the app starts. */
  static openPath(path: string) {
    window.history.pushState({}, "", path);
  }

  /** Block the storage, as a browser set to refuse site data does: just reading window.localStorage throws. */
  static blockStorage() {
    BrowserFake.replaceForStorage(window, "localStorage", {
      get: BrowserFake.refuseWith("SecurityError", "Access is denied."),
    });
  }

  /** Fill the storage: it can still be read, but saving anything in it throws. */
  static fillStorage() {
    BrowserFake.replaceForStorage(Storage.prototype, "setItem", {
      value: BrowserFake.refuseWith(
        "QuotaExceededError",
        "The quota has been exceeded.",
      ),
    });
  }

  /** Return a function that always throws the browser error with that name. */
  private static refuseWith(name: string, message: string) {
    /** Throw the browser error. */
    return (): never => {
      throw new DOMException(message, name);
    };
  }

  /** Replace a property the page uses to reach the storage, and remember how to put the original back. */
  private static replaceForStorage(
    target: object,
    property: string,
    fake: PropertyDescriptor,
  ) {
    const original = Object.getOwnPropertyDescriptor(target, property);
    if (!original) {
      throw new Error(`Cannot fake "${property}": the target does not own it`);
    }
    Object.defineProperty(target, property, { ...fake, configurable: true });
    BrowserFake.storageRestorers.unshift(() =>
      Object.defineProperty(target, property, original),
    );
  }

  /** Remove the faked languages and storage, so the test browser's own ones show again, clear the saved data and go back to the home page path. */
  static reset() {
    window.history.pushState({}, "", "/");
    Reflect.deleteProperty(window.navigator, "languages");
    Reflect.deleteProperty(window.navigator, "language");
    BrowserFake.storageRestorers.splice(0).forEach((restore) => restore());
    window.localStorage.clear();
  }
}
