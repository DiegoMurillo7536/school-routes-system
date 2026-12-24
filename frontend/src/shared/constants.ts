/** The product name, which is the same in every language. */
export class ProductName {
  static readonly FULL = "Trayo";
  /** The name without its last letter, which the wordmark shows in an accent color. */
  static readonly WORDMARK_START = ProductName.FULL.slice(0, -1);
  static readonly WORDMARK_ACCENT = ProductName.FULL.slice(-1);
}

/** The paths of the site's pages. Every path other than the demo's shows the home page. */
export class PagePaths {
  static readonly HOME = "/";
  static readonly DEMO = "/demo";
  /** The router's pattern for every path without its own page. */
  static readonly ANY_OTHER = "*";
}

/** What the visitor can do on the demo page to select a company: register a new one or choose an existing one. */
export type CompanyTask = "register" | "choose";

/** The languages the page is available in, as the codes used in the page's lang attribute. */
export type Language = "es" | "en";

/** The languages offered in the header, the default one, how to recognize English in a browser and where the choice is saved. */
export class LanguageOptions {
  static readonly DEFAULT: Language = "es";
  /** Matches the browser language tags for English, with or without a region, such as "en" and "en-US". */
  static readonly ENGLISH_TAG = /^en(-|$)/i;
  /** The localStorage key that holds the language the visitor chose. */
  static readonly STORAGE_KEY = "trayo.language";
  /** Each language with its visible label and its own name, which is the same in every page language. */
  static readonly IN_ORDER: readonly {
    language: Language;
    label: string;
    name: string;
  }[] = [
    { language: "es", label: "ES", name: "Español" },
    { language: "en", label: "EN", name: "English" },
  ];
}

/** Named colors of the Trayo logo. */
export class TrayoLogoPalette {
  static readonly BRAND_BLUE = "#3C3AF1";
  static readonly WHITE = "#FFFFFF";
  static readonly SCHOOL_YELLOW = "#F5B700";
}
