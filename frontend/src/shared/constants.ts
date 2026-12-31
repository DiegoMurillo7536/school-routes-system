/** The product name, which is the same in every language. */
export class ProductName {
  static readonly FULL = "Trayo";
  /** The name without its last letter, which the wordmark shows in an accent color. */
  static readonly WORDMARK_START = ProductName.FULL.slice(0, -1);
  static readonly WORDMARK_ACCENT = ProductName.FULL.slice(-1);
}

/** The paths of the site's pages. Every path without its own page shows the home page. */
export class PagePaths {
  static readonly HOME = "/";
  /** The page to choose what to simulate. */
  static readonly DEMO = "/demo";
  /** The simulation of a school. */
  static readonly DEMO_SCHOOL = "/demo/school";
  /** The simulation of a route company. */
  static readonly DEMO_COMPANY = "/demo/company";
  /** The router's pattern for every path without its own page. */
  static readonly ANY_OTHER = "*";
}

/** Who the visitor can be in the demo: a school or a route company. */
export type SimulationRole = "school" | "company";

/** What the visitor can do to select the company or the school of a simulation: register a new one or choose an existing one. */
export type SelectionTask = "register" | "choose";

/** The steps to create a school: naming it and marking the companies that work with it. */
export type SchoolStep = "school" | "companies";

/** The steps to register a bus: the bus, its conductor and its monitor. */
export type BusStep = "bus" | "conductor" | "monitor";

/** The data that the conductor and the monitor of a bus have in common. */
type CrewField = "name" | "document" | "phone";

/** The text fields to register a bus, named as the server names them: those of the conductor and of the monitor start with their step. */
export type BusFieldName =
  | "plate"
  | "model"
  | `${"conductor" | "monitor"}.${CrewField}`
  | "conductor.license_number";

/** The text fields to register a bus whose value cannot be repeated: the plate among the buses, and each document among the conductors or among the monitors. */
export class UniqueBusFields {
  static readonly ALL = [
    "plate",
    "conductor.document",
    "monitor.document",
  ] as const satisfies readonly BusFieldName[];
}

/** One of those fields. */
export type UniqueBusField = (typeof UniqueBusFields.ALL)[number];

/** The colors a bus can have, as the server names them. */
export type BusColor = "yellow" | "white" | "blue" | "green" | "orange";

/** The groups of fields to register a student: the student and its parent. */
export type StudentGroup = "student" | "parent";

/** The text fields to register a student, named as the server names them: each one starts with its group. */
export type StudentFieldName =
  | `student.${"name" | "document" | "course"}`
  | `parent.${"name" | "phone" | "document"}`;

/** What a company chooses for a student, named as the server names it: the school and the bus. */
export class StudentRouteFields {
  static readonly ALL = ["school", "bus"] as const;
}

/** One of those fields. */
export type StudentRouteField = (typeof StudentRouteFields.ALL)[number];

/** Every field to register a student: the text ones, the schedule and, for a company, the school and the bus. */
export type StudentInputName =
  | StudentFieldName
  | "student.shift"
  | StudentRouteField;

/** The text fields to register a student whose value cannot be repeated: the document among the students. The one of the parent can, because siblings share it. */
export class UniqueStudentFields {
  static readonly ALL = [
    "student.document",
  ] as const satisfies readonly StudentFieldName[];
}

/** One of those fields. */
export type UniqueStudentField = (typeof UniqueStudentFields.ALL)[number];

/** The schedules a student can have, as the server names them. */
export type StudentShift = "morning" | "afternoon" | "full_day";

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
