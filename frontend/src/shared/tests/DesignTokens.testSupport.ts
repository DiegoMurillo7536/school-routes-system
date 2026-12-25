// @ts-expect-error: the project does not install the types of Node.
import { readFileSync } from "node:fs";

/** Reads the design tokens of the site from disk, because Vitest empties every CSS module. Tests run from the frontend folder. */
export class DesignTokens {
  static readonly FILE = "src/index.css";
  private static readonly COMMENT = /\/\*[\s\S]*?\*\//g;
  /** Matches a "@theme" block and captures its declarations. */
  private static readonly THEME = /@theme[^{]*\{([^}]*)\}/g;
  /** Matches a declaration and captures the name and the value of its token. */
  private static readonly TOKEN = /(--[\w-]+)\s*:\s*([^;]+);/g;

  /** Return the value of every token by its name, such as "--color-accent". As in CSS, the last value of a repeated token wins. */
  static all(): Map<string, string> {
    const css: string = readFileSync(DesignTokens.FILE, "utf8");
    const declarations = [
      ...css
        .replace(DesignTokens.COMMENT, "")
        .matchAll(DesignTokens.THEME),
    ]
      .map(([, block]) => block)
      .join("\n");
    return new Map(
      [...declarations.matchAll(DesignTokens.TOKEN)].map(
        ([, name, value]): [string, string] => [name, value.trim()],
      ),
    );
  }
}

/** The colors of the approved palette, "Azul ruta", written out independently of the production styles. */
export class ApprovedPalette {
  static readonly ROWS = [
    { name: "Brand 950", token: "--color-brand-950", value: "#18174F" },
    { name: "Brand 700", token: "--color-brand-700", value: "#312CD5" },
    { name: "Brand 600", token: "--color-brand-600", value: "#3C3AF1" },
    { name: "Brand 300", token: "--color-brand-300", value: "#9EB3FF" },
    { name: "Brand 100", token: "--color-brand-100", value: "#DEE7FF" },
    { name: "Brand 50", token: "--color-brand-50", value: "#EDF2FF" },
    { name: "Accent", token: "--color-accent", value: "#F5B700" },
    { name: "Error", token: "--color-error", value: "#B42318" },
    { name: "Success", token: "--color-success", value: "#166534" },
    { name: "Warning", token: "--color-warning", value: "#92400E" },
  ];
}

/** Measures how well a text reads on its background, as WCAG defines it. */
export class Contrast {
  /** The least that WCAG AA accepts for a text of any size. */
  static readonly MINIMUM = 4.5;

  /** Return the contrast between two colors written as "#rrggbb", from 1 to 21. */
  static between(color: string, other: string): number {
    const [darker, lighter] = [color, other]
      .map(Contrast.luminance)
      .sort((a, b) => a - b);
    return (lighter + 0.05) / (darker + 0.05);
  }

  /** Return the relative luminance of a color, from 0 for black to 1 for white. */
  private static luminance(color: string): number {
    const [red, green, blue] = [1, 3, 5]
      .map((start) => parseInt(color.slice(start, start + 2), 16) / 255)
      .map((channel) =>
        channel <= 0.04045
          ? channel / 12.92
          : ((channel + 0.055) / 1.055) ** 2.4,
      );
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  }
}

/** The texts of the site and the backgrounds they are on. None of them is translucent. */
export class TextPairs {
  /** The colors that come from Tailwind. It defines the slate shades in oklch; these are the same colors in hex. */
  private static readonly TAILWIND: Record<string, string> = {
    white: "#ffffff",
    "slate-50": "#f8fafc",
    "slate-100": "#f1f5f9",
    "slate-500": "#62748e",
    "slate-600": "#45556c",
    "slate-700": "#314158",
    "slate-800": "#1d293d",
  };

  /** The text colors that the site uses on each background, with those of hovers and placeholders. */
  private static readonly TEXTS_BY_BACKGROUND = {
    white: [
      "brand-950",
      "brand-700",
      "brand-600",
      "slate-800",
      "slate-700",
      "slate-600",
      "slate-500",
      "error",
      "success",
    ],
    "slate-50": ["slate-500"],
    "slate-100": ["slate-700"],
    "brand-950": ["white", "brand-100", "brand-300"],
    "brand-700": ["white"],
    "brand-600": ["white"],
    "brand-100": ["brand-950"],
    "brand-50": ["brand-950", "slate-700", "slate-600"],
    accent: ["brand-950"],
    "accent-hover": ["brand-950"],
    "error-soft": ["error"],
    "success-soft": ["success"],
    "warning-soft": ["warning"],
    sea: ["sea-deep", "sea-ink"],
    cream: ["brand-950", "slate-700", "slate-600", "warning"],
    meadow: ["brand-950", "slate-700"],
  };

  /** One row for each text and background pair. */
  static readonly ROWS = Object.entries(TextPairs.TEXTS_BY_BACKGROUND).flatMap(
    ([background, texts]) => texts.map((text) => ({ text, background })),
  );

  /** Return the value of a color by its name, such as "brand-600" or "slate-500". */
  static valueOf(name: string): string {
    return DesignTokens.all().get(`--color-${name}`) ?? TextPairs.TAILWIND[name];
  }
}
