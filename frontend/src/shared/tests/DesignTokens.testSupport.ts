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
