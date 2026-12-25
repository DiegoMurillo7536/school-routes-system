// @ts-expect-error: the project does not install the types of Node.
import { readFileSync } from "node:fs";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "@/App";
import { DrawingPalette } from "@/shared/drawings/constants";
import { BrowserFake } from "@/shared/tests/BrowserFake.testSupport";

/** Finds the hex colors written in the code of the src folder, tests excluded. Comments, with their JSDoc examples, do not count, because they paint nothing. */
class SourceColors {
  static readonly SHARED_PLACE = "/src/shared/drawings/constants.ts";
  /** The source text of every TypeScript file by its path. */
  private static readonly SOURCES = import.meta.glob<string>(
    ["/src/**/*.{ts,tsx}", "!/src/**/tests/**"],
    { query: "?raw", import: "default", eager: true },
  );
  /** Matches a block or line comment, but not the "//" of a web address. */
  private static readonly COMMENT = /\/\*[\s\S]*?\*\/|(?<!:)\/\/.*/g;
  private static readonly HEX_COLOR =
    /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/gi;

  /** Return the colors written in the code of the file, in order. */
  static in(path: string): string[] {
    const code = SourceColors.SOURCES[path].replace(SourceColors.COMMENT, "");
    return code.match(SourceColors.HEX_COLOR) ?? [];
  }

  /** Return each file outside the shared place that has colors, as "file: colors". */
  static outsideSharedPlace(): string[] {
    return Object.keys(SourceColors.SOURCES)
      .filter((path) => path !== SourceColors.SHARED_PLACE)
      .map((path) => ({ path, colors: SourceColors.in(path) }))
      .filter(({ colors }) => colors.length > 0)
      .map(({ path, colors }) => `${path}: ${colors.join(" ")}`);
  }
}

/** Reads the names and values of the shared palette. */
class SharedPalette {
  /** Return each value that several names share, whatever its letter case, as "value: names". */
  static repeatedValues(): string[] {
    const namesByValue = new Map<string, string[]>();
    for (const [name, color] of Object.entries(DrawingPalette)) {
      const value = color.toUpperCase();
      namesByValue.set(value, [...(namesByValue.get(value) ?? []), name]);
    }
    return [...namesByValue]
      .filter(([, names]) => names.length > 1)
      .map(([value, names]) => `${value}: ${names.join(", ")}`);
  }
}

/** Reads the font of the site and the font of each text painted on its drawings. */
class DrawingTexts {
  static readonly SITE_FONT = "Lexend Variable";
  /** The pages with drawings, each with the title that shows it is open. */
  static readonly PAGES = [
    { path: "/", heading: "Trayo" },
    {
      path: "/demo/company",
      heading: "Selecciona o registra tu empresa de rutas ficticia",
    },
    { path: "/demo/school", heading: "Arma tu colegio ficticio" },
  ];

  /** Return the first name of the display font in index.css, read from disk because Vitest empties every CSS module. Tests run from the frontend folder. */
  static displayFont(): string | undefined {
    const css: string = readFileSync("src/index.css", "utf8");
    const family = /--font-display:\s*([^;]+);/.exec(css)?.[1];
    return family && DrawingTexts.firstName(family);
  }

  /** Open the page in Spanish and return every text painted on its drawings. */
  static openPage({ path, heading }: { path: string; heading: string }) {
    cleanup();
    BrowserFake.prefer("es-CO");
    BrowserFake.openPath(path);
    const { container } = render(<App />);
    screen.getByRole("heading", { level: 1, name: heading });
    return [...container.querySelectorAll("svg text")].map((text) => ({
      page: path,
      words: text.textContent,
      family:
        text.closest("[font-family]")?.getAttribute("font-family") ?? "none",
    }));
  }

  /** Return the first font name of a font family list, without quotes. */
  static firstName(family: string): string {
    return family.split(",")[0].trim().replace(/^["']|["']$/g, "");
  }
}

describe("#39 S5 Use one set of colors and one font", () => {
  afterEach(() => {
    cleanup();
    BrowserFake.reset();
    document.documentElement.removeAttribute("lang");
  });

  it("#39 S5 defines each color once, in the palette of the shared drawings", () => {
    // Act
    const strayColors = SourceColors.outsideSharedPlace();
    const sharedColors = SourceColors.in(SourceColors.SHARED_PLACE);
    const repeatedValues = SharedPalette.repeatedValues();

    // Assert
    expect
      .soft(sharedColors, "colors of the shared constants, all in DrawingPalette")
      .toEqual(Object.values(DrawingPalette));
    expect
      .soft(
        repeatedValues,
        `colors with several names in DrawingPalette:\n${repeatedValues.join("\n")}`,
      )
      .toEqual([]);
    expect(
      strayColors,
      `files with colors outside ${SourceColors.SHARED_PLACE}:\n${strayColors.join("\n")}`,
    ).toEqual([]);
  });

  it("#39 S5 paints every word and number of the drawings with the font of the site", () => {
    // Act
    const siteFont = DrawingTexts.displayFont();
    const textsByPage = DrawingTexts.PAGES.map((page) =>
      DrawingTexts.openPage(page),
    );

    // Assert
    expect
      .soft(siteFont, "--font-display in index.css")
      .toBe(DrawingTexts.SITE_FONT);
    textsByPage.forEach((texts, index) => {
      const { path } = DrawingTexts.PAGES[index];
      expect.soft(texts, `texts drawn on ${path}`).not.toHaveLength(0);
    });
    const wrongTexts = textsByPage
      .flat()
      .filter(
        ({ family }) =>
          DrawingTexts.firstName(family) !== DrawingTexts.SITE_FONT,
      )
      .map(({ page, words, family }) => `${page} "${words}": ${family}`);
    expect(
      wrongTexts,
      `texts without the font of the site:\n${wrongTexts.join("\n")}`,
    ).toEqual([]);
  });
});
