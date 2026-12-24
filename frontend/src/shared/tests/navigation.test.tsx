import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "@/App";
import { BrowserFake } from "@/shared/tests/BrowserFake.testSupport";

/** The address and the title of each page in Spanish, and the header link that leads to it, written out independently of the production constants. */
class ExpectedPages {
  static readonly HOME = { path: "/", heading: "Trayo" };
  static readonly DEMO = {
    path: "/demo",
    heading: "Selecciona o registra tu empresa de rutas ficticia",
  };
  static readonly HOME_LINK = /^Logotipo de Trayo/;
  static readonly DEMO_LINK = "Probar demo";
}

/** Opens the site and reads the page that is open. */
class OpenPage {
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
    await screen.findByRole("heading", { level: 1, name: heading });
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

afterEach(() => {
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
