import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "./App";
import { BrowserFake } from "./BrowserFake.testSupport";

/** The approved copy of the test animations page and of its link, per language, written out independently of the production constants. */
class ExpectedAnimationPreview {
  static readonly SPANISH = {
    language: "Spanish",
    browserLanguage: "es-CO",
    footerLink: "Ver animaciones de prueba",
    heading: "Animaciones de prueba",
    intro: "Elige la animación que más te guste para la página principal.",
    backLink: "Volver al inicio",
  };

  static readonly ENGLISH = {
    language: "English",
    browserLanguage: "en-US",
    footerLink: "See test animations",
    heading: "Test animations",
    intro: "Choose the animation you like best for the home page.",
    backLink: "Back to the home page",
  };

  static readonly IN_EVERY_LANGUAGE = [
    ExpectedAnimationPreview.SPANISH,
    ExpectedAnimationPreview.ENGLISH,
  ];
}

/** Finds the parts of the site that link to and from the test animations page. */
class AnimationPreviewQuery {
  /** Return the link with that accessible name inside the page footer. */
  static footerLink(name: string) {
    return within(screen.getByRole("contentinfo")).getByRole("link", { name });
  }
}

afterEach(() => {
  BrowserFake.reset();
  document.documentElement.removeAttribute("lang");
});

describe("#24 S1 Open the test page from the home page", () => {
  it.each(ExpectedAnimationPreview.IN_EVERY_LANGUAGE)(
    "#24 S1 links the home page footer to /animations in $language",
    ({ browserLanguage, footerLink }) => {
      // Arrange
      BrowserFake.prefer(browserLanguage);

      // Act
      render(<App />);

      // Assert
      expect(
        AnimationPreviewQuery.footerLink(footerLink).getAttribute("href"),
      ).toBe("/animations");
    },
  );

  it.each(ExpectedAnimationPreview.IN_EVERY_LANGUAGE)(
    "#24 S1 opens the test page at /animations with its heading, intro and a link back home in $language",
    ({ browserLanguage, heading, intro, backLink }) => {
      // Arrange
      BrowserFake.prefer(browserLanguage);
      BrowserFake.openPath("/animations");

      // Act
      render(<App />);

      // Assert
      expect(
        screen.getByRole("heading", { level: 1, name: heading }),
      ).toBeTruthy();
      expect(screen.getByText(intro)).toBeTruthy();
      expect(
        screen.getByRole("link", { name: backLink }).getAttribute("href"),
      ).toBe("/");
      expect(screen.getByRole("banner")).toBeTruthy();
      expect(screen.getByRole("contentinfo")).toBeTruthy();
    },
  );
});
