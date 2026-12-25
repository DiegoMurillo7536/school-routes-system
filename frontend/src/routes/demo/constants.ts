import { type CompanyTask, type SchoolStep } from "@/shared/constants";
import { BusSign } from "@/shared/drawings/constants";

/** The paths of the server's API. */
export class ApiPaths {
  static readonly COMPANIES = "/api/companies";
  static readonly SCHOOLS = "/api/schools";
}

/** The HTTP status codes of the server's answers that the demo tells apart. */
export class HttpStatus {
  static readonly OK = 200;
  static readonly CREATED = 201;
  static readonly CONFLICT = 409;
}

/** The most characters each field of the company form accepts, which are the server's own limits. */
export class CompanyFieldLimits {
  static readonly MAX_CHARACTERS = {
    companyName: 100,
    address: 200,
    administratorName: 100,
    role: 100,
  } as const;
}

/** The tasks offered on the route company page and the one it starts with. */
export class CompanyTaskOptions {
  static readonly DEFAULT: CompanyTask = "register";
  static readonly IN_ORDER: readonly CompanyTask[] = ["register", "choose"];
}

/** The steps to create a school and the one it starts with. */
export class SchoolStepOptions {
  static readonly DEFAULT: SchoolStep = "school";
  static readonly IN_ORDER: readonly SchoolStep[] = ["school", "companies"];
}

/** The look shared by the cards that offer a company. */
export class CompanyCardLook {
  /** The shape, colors, text and focus outline, also while the card is checked. Each component adds its own layout. */
  static readonly CLASSES =
    "rounded-control border-[1.5px] border-slate-300 bg-white text-sm wrap-anywhere text-slate-600 has-checked:border-brand-600 has-checked:bg-brand-50 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-600";
}

/** The look shared by the primary button and the primary link. */
export class PrimaryLook {
  /** The shape, colors, text and focus outline. Each component adds its own size. */
  static readonly CLASSES =
    "rounded-control bg-brand-600 px-6 font-display text-lg font-semibold text-white hover:bg-brand-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-600";
}

/** The frame of the company bus illustration. */
export class CompanyBusScene {
  /** The id of the clip path that rounds the drawing's corners, which no other element of the page may use. */
  static readonly CLIP_ID = "company-bus-scene-clip";
}

/** The measures that keep the company name inside the sign on the bus, in the units of the bus. */
export class CompanyBusSign {
  /** The room left free on each side of the name. */
  static readonly PADDING = 16;
  /** The room for the name: the sign less its padding. */
  static readonly TEXT_WIDTH = BusSign.WIDTH - 2 * CompanyBusSign.PADDING;
  static readonly MAX_FONT_SIZE = 34;
  /** The most characters of a name that are painted, counting the ellipsis that ends a shortened one. */
  static readonly MAX_CHARACTERS = 24;
  static readonly ELLIPSIS = "…";
  /** Matches a character that bold Lexend draws narrow: digits, spaces, common punctuation, lowercase letters other than "m", "w" and "æ", and the narrowest capitals. */
  static readonly NARROW_CHARACTER =
    /[\d\s.,'\-a-ln-vx-zà-åç-öø-ÿEFIJLPSTÈ-Ï]/;
  /** The most a narrow character takes, as a share of the font size. */
  static readonly NARROW_CHARACTER_EMS = 0.68;
  /** Matches the ellipsis and the other capitals, except "M", "W" and "Æ", which are wider. */
  static readonly MEDIUM_CHARACTER = /[A-DGHKNOQRUVX-ZÀ-ÅÇÐ-ÖØ-Ý…]/;
  /** The most a medium character takes, as a share of the font size. */
  static readonly MEDIUM_CHARACTER_EMS = 0.82;
  /** The room kept for any other character, as a share of the font size: that of "Œ", which is wider than "W". */
  static readonly WIDE_CHARACTER_EMS = 1.08;
}
