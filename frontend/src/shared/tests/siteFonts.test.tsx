// @ts-expect-error: the project does not install the types of Node.
import { readFileSync } from "node:fs";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "@/App";
import { BrowserFake } from "@/shared/tests/BrowserFake.testSupport";
import { DesignTokens } from "@/shared/tests/DesignTokens.testSupport";

/** The two fonts of the standard, written out independently of the production styles. */
class FontStandard {
  private static readonly TOKEN_PREFIX = "--font-";
  static readonly TITLE_TOKEN = "--font-display";
  static readonly BODY_TOKEN = "--font-sans";
  /** The first font of each token. */
  static readonly TOKENS = {
    [FontStandard.TITLE_TOKEN]: "Lexend Variable",
    [FontStandard.BODY_TOKEN]: "Plus Jakarta Sans Variable",
  };

  /** Return the first font of every font token of the site by its name. */
  static siteTokens(): Record<string, string> {
    return Object.fromEntries(
      [...DesignTokens.all()]
        .filter(([token]) => token.startsWith(FontStandard.TOKEN_PREFIX))
        .map(([token, family]) => [
          token,
          family.split(",")[0].replaceAll(/["']/g, "").trim(),
        ]),
    );
  }
}

/** Tells which font token an element takes. The test browser does not load the styles, so this follows the font classes and the rules of index.css. */
class ElementFont {
  private static readonly COMMENT = /\/\*[\s\S]*?\*\//g;
  /** Matches an innermost rule and captures its selectors and its declarations. */
  private static readonly RULE = /([^{};]+)\{([^{}]*)\}/g;
  private static readonly FAMILY = /font-family:\s*var\((--font-[\w-]+)\)/;
  /** Matches a class that sets the font family, such as "font-display" or "sm:font-sans", but not a weight. */
  private static readonly CLASS =
    /(?:^|[\s:])font-(display|sans|serif|mono)(?!\S)/;

  /** Return the token of the element's own class or rule or, without them, that of its closest ancestor with one. */
  static of(element: Element): string | undefined {
    const name = ElementFont.CLASS.exec(
      element.getAttribute("class") ?? "",
    )?.[1];
    if (name) {
      return `--font-${name}`;
    }
    return (
      ElementFont.ofTag(element.localName) ??
      (element.parentElement
        ? ElementFont.of(element.parentElement)
        : undefined)
    );
  }

  /** Return the token that index.css gives to every element with that tag, if any. */
  static ofTag(tag: string): string | undefined {
    const css: string = readFileSync(DesignTokens.FILE, "utf8");
    return [
      ...css.replace(ElementFont.COMMENT, "").matchAll(ElementFont.RULE),
    ]
      .filter(([, selectors]) =>
        selectors.split(",").some((selector) => selector.trim() === tag),
      )
      .map(([, , declarations]) => ElementFont.FAMILY.exec(declarations)?.[1])
      .filter((token) => token !== undefined)
      .at(-1);
  }
}

/** Opens the pages of the site and finds their titles and buttons. */
class FontPage {
  static readonly PATHS = ["/", "/demo", "/demo/school", "/demo/company"];
  static readonly TITLES = "h1, h2, h3";
  /** The buttons, except those of the language switch, the only ones with a language, and the links with the corners of a button. */
  static readonly BUTTONS = "button:not([lang]), a.rounded-control";

  /** Open the page in Spanish and return its elements that match the selector. */
  static open(path: string, selector: string): Element[] {
    BrowserFake.prefer("es-CO");
    BrowserFake.openPath(path);
    const { container } = render(<App />);
    screen.getByRole("heading", { level: 1 });
    return [...container.querySelectorAll(selector)];
  }
}

describe("#50 S6 Use the two fonts of the site", () => {
  afterEach(() => {
    cleanup();
    BrowserFake.reset();
    document.documentElement.removeAttribute("lang");
  });

  it("#50 S6 defines only Lexend and Plus Jakarta Sans", () => {
    // Act
    const tokens = FontStandard.siteTokens();

    // Assert
    expect(tokens, `font tokens in @theme of ${DesignTokens.FILE}`).toEqual(
      FontStandard.TOKENS,
    );
  });

  it("#50 S6 writes the text of the site with Plus Jakarta Sans by default", () => {
    // Act
    const token = ElementFont.ofTag("body");

    // Assert
    expect(token, `font of body in ${DesignTokens.FILE}`).toBe(
      FontStandard.BODY_TOKEN,
    );
  });

  it.each(
    FontPage.PATHS.flatMap((path) => [
      { path, kind: "titles", selector: FontPage.TITLES },
      { path, kind: "buttons", selector: FontPage.BUTTONS },
    ]),
  )("#50 S6 writes the $kind of $path with Lexend", ({
    path,
    kind,
    selector,
  }) => {
    // Act
    const elements = FontPage.open(path, selector);

    // Assert
    const strays = elements
      .filter((element) => ElementFont.of(element) !== FontStandard.TITLE_TOKEN)
      .map((element) => `"${element.textContent}": ${ElementFont.of(element)}`);
    expect(elements, `${kind} of ${path}`).not.toEqual([]);
    expect(
      strays,
      `${kind} of ${path} without Lexend:\n${strays.join("\n")}`,
    ).toEqual([]);
  });
});
