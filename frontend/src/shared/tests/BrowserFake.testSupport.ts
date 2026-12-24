import { act, cleanup } from "@testing-library/react";
import { vi } from "vitest";

/** A stand-in for the browser's IntersectionObserver that records what it watches and reports visibility only when a test scrolls. */
class FakeIntersectionObserver {
  /** Every fake observer created since the fake was installed, so a test can reach the ones watching an element. */
  static readonly created: FakeIntersectionObserver[] = [];

  /** The elements this observer currently watches. */
  readonly observed = new Set<Element>();

  /** The page's function to call with the visibility changes. */
  private readonly callback: IntersectionObserverCallback;

  /** Keep the page's callback and remember this observer. */
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    FakeIntersectionObserver.created.push(this);
  }

  /** Start watching the element. */
  observe(element: Element) {
    this.observed.add(element);
  }

  /** Stop watching the element. */
  unobserve(element: Element) {
    this.observed.delete(element);
  }

  /** Stop watching every element. */
  disconnect() {
    this.observed.clear();
  }

  /** Return no pending entries, since entries are delivered only when a test scrolls. */
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }

  /** Tell the page that each watched element that contains the given element, or is inside it, is now visible or hidden. */
  report(element: Element, isIntersecting: boolean) {
    const entries = [...this.observed]
      .filter(
        (watched) => watched.contains(element) || element.contains(watched),
      )
      .map(
        (target) =>
          ({
            target,
            isIntersecting,
            intersectionRatio: isIntersecting ? 1 : 0,
          }) as IntersectionObserverEntry,
      );
    if (entries.length > 0) {
      this.callback(entries, this as unknown as IntersectionObserver);
    }
  }
}

/** A stand-in for the window's scroll position, which the test browser keeps at zero because it has no layout. It has no page height, so it does not limit how far down the page scrolls. */
class FakeScroll {
  /** How far the window is scrolled, in pixels. */
  private static position = { left: 0, top: 0 };

  /** Make the window scroll with this fake and tell its position in both pairs of properties. */
  static install() {
    Object.defineProperty(window, "scrollTo", {
      value: FakeScroll.scrollTo,
      configurable: true,
      writable: true,
    });
    for (const property of ["scrollX", "pageXOffset"]) {
      FakeScroll.defineReader(property, "left");
    }
    for (const property of ["scrollY", "pageYOffset"]) {
      FakeScroll.defineReader(property, "top");
    }
  }

  /** Go back to the top left corner. */
  static reset() {
    FakeScroll.position = { left: 0, top: 0 };
  }

  /** Scroll at once, as window.scrollTo does with either two coordinates or an options object, where a missing side stays as it is. */
  private static scrollTo(
    this: void,
    ...args: [ScrollToOptions?] | [number, number]
  ) {
    const [first, second] = args;
    const target =
      typeof first === "number" ? { left: first, top: second } : first;
    const { left, top } = FakeScroll.position;
    FakeScroll.position = {
      left: Math.max(0, target?.left ?? left),
      top: Math.max(0, target?.top ?? top),
    };
  }

  /** Make the window property tell the current position on that side. */
  private static defineReader(property: string, side: "left" | "top") {
    Object.defineProperty(window, property, {
      /** Return the current position. */
      get: () => FakeScroll.position[side],
      configurable: true,
    });
  }
}

/** Controls what the page can read from the visitor's browser: the preferred languages, the saved data, the motion setting, the scroll position, the clock with its time zone and the path the page is opened at. */
export class BrowserFake {
  // The scroll fake is always in use, since the test browser's own scrollTo
  // only prints a "not implemented" error in every test that changes pages.
  static {
    FakeScroll.install();
  }

  /** The media query a browser answers with true when the device asks for reduced motion. */
  static readonly REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

  /** The functions that undo each storage, media or clock fake in use, latest first. */
  private static restorers: (() => void)[] = [];

  /** The sessionStorage item in which react-router keeps the scroll positions between page loads. It does not export this name. */
  private static readonly SCROLL_POSITIONS_ITEM =
    "react-router-scroll-positions";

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

  /** Open the given path, as a visitor who types that address does, before the app starts. As in a real browser, the new history entry has no state. */
  static openPath(path: string) {
    window.history.pushState(null, "", path);
  }

  /** Leave the open page as a browser does before it loads another one or the same one again: tell the page, remove it and start the next one at the top. The history and the saved data stay. */
  static leavePage() {
    window.dispatchEvent(new Event("pagehide"));
    cleanup();
    FakeScroll.reset();
  }

  /** Stop the visitor's clock at that instant, in that time zone. Only Date is faked, so timers keep running. Throw if the test environment ignores the time zone. */
  static stopClock(instant: string, timeZone: string) {
    BrowserFake.restorers.unshift(() => {
      vi.useRealTimers();
      vi.unstubAllEnvs();
    });
    vi.stubEnv("TZ", timeZone);
    vi.useFakeTimers({ toFake: ["Date"], now: new Date(instant) });
    const actual = new Intl.DateTimeFormat().resolvedOptions().timeZone;
    const inZone = new Date().toLocaleString("en", { timeZone });
    if (actual !== timeZone || new Date().toLocaleString("en") !== inZone) {
      throw new Error(`Cannot fake "${timeZone}": the zone is "${actual}"`);
    }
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

  /** Give the page a browser visibility check (IntersectionObserver) that reports nothing until a test calls scrollIntoView or scrollAway. Without this, the test browser has no IntersectionObserver at all. */
  static watchVisibility() {
    const original = Object.getOwnPropertyDescriptor(
      window,
      "IntersectionObserver",
    );
    Object.defineProperty(window, "IntersectionObserver", {
      value: FakeIntersectionObserver,
      configurable: true,
      writable: true,
    });
    BrowserFake.restorers.unshift(() => {
      FakeIntersectionObserver.created.splice(0);
      if (original) {
        Object.defineProperty(window, "IntersectionObserver", original);
      } else {
        Reflect.deleteProperty(window, "IntersectionObserver");
      }
    });
  }

  /** Scroll the element into view: every observer watching that element, an element around it or an element inside it is told, inside act(), that its watched element is now visible. */
  static scrollIntoView(element: Element) {
    BrowserFake.reportVisibility(element, true);
  }

  /** Scroll the element out of view: every observer watching that element, an element around it or an element inside it is told, inside act(), that its watched element is no longer visible. */
  static scrollAway(element: Element) {
    BrowserFake.reportVisibility(element, false);
  }

  /** Tell every fake observer about the element's new visibility, inside act() so the page finishes reacting before the test goes on. */
  private static reportVisibility(element: Element, isIntersecting: boolean) {
    act(() => {
      FakeIntersectionObserver.created.forEach((observer) =>
        observer.report(element, isIntersecting),
      );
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

  /** Remove the faked languages, storage, motion setting, visibility check and clock, so the test browser's own ones show again, clear the saved data, forget the scroll positions, scroll to the top and go back to the home page path. */
  static reset() {
    BrowserFake.openPath("/");
    Reflect.deleteProperty(window.navigator, "languages");
    Reflect.deleteProperty(window.navigator, "language");
    BrowserFake.restorers.splice(0).forEach((restore) => restore());
    window.localStorage.clear();
    window.sessionStorage.clear();
    // The router's copy in memory outlives a test, and only a saved item
    // replaces it when the next page is opened.
    window.sessionStorage.setItem(BrowserFake.SCROLL_POSITIONS_ITEM, "{}");
    FakeScroll.reset();
  }
}
