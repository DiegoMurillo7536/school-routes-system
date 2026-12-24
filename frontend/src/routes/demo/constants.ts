import { type CompanyTask } from "../../shared/constants";

/** The paths of the server's API. */
export class ApiPaths {
  static readonly COMPANIES = "/api/companies";
}

/** The HTTP status codes of the server's answers that the demo page tells apart. */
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

/** The tasks offered on the demo page and the one it starts with. */
export class CompanyTaskOptions {
  static readonly DEFAULT: CompanyTask = "register";
  static readonly IN_ORDER: readonly CompanyTask[] = ["register", "choose"];
}

/** Named colors of the company bus illustration, named by what they paint, or by their tone when several parts share them. */
export class CompanyBusIllustrationPalette {
  static readonly SKY = "#CFE8F7";
  static readonly SUN = "#FCD34D";
  static readonly WHITE = "#FFFFFF";
  static readonly FAR_HILL = "#9ED39A";
  static readonly NEAR_HILL = "#6DBE6B";
  static readonly ASPHALT = "#475569";
  static readonly LIGHT_SLATE = "#CBD5E1";
  static readonly SHADOW = "#0F172A";
  static readonly SCHOOL_YELLOW = "#F5B700";
  static readonly LOWER_BODY = "#D99A00";
  static readonly WINDOW = "#CFE8F7";
  static readonly HEADLIGHT = "#FFF7D6";
  static readonly NAVY = "#18174F";
}

/** The frame of the company bus illustration. */
export class CompanyBusScene {
  /** The id of the clip path that rounds the drawing's corners, which no other element of the page may use. */
  static readonly CLIP_ID = "company-bus-scene-clip";
}

/** The measures that keep the company name inside the sign on the bus, in the units of the drawing. */
export class CompanyBusSign {
  /** The room for the name: the 418 units of the sign less 16 of padding on each side. */
  static readonly TEXT_WIDTH = 386;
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
