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
}

/** The paths of the server's API. */
export class ApiPaths {
  static readonly COMPANIES = "/api/companies";
}

/** The HTTP status codes of the server's answers that the site tells apart. */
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

/** What the visitor can do on the demo page to select a company: register a new one or choose an existing one. */
export type CompanyTask = "register" | "choose";

/** The tasks offered on the demo page and the one it starts with. */
export class CompanyTaskOptions {
  static readonly DEFAULT: CompanyTask = "register";
  static readonly IN_ORDER: readonly CompanyTask[] = ["register", "choose"];
}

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

/** Symbols drawn as text in the assistant illustration, which are the same in every language. */
export class AssistantIllustrationSymbols {
  static readonly QUESTION_MARK = "?";
}

/** Named colors of the Trayo logo. */
export class TrayoLogoPalette {
  static readonly BRAND_BLUE = "#3C3AF1";
  static readonly WHITE = "#FFFFFF";
  static readonly SCHOOL_YELLOW = "#F5B700";
}

/** Named colors of the process step islands, grouped by what they paint. */
export class ProcessIllustrationPalette {
  static readonly SAND = "#F6D58E";
  static readonly ISLAND_GRASS = "#6CBF73";
  static readonly GRASS_TUFT = "#4CAF5E";
  static readonly WHITE = "#FFFFFF";
  static readonly BRAND_BLUE = "#3C3AF1";
  static readonly NAVY = "#18174F";
  static readonly SKETCH_LINE = "#94A3B8";
  static readonly FAINT_LINE = "#CBD5E1";
  static readonly OUTLINE = "#475569";
  static readonly AMBER_OUTLINE = "#B45309";
  static readonly DEEP_SKIN = "#8D5524";
  static readonly TAN_SKIN = "#C68642";
  static readonly MONITOR_SKIN = "#E0AC69";
  static readonly LIGHT_SKIN = "#F1C27D";
  static readonly BLACK_HAIR = "#111827";
  static readonly BROWN_HAIR = "#7C4A1E";
  static readonly MONITOR_HAIR = "#5B3A1A";
  static readonly TUTOR_PURPLE = "#7C3AED";
  static readonly SKY_SHIRT = "#0EA5E9";
  static readonly GREEN_SHIRT = "#10B981";
  static readonly PINK_SHIRT = "#EC4899";
  static readonly SCHOOL_YELLOW = "#F5B700";
  static readonly CHILD_TROUSERS = "#1E3A8A";
  static readonly RED_BACKPACK = "#EF4444";
  static readonly SAFETY_VEST = "#FB923C";
  static readonly VEST_STRIPE = "#FEF3C7";
  static readonly SCHOOL_WALL = "#FDE68A";
  static readonly SCHOOL_ROOF = "#B5542B";
  static readonly DOOR = "#8A5A2B";
  static readonly WINDOW = "#CFE8F7";
  static readonly CHECK_BACKGROUND = "#DCFCE7";
  static readonly CHECK_GREEN = "#16A34A";
  static readonly PHONE_SCREEN = "#EDF2FF";
  static readonly PHONE_BAR = "#C3D2FF";
  static readonly ALERT_RED = "#B42318";
  static readonly BELL = "#FCD34D";
  static readonly BELL_RING = "#F59E0B";
  static readonly HOME_GREEN = "#15803D";
  static readonly HEART = "#EF4444";
}

/** Named colors of the hero illustration, grouped by what they paint. */
export class HeroIllustrationPalette {
  static readonly SUN = "#FCD34D";
  static readonly WHITE = "#FFFFFF";
  static readonly FAR_HILL = "#BBE3B5";
  static readonly GRASS = "#86C98C";
  static readonly TREE_TRUNK = "#8A5A2B";
  static readonly DARK_LEAVES = "#3F9A4E";
  static readonly LIGHT_LEAVES = "#4CAF5E";
  static readonly SIDEWALK = "#E2E8F0";
  static readonly ROAD = "#64748B";
  static readonly LANE_MARKING = "#F8FAFC";
  static readonly SIGN_POLE = "#475569";
  static readonly BRAND_BLUE = "#3C3AF1";
  static readonly SHADOW = "#0F172A";
  static readonly SCHOOL_YELLOW = "#F5B700";
  static readonly BUS_WINDOW = "#EDF2FF";
  static readonly BUS_DOOR_SEAM = "#C3D2FF";
  static readonly NAVY = "#18174F";
  static readonly HEADLIGHT = "#FFF7D6";
  static readonly BUMPER = "#334155";
  static readonly INK = "#1E293B";
  static readonly HUBCAP = "#CBD5E1";
  static readonly CHEEK = "#F9A8A8";
  static readonly CHILD_TROUSERS = "#1E3A8A";
  static readonly CHILD_SKIN = "#F1C27D";
  static readonly CHILD_HAIR = "#111827";
  static readonly MONITOR_UNIFORM = "#7C3AED";
  static readonly MONITOR_SKIN = "#E0AC69";
  static readonly MONITOR_HAIR = "#5B3A1A";
  static readonly SAFETY_VEST = "#FB923C";
  static readonly VEST_STRIPE = "#FEF3C7";
}

/** Tailwind classes that set a process step card and its label apart, depending on whether the step is the destination. */
export class ProcessStepHighlightClasses {
  static readonly DESTINATION_CARD = "shadow-[0_0_0_2px_var(--color-treasure)]";
  static readonly REGULAR_CARD = "shadow-[0_1px_0_var(--color-sea-foam)]";
  static readonly DESTINATION_LABEL = "text-treasure";
  static readonly REGULAR_LABEL = "text-blue-700";
}

/** Named colors of the assistant illustration, grouped by what they paint. */
export class AssistantIllustrationPalette {
  static readonly BACKDROP = "#EEF2FF";
  static readonly FLOOR = "#DEE7FF";
  static readonly WHITE = "#FFFFFF";
  static readonly BRAND_BLUE = "#3C3AF1";
  static readonly NAVY = "#18174F";
  static readonly GREEN = "#15803D";
  static readonly SCHOOL_YELLOW = "#F5B700";
  static readonly LIGHT_YELLOW = "#FCD34D";
  static readonly CHEST_MAP = "#FFF3C4";
  static readonly MAP_ROUTE = "#B42318";
  static readonly ANTENNA_RED = "#EF4444";
  static readonly SCREEN_BLUE = "#7DD3FC";
  static readonly CHEEK = "#F9A8A8";
  static readonly SPARKLE_BLUE = "#A5B4FC";
  static readonly FATHER_SHIRT = "#10B981";
  static readonly FATHER_SKIN = "#F1C27D";
  static readonly FATHER_HAIR = "#7C4A1E";
  static readonly MONITOR_UNIFORM = "#7C3AED";
  static readonly MONITOR_SKIN = "#E0AC69";
  static readonly MONITOR_HAIR = "#5B3A1A";
  static readonly SAFETY_VEST = "#FB923C";
  static readonly VEST_STRIPE = "#FEF3C7";
  static readonly ADMIN_SHIRT = "#0EA5E9";
  static readonly ADMIN_SKIN = "#8D5524";
  static readonly ADMIN_HAIR = "#111827";
  static readonly CLIPBOARD_OUTLINE = "#475569";
  static readonly CLIPBOARD_LINE = "#94A3B8";
}

/** Named colors of the attendance illustrations, named by what they paint, or by their tone when several parts share them. */
export class AttendanceIllustrationPalette {
  static readonly LIGHT_INDIGO = "#DEE7FF";
  static readonly SAND_FLOOR = "#F6E3BC";
  static readonly NAVY = "#18174F";
  static readonly SPEAKER = "#282987";
  static readonly WHITE = "#FFFFFF";
  static readonly ROW = "#F1F5F9";
  static readonly ROW_TEXT = "#334155";
  static readonly GREEN = "#15803D";
  static readonly LIGHT_SLATE = "#CBD5E1";
  static readonly BRAND_BLUE = "#3C3AF1";
  static readonly SCHOOL_YELLOW = "#F5B700";
  static readonly PAPER_EDGE = "#E0C99A";
  static readonly HANDWRITING = "#475569";
  static readonly PEN_CHECK = "#B42318";
  static readonly CAMERA_SCREEN = "#0F172A";
  static readonly LENS = "#7DD3FC";
}

/** Tailwind classes that give each attendance way card its background, in the same order as the ways in the page copy. */
export class AttendanceWayCardClasses {
  static readonly IN_ORDER = ["bg-indigo-50", "bg-cream"] as const;
}

/** Named colors of the contact illustration, named by what they paint, or by their tone when several parts share them or other palettes already name it. */
export class ContactIllustrationPalette {
  static readonly SKY = "#CFE8F7";
  static readonly FAR_HILL = "#9ED39A";
  static readonly NEAR_HILL = "#6DBE6B";
  static readonly SUN = "#FCD34D";
  static readonly WHITE = "#FFFFFF";
  static readonly NAVY = "#18174F";
  static readonly ROUTE_LINE = "#B42318";
  static readonly BRAND_BLUE = "#3C3AF1";
  static readonly GREEN = "#15803D";
  static readonly POLE = "#475569";
  static readonly SCHOOL_YELLOW = "#F5B700";
  static readonly POLE_SHADOW = "#0F172A";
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

/** Where each way to make contact goes, in the same order as the ways in the page copy. These addresses are the same in every language. */
export class ContactWayLinks {
  static readonly IN_ORDER = [
    "mailto:trabajo.dams@gmail.com",
    "https://www.linkedin.com/in/diego-murillo-backend/",
    "https://diegomurillo7536.github.io/DiegoMurillo7536/",
  ] as const;
}

/** The media queries the site asks the browser about. */
export class MediaQueries {
  /** Matches when the visitor's device asks for reduced motion. */
  static readonly REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
}

/** The class of the wrapper around each animated home page illustration; every rule in HomeAnimations.css is scoped under one of them. */
export class HomeAnimationClasses {
  /** The hero's bus stop illustration, which plays as soon as the page opens. */
  static readonly HERO = "home-hero-animation";
  /** The process steps and their route, which play when they scroll into view. */
  static readonly PROCESS = "home-process-animation";
  /** The assistant illustration, which plays when it scrolls into view. */
  static readonly ASSISTANT = "home-assistant-animation";
}

/** The attribute on the wrapper of an animated home page illustration that tells the state of its animation, and the values it takes. */
export class HomeAnimationState {
  /** The name of the attribute that HomeAnimations.css reads to decide whether an illustration moves. */
  static readonly ATTRIBUTE = "data-animation";
  /** The animation runs, as the hero's does as soon as the page opens. */
  static readonly PLAYING = "playing";
  /** The animation is ready but paused until its illustration scrolls into view. */
  static readonly WAITING = "waiting";
  /** The animation never runs, because the device asks for reduced motion, and the illustration shows in its final place. */
  static readonly STILL = "still";
  /** How much of an illustration must be visible, from 0 to 1, before its animation starts. */
  static readonly VISIBLE_THRESHOLD = 0.3;
}
