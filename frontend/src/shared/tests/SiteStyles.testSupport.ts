// @ts-expect-error: the project does not install the types of Node.
import { readdirSync, readFileSync } from "node:fs";
import {
  ApprovedPalette,
  DesignTokens,
} from "@/shared/tests/DesignTokens.testSupport";

/** The source of a file, without its comments, and the styles it asks for. */
export class SourceFile {
  /** Matches a block comment, or a line comment that is not the "//" of an address. */
  private static readonly COMMENT = /\/\*[\s\S]*?\*\/|(?<!:)\/\/.*/g;

  private readonly text: string;

  /** Keep the path of the file, to name it in a failure, and its text. */
  constructor(
    readonly path: string,
    text: string,
  ) {
    this.text = text.replace(SourceFile.COMMENT, "");
  }

  /** Return what follows the given Tailwind utilities, such as "red-500" for "hover:bg-red-500/50" and "bg". The utilities are a regular expression. */
  utilityValues(utilities: string): string[] {
    const utility = new RegExp(
      `(?<=^|[\\s"'\`:!])(?:${utilities})-([^\\s"'\`]+)`,
      "g",
    );
    return this.matches(utility).map((value) =>
      value.replace(/!$/, "").replace(/\/[^\]]*$/, ""),
    );
  }

  /** Return what the first group of the pattern captures, each time it matches. */
  matches(pattern: RegExp): string[] {
    return [...this.text.matchAll(pattern)].map(([, captured]) => captured);
  }
}

/** Reads the source of the site from disk, because Vitest empties every CSS module. Tests run from the frontend folder. */
export class SiteSource {
  private static readonly ROOT = "src";
  private static readonly SOURCE_NAME = /\.(tsx?|css)$/;
  private static readonly IN_TESTS_FOLDER = /(^|\/)tests\//;

  /** Return every source file of the site, without the tests. */
  static files(): SourceFile[] {
    const paths: string[] = readdirSync(SiteSource.ROOT, { recursive: true });
    return paths
      .filter(
        (path) =>
          SiteSource.SOURCE_NAME.test(path) &&
          !SiteSource.IN_TESTS_FOLDER.test(path),
      )
      .sort()
      .map((path) => `${SiteSource.ROOT}/${path}`)
      .map((path) => new SourceFile(path, readFileSync(path, "utf8")));
  }
}

/** Finds the colors that are not in the standard. */
export class ColorStandard {
  private static readonly TOKEN_PREFIX = "--color-";
  /** The tokens that the standard has besides the approved palette: the backgrounds of the statuses, the hover of the call to action and the colors of the home page sections. */
  private static readonly OTHER_TOKENS = [
    "--color-accent-hover",
    "--color-error-soft",
    "--color-success-soft",
    "--color-warning-soft",
    "--color-sea",
    "--color-sea-foam",
    "--color-sea-ink",
    "--color-sea-deep",
    "--color-map-route",
    "--color-cream",
    "--color-sand-edge",
    "--color-meadow",
  ];
  /** Matches the colors that need no token of the site. */
  private static readonly BUILT_IN =
    /^(slate-(50|[1-9]00|950)|white|transparent|current)$/;

  /** The utilities that take a color. */
  private static readonly UTILITIES =
    "bg|text|border(?:-[trblxyse])?|divide(?:-[xy])?|outline|ring(?:-offset)?|fill|stroke|from|via|to|(?:drop-|inset-|text-)?shadow|inset-ring|accent|caret|decoration|placeholder";
  /** Matches what those utilities take that is not a color, such as a size or a side. Any other name counts as a color, so that a name without a token is found too. */
  private static readonly NOT_A_COLOR =
    /^([\d[($].*|xs|sm|base|lg|xl|left|center|right|justify|start|end|top|bottom|wrap|nowrap|balance|pretty|ellipsis|clip|none|hidden|auto|solid|dashed|dotted|double|wavy|inset|cover|contain|fixed|local|scroll|repeat|no-repeat|collapse|separate|[trblxyse]|(offset|clip|origin|blend|linear|radial|conic|spacing)-.+)$/;
  /** Matches a color written by hand inside the brackets of a utility, such as "[#123456]" or "[red]". */
  private static readonly WRITTEN_BY_HAND =
    /#[\da-f]{3,8}\b|\b(?:rgb|hsl|hwb|lab|lch|oklab|oklch)a?\([^)]*\)|(?<=^\[)[a-z]+(?=\]$)/gi;
  /** Matches the use of a color token, such as "var(--color-sea)", and captures its name. */
  private static readonly TOKEN_USE = /\(\s*--color-([\w-]+)/g;

  /** Return "file: color" once for each color of the files that is not in the standard. */
  static straysIn(files: SourceFile[]): string[] {
    const strays = files.flatMap((file) =>
      ColorStandard.colorsOf(file)
        .filter((color) => !ColorStandard.has(color))
        .map((color) => `${file.path}: ${color}`),
    );
    return [...new Set(strays)];
  }

  /** Return the color tokens of the site that the standard does not have. */
  static strayTokens(): string[] {
    return [...DesignTokens.all().keys()].filter(
      (token) =>
        token.startsWith(ColorStandard.TOKEN_PREFIX) &&
        !ColorStandard.approves(token),
    );
  }

  /** Return the colors that the file uses, by name or as they are written. */
  private static colorsOf(file: SourceFile): string[] {
    // In a style sheet, "text-decoration" is a property and not a class.
    const values = file.path.endsWith(".css")
      ? []
      : file.utilityValues(ColorStandard.UTILITIES);
    return [
      ...values.filter((value) => !ColorStandard.NOT_A_COLOR.test(value)),
      ...values
        .filter((value) => value.startsWith("["))
        .flatMap((value) => value.match(ColorStandard.WRITTEN_BY_HAND) ?? []),
      ...file.matches(ColorStandard.TOKEN_USE),
    ];
  }

  /** Say whether the color needs no token, or has one that is approved and defined. */
  private static has(color: string): boolean {
    const token = `${ColorStandard.TOKEN_PREFIX}${color}`;
    return (
      ColorStandard.BUILT_IN.test(color) ||
      (ColorStandard.approves(token) && DesignTokens.all().has(token))
    );
  }

  /** Say whether the standard has the color token. */
  private static approves(token: string): boolean {
    return (
      ColorStandard.OTHER_TOKENS.includes(token) ||
      ApprovedPalette.ROWS.some((row) => row.token === token)
    );
  }
}
