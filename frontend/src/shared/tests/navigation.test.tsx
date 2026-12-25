import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "@/App";
import { BrowserFake } from "@/shared/tests/BrowserFake.testSupport";

/** The address and the title of each page in Spanish, and the header link that leads to it, written out independently of the production constants. */
class ExpectedPages {
  static readonly HOME = { path: "/", heading: "Trayo" };
  static readonly DEMO = {
    path: "/demo",
    heading: "¿Hacia dónde va tu ruta?",
  };
  static readonly HOME_LINK = /^Logotipo de Trayo/;
  static readonly DEMO_LINK = "Probar demo";
}

/** The texts of the site in English, written out independently of the production constants. */
class ExpectedEnglish {
  static readonly LANGUAGE_BUTTON = "English";
  static readonly DEMO_LINK = "Try demo";
  static readonly DEMO_HEADING = "Where is your route headed?";
  /** The text under the title of the home page, since that title is the same in both languages. */
  static readonly HOME_DESCRIPTION =
    "A system to organize school routes and keep families informed.";
}

/** Opens the site and reads the page that is open. */
class OpenPage {
  /** How long to wait for a page, in milliseconds. On a busy computer a page change can take almost the default second, so the limit is longer, but below the 5 seconds that Vitest gives a whole test. A page that arrives sooner ends the wait at once. */
  private static readonly WAIT_LIMIT_MS = 3000;

  /** Open the site at the home page, in a browser that prefers Spanish. */
  static startAtHome() {
    BrowserFake.prefer("es");
    BrowserFake.openPath(ExpectedPages.HOME.path);
    render(<App />);
  }

  /** Return the address and the title of the open page. */
  static current() {
    return {
      path: window.location.pathname,
      heading: screen.getByRole("heading", { level: 1 }).textContent,
    };
  }

  /** Wait until the page with that title is shown. */
  static async waitFor(heading: string) {
    await screen.findByRole(
      "heading",
      { level: 1, name: heading },
      { timeout: OpenPage.WAIT_LIMIT_MS },
    );
  }

  /** Let any page change that is still pending finish. */
  static async settle() {
    await act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));
  }
}

/** Loads the whole site again, as the browser does when the visitor does not use a link of the site. */
class FullLoad {
  /** Type an address in the tab of the open page. */
  static async typeAddress(path: string) {
    BrowserFake.leavePage();
    BrowserFake.openPath(path);
    await FullLoad.start();
  }

  /** Reload the open page, which keeps its history entry. */
  static async reload() {
    BrowserFake.leavePage();
    await FullLoad.start();
  }

  /** Go back to a page that was open before the last full load, which keeps its history entry. */
  static async goBack() {
    BrowserFake.leavePage();
    const arrival = new Promise((resolve) =>
      window.addEventListener("popstate", resolve, { once: true }),
    );
    window.history.back();
    await arrival;
    await FullLoad.start();
  }

  /** Start the site at the current address and let it finish opening. */
  private static async start() {
    render(<App />);
    await OpenPage.settle();
  }
}

/** Clicks the links of the site and tells who handles each click: the site or the browser. */
class LinkClick {
  /** Click the link with that name, holding the given keys, and say whether the site left the click to the browser, which then loads the address. The test browser cannot load pages, so the click is stopped after the site has handled it. */
  static isLeftToBrowser(name: string | RegExp, keys: MouseEventInit = {}) {
    const link = screen.getByRole("link", { name });
    let isLeft: boolean | null = null;
    /** Record whether the site prevented the browser's own navigation, and then prevent it. */
    const recordAndStop = (event: Event) => {
      isLeft = !event.defaultPrevented;
      event.preventDefault();
    };
    window.addEventListener("click", recordAndStop, { once: true });
    try {
      fireEvent.click(link, keys);
    } finally {
      window.removeEventListener("click", recordAndStop);
    }
    return isLeft;
  }
}

/** Tells where the keyboard focus is and how the site moved it. */
class KeyboardFocus {
  /** Say what has the focus: nothing (the body), the title of the open page, or the tag of another element. */
  static current() {
    const focused = document.activeElement;
    if (!focused || focused === document.body) {
      return "nothing";
    }
    return focused === KeyboardFocus.title()
      ? "the page title"
      : focused.localName;
  }

  /** Say whether the title of the open page can be reached with the Tab key. */
  static isTitleInTabOrder() {
    return KeyboardFocus.title().tabIndex >= 0;
  }

  /** Watch the calls that move the focus, which still move it, and return a function that says whether each call on the title of the open page asked the browser not to scroll. The test browser never scrolls to the focused element, so the scroll position alone cannot tell. */
  static watchScrollRequests() {
    const focus = vi.spyOn(HTMLElement.prototype, "focus");
    /** Return one answer for each time the title of the open page was focused. */
    return () =>
      focus.mock.calls
        .filter(
          (_, index) => focus.mock.contexts[index] === KeyboardFocus.title(),
        )
        .map(([options]) => options?.preventScroll === true);
  }

  /** Return the title of the open page. */
  private static title() {
    return screen.getByRole("heading", { level: 1 });
  }
}

afterEach(() => {
  vi.restoreAllMocks();
  BrowserFake.reset();
});

describe("#35 S1 Change the page without reloading the site", () => {
  it("#35 S1 opens the demo from its link and the home page from the logo without loading the site again", async () => {
    // Arrange
    OpenPage.startAtHome();
    const header = screen.getByRole("banner");

    // Act
    const isDemoLoaded = LinkClick.isLeftToBrowser(ExpectedPages.DEMO_LINK);

    // Assert
    expect(isDemoLoaded, "the browser loads the demo page").toBe(false);
    await OpenPage.waitFor(ExpectedPages.DEMO.heading);
    expect(OpenPage.current()).toEqual(ExpectedPages.DEMO);
    expect(screen.getByRole("banner")).toBe(header);

    // Act
    const isHomeLoaded = LinkClick.isLeftToBrowser(ExpectedPages.HOME_LINK);

    // Assert
    expect(isHomeLoaded, "the browser loads the home page").toBe(false);
    await OpenPage.waitFor(ExpectedPages.HOME.heading);
    expect(OpenPage.current()).toEqual(ExpectedPages.HOME);
    expect(screen.getByRole("banner")).toBe(header);
  });

  it.each([
    { key: "Ctrl", keys: { ctrlKey: true } },
    { key: "Cmd", keys: { metaKey: true } },
  ])(
    "#35 S1 leaves a click with $key to the browser, which opens a new tab",
    async ({ keys }) => {
      // Arrange
      OpenPage.startAtHome();

      // Act
      const isLeft = LinkClick.isLeftToBrowser(ExpectedPages.DEMO_LINK, keys);
      await OpenPage.settle();

      // Assert
      expect(isLeft, "the browser handles the click").toBe(true);
      expect(OpenPage.current()).toEqual(ExpectedPages.HOME);
    },
  );
});

describe("#35 S2 Go back and forward", () => {
  it("#35 S2 shows the home page with the back button and the demo again with the forward button", async () => {
    // Arrange
    OpenPage.startAtHome();
    LinkClick.isLeftToBrowser(ExpectedPages.DEMO_LINK);
    await OpenPage.waitFor(ExpectedPages.DEMO.heading);

    // Act
    window.history.back();

    // Assert
    await OpenPage.waitFor(ExpectedPages.HOME.heading);
    expect(OpenPage.current()).toEqual(ExpectedPages.HOME);

    // Act
    window.history.forward();

    // Assert
    await OpenPage.waitFor(ExpectedPages.DEMO.heading);
    expect(OpenPage.current()).toEqual(ExpectedPages.DEMO);
  });
});

describe("#35 S3 Start at the top of the new page", () => {
  it("#35 S3 shows the demo from the top, and the home page where the visitor was after going back", async () => {
    // Arrange
    const homePosition = 1200;
    OpenPage.startAtHome();
    window.scrollTo(0, homePosition);

    // Act
    LinkClick.isLeftToBrowser(ExpectedPages.DEMO_LINK);
    await OpenPage.waitFor(ExpectedPages.DEMO.heading);
    await OpenPage.settle();

    // Assert
    expect(window.scrollY, "the scroll position on the demo page").toBe(0);

    // Act
    window.history.back();
    await OpenPage.waitFor(ExpectedPages.HOME.heading);
    await OpenPage.settle();

    // Assert
    expect(window.scrollY, "the scroll position back on the home page").toBe(
      homePosition,
    );
  });
});

describe("#35 S3.2 Start at the top when the address is typed", () => {
  it("#35 S3.2 shows the demo from the top when its address is typed, and keeps the position of each page on reload and on going back", async () => {
    // Arrange
    const homePosition = 1200;
    const demoPosition = 300;
    OpenPage.startAtHome();
    window.scrollTo(0, homePosition);

    // Act
    await FullLoad.typeAddress(ExpectedPages.DEMO.path);

    // Assert
    expect(OpenPage.current()).toEqual(ExpectedPages.DEMO);
    expect(window.scrollY, "the scroll position on the demo page").toBe(0);

    // Act
    window.scrollTo(0, demoPosition);
    await FullLoad.reload();

    // Assert
    expect(OpenPage.current()).toEqual(ExpectedPages.DEMO);
    expect(window.scrollY, "the scroll position after reloading").toBe(
      demoPosition,
    );

    // Act
    await FullLoad.goBack();

    // Assert
    expect(OpenPage.current()).toEqual(ExpectedPages.HOME);
    expect(window.scrollY, "the scroll position back on the home page").toBe(
      homePosition,
    );
  });
});

describe("#35 S4 Tell screen readers that the page changed", () => {
  it("#35 S4 moves the focus to the title of the new page, and keeps the scroll position on going back", async () => {
    // Arrange
    const homePosition = 1200;
    const readScrollPrevented = KeyboardFocus.watchScrollRequests();

    // Act
    OpenPage.startAtHome();
    await OpenPage.settle();

    // Assert
    expect(KeyboardFocus.current(), "the focus when the site opens").toBe(
      "nothing",
    );
    expect(KeyboardFocus.isTitleInTabOrder()).toBe(false);

    // Act
    window.scrollTo(0, homePosition);
    LinkClick.isLeftToBrowser(ExpectedPages.DEMO_LINK);
    await OpenPage.waitFor(ExpectedPages.DEMO.heading);
    await OpenPage.settle();

    // Assert
    expect(KeyboardFocus.current(), "the focus on the demo page").toBe(
      "the page title",
    );
    expect(KeyboardFocus.isTitleInTabOrder()).toBe(false);

    // Act
    window.history.back();
    await OpenPage.waitFor(ExpectedPages.HOME.heading);
    await OpenPage.settle();

    // Assert
    expect(KeyboardFocus.current(), "the focus back on the home page").toBe(
      "the page title",
    );
    expect(KeyboardFocus.isTitleInTabOrder()).toBe(false);
    expect(window.scrollY, "the scroll position back on the home page").toBe(
      homePosition,
    );
    const scrollPrevented = readScrollPrevented();
    expect(scrollPrevented).not.toHaveLength(0);
    expect(scrollPrevented, "focusing the title must not scroll").not.toContain(
      false,
    );
  });
});

describe("#35 S5 Keep the chosen language", () => {
  it.each([
    {
      condition: "the browser saves the choice",
      /** Leave the storage of the browser as it is. */
      prepareStorage: () => {},
    },
    {
      condition: "the browser refuses to save the choice",
      prepareStorage: BrowserFake.blockStorage,
    },
  ])(
    "#35 S5 shows the demo in the language chosen on the home page, and the home page too after going back, when $condition",
    async ({ prepareStorage }) => {
      // Arrange
      prepareStorage();
      OpenPage.startAtHome();
      expect(document.documentElement.lang).toBe("es");
      fireEvent.click(
        screen.getByRole("button", { name: ExpectedEnglish.LANGUAGE_BUTTON }),
      );

      // Act
      LinkClick.isLeftToBrowser(ExpectedEnglish.DEMO_LINK);
      await OpenPage.settle();

      // Assert
      expect(OpenPage.current()).toEqual({
        path: ExpectedPages.DEMO.path,
        heading: ExpectedEnglish.DEMO_HEADING,
      });
      expect(document.documentElement.lang).toBe("en");

      // Act
      window.history.back();
      await OpenPage.waitFor(ExpectedPages.HOME.heading);
      await OpenPage.settle();

      // Assert
      expect(OpenPage.current()).toEqual(ExpectedPages.HOME);
      expect(
        screen.queryByText(ExpectedEnglish.HOME_DESCRIPTION),
        "the English description on the home page",
      ).not.toBeNull();
      expect(document.documentElement.lang).toBe("en");
    },
  );
});
