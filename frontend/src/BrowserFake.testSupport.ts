/** Controls what the page can read from the visitor's browser: the preferred languages, the saved data, the motion setting and the path the page is opened at. */
export class BrowserFake {
  /** The media query a browser answers with true when the device asks for reduced motion. */
  static readonly REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

  /** The functions that undo each storage or media fake in use, latest first. */
  private static restorers: (() => void)[] = [];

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

  /** Make the device ask for reduced motion: window.matchMedia answers true for the reduced motion query and false for any other query. */
  static preferReducedMotion() {
    const original = Object.getOwnPropertyDescriptor(window, "matchMedia");
    Object.defineProperty(window, "matchMedia", {
      value: BrowserFake.matchMediaMatching(BrowserFake.REDUCED_MOTION_QUERY),
      configurable: true,
      writable: true,
    });
    BrowserFake.restorers.unshift(() => {
      if (original) {
        Object.defineProperty(window, "matchMedia", original);
      } else {
        Reflect.deleteProperty(window, "matchMedia");
      }
    });
  }

  /** Return a window.matchMedia fake whose media query lists match only the given query and never change. */
  private static matchMediaMatching(matchingQuery: string) {
    /** Answer the query as a browser does, with a media query list that matches only when it is the matching query. */
    return (query: string): MediaQueryList =>
      ({
        media: query,
        matches: query === matchingQuery,
        onchange: null,
        addEventListener: BrowserFake.ignoreListener,
        removeEventListener: BrowserFake.ignoreListener,
        addListener: BrowserFake.ignoreListener,
        removeListener: BrowserFake.ignoreListener,
        dispatchEvent: BrowserFake.dispatchNothing,
      }) as MediaQueryList;
  }

  /** Accept a change listener and never call it, since the faked motion setting does not change during a test. */
  private static ignoreListener() {}

  /** Report that the event was not dispatched, since nothing listens to the faked media query list. */
  private static dispatchNothing() {
    return false;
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
    BrowserFake.restorers.unshift(() =>
      Object.defineProperty(target, property, original),
    );
  }

  /** Remove the faked languages, storage and motion setting, so the test browser's own ones show again, clear the saved data and go back to the home page path. */
  static reset() {
    window.history.pushState({}, "", "/");
    Reflect.deleteProperty(window.navigator, "languages");
    Reflect.deleteProperty(window.navigator, "language");
    BrowserFake.restorers.splice(0).forEach((restore) => restore());
    window.localStorage.clear();
  }
}
