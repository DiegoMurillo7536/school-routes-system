// @ts-expect-error: the project does not install the types of Node.
import { readdirSync, readFileSync } from "node:fs";
import {
  ApprovedPalette,
  DesignTokens,
} from "@/shared/tests/DesignTokens.testSupport";

/** The source of a file, without its comments. */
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

  /** Return "file: value" once for each value that the first group of a pattern captures and the standard does not allow. */
  strays(uses: RegExp[], isAllowed: (value: string) => boolean): string[] {
    const values = uses
      .flatMap((use) => [...this.text.matchAll(use)])
      .map(([, value]) => value)
      .filter((value) => !isAllowed(value));
    return [...new Set(values)].map((value) => `${this.path}: ${value}`);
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
  /** Matches the Tailwind colors that the standard allows. */
  private static readonly BUILT_IN = /^(slate-\d+|white)$/;
  /** Matches what the utilities below take besides a color: a size, a side with or without its width, an alignment, a wrapping, a border style or an offset. */
  private static readonly NOT_A_COLOR =
    /^(xs|sm|base|lg|xl|[trblxy](-\d*)?|left|center|right|wrap|nowrap|balance|pretty|solid|dashed|dotted|none|offset-\d+)$/;

  /** The ways to use a color. Each pattern captures the color. */
  private static readonly USES = [
    // By name: "bg-red-500", "hover:border-t-red-500/50" or "text-[red]", but not the CSS "text-align:" or "fill-box;".
    /(?<=[\s"'`:!])(?:bg|text|(?:border|divide)(?:-[trblxy])?|outline|ring|fill|stroke|from|via|to|shadow|accent|caret|decoration|placeholder)-\[?([a-z][\w-]*)(?![\w(:;-])/g,
    // By hand, inside brackets: "text-[#123456]" or "shadow-[0_1px_0_rgb(0,0,0)]".
    /[[_]((?:#|rgb|hsl|oklch)[^\s"'`\]]+)/g,
    // By token: "var(--color-sea)".
    /\(--color-([\w-]+)/g,
  ];

  /** Return "file: color" once for each color of the files that is neither built in nor a token of the site. */
  static straysIn(files: SourceFile[]): string[] {
    const tokens = DesignTokens.all();
    return files.flatMap((file) =>
      file.strays(
        ColorStandard.USES,
        (name) =>
          ColorStandard.NOT_A_COLOR.test(name) ||
          ColorStandard.BUILT_IN.test(name) ||
          tokens.has(`${ColorStandard.TOKEN_PREFIX}${name}`),
      ),
    );
  }

  /** Return the color tokens of the site that the standard does not have. */
  static strayTokens(): string[] {
    const approved = [
      ...ApprovedPalette.ROWS.map((row) => row.token),
      ...ColorStandard.OTHER_TOKENS,
    ];
    return [...DesignTokens.all().keys()].filter(
      (token) =>
        token.startsWith(ColorStandard.TOKEN_PREFIX) &&
        !approved.includes(token),
    );
  }
}

/** Finds the text sizes that are not in the standard: xs, sm, base, lg, xl and 2xl to 6xl. */
export class TextSizeStandard {
  /** Captures a size that starts with a number, by name or by hand: "text-7xl", "sm:text-[17px]" or "text-[length:17px]". The names without a number, xs to xl, are all in the standard. */
  private static readonly USE =
    /(?<=[\s"'`:!])text-(?:\[(?:length:)?)?([\d.][^\s"'`\]/]*)/g;
  /** Matches the sizes with a number that the standard allows. */
  private static readonly ALLOWED = /^[2-6]xl$/;

  /** Return "file: size" once for each size of the files that is not in the standard. */
  static straysIn(files: SourceFile[]): string[] {
    return files.flatMap((file) =>
      file.strays([TextSizeStandard.USE], (size) =>
        TextSizeStandard.ALLOWED.test(size),
      ),
    );
  }
}

/** Finds the corners that are not in the standard. */
export class CornerStandard {
  private static readonly TOKEN_PREFIX = "--radius-";
  /** The corner tokens of the standard, written out independently of the production styles. */
  static readonly TOKENS = {
    "--radius-small": "10px",
    "--radius-control": "14px",
    "--radius-card": "20px",
    "--radius-panel": "28px",
  };
  /** Matches the names that the standard allows: its tokens, a full circle and no corner. */
  private static readonly ALLOWED = /^(small|control|card|panel|full|none)$/;

  /** The ways to use a corner. Each pattern captures the corner. */
  private static readonly USES = [
    // By name or by hand, on every side or on some: "rounded-xl", "sm:rounded-bl-small" or "rounded-[18px]".
    /(?<=[\s"'`:!])rounded-(?:(?:[trblse]|[tb][lr]|[se][se])-)?\[?([^\s"'`\]!]+)/g,
    // Without a size: "rounded".
    /(?<=[\s"'`:!])(rounded)(?![\w:-])/g,
  ];

  /** Return "file: corner" once for each corner of the files that is not in the standard. */
  static straysIn(files: SourceFile[]): string[] {
    return files.flatMap((file) =>
      file.strays(CornerStandard.USES, (corner) =>
        CornerStandard.ALLOWED.test(corner),
      ),
    );
  }

  /** Return the value of every corner token of the site by its name. */
  static siteTokens(): Record<string, string> {
    return Object.fromEntries(
      [...DesignTokens.all()].filter(([token]) =>
        token.startsWith(CornerStandard.TOKEN_PREFIX),
      ),
    );
  }
}
