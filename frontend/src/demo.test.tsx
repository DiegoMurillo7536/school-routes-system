import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "./App";
import { BrowserFake } from "./BrowserFake.testSupport";

/** What the demo page shows in Spanish, written out independently of the production constants. */
class ExpectedDemoPage {
  static readonly LINK = "Probar demo";
  static readonly PATH = "/demo";
  static readonly HEADING = "Registra tu empresa de rutas ficticia";
  static readonly NOTICE =
    "Es una prueba: usa datos inventados, porque otros visitantes podrán verlos.";
  static readonly FIELDS = [
    "Nombre de la empresa",
    "Dirección",
    "Nombre del administrador",
    "Cargo",
  ];
  static readonly SUBMIT = "Registrar empresa";
}

/** Finds the link to the demo in the site header and follows it. */
class HeaderDemoLink {
  /** Return where the header's demo link leads, or null if the header has no such link. */
  static destination() {
    const link = within(screen.getByRole("banner")).queryByRole("link", {
      name: ExpectedDemoPage.LINK,
    });
    return link?.getAttribute("href") ?? null;
  }

  /** Open the given destination as a browser does after a click on a plain link, which jsdom does not do: leave the current page and start the app at the new path. */
  static follow(destination: string) {
    cleanup();
    BrowserFake.openPath(destination);
    render(<App />);
  }
}

/** Reads what the open page shows to the visitor. */
class OpenPage {
  /** Return the text of every main heading. */
  static mainHeadings() {
    return screen
      .getAllByRole("heading", { level: 1 })
      .map((heading) => heading.textContent);
  }
}

afterEach(() => {
  BrowserFake.reset();
});

describe("#27 S1 Open the demo page from the header", () => {
  it('#27 S1 opens the company form with the made-up data notice at "/demo" from the "Probar demo" link in the header', () => {
    // Arrange
    BrowserFake.prefer("es-CO");
    render(<App />);
    expect(HeaderDemoLink.destination()).toBe(ExpectedDemoPage.PATH);

    // Act
    HeaderDemoLink.follow(ExpectedDemoPage.PATH);

    // Assert
    expect(OpenPage.mainHeadings()).toEqual([ExpectedDemoPage.HEADING]);
    expect(screen.getByText(ExpectedDemoPage.NOTICE)).toBeTruthy();
    ExpectedDemoPage.FIELDS.forEach((name) =>
      expect(screen.getByRole("textbox", { name })).toBeTruthy(),
    );
    expect(
      screen.getByRole("button", { name: ExpectedDemoPage.SUBMIT }),
    ).toBeTruthy();
  });
});
