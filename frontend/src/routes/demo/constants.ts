import type { ComponentProps } from "react";
import {
  type BusColor,
  type BusFieldName,
  type BusStep,
  type Language,
  type SelectionTask,
  type SchoolStep,
  type StudentFieldName,
  type StudentGroup,
  type StudentShift,
} from "@/shared/constants";
import {
  type BusPaint,
  BusPaints,
  BusPlate,
  BusSign,
  DrawingPalette as Palette,
  SchoolSign,
} from "@/shared/drawings/constants";
import type Person from "@/shared/drawings/Person";

/** The paths of the server's API, with their query if they have one. */
export class ApiPaths {
  static readonly COMPANIES = "/api/companies";
  static readonly COMPANIES_WITH_BUSES = `${ApiPaths.COMPANIES}?with_buses=true`;
  static readonly SCHOOLS = "/api/schools";

  /** Return the path of the buses of the company with that id. */
  static busesOf(companyId: number) {
    return `${ApiPaths.COMPANIES}/${companyId}/buses`;
  }

  /** Return the path of the schools that work with the company with that id. */
  static schoolsOfCompany(companyId: number) {
    return `${ApiPaths.COMPANIES}/${companyId}/schools`;
  }

  /** Return the path of the students of the company with that id. */
  static studentsOfCompany(companyId: number) {
    return `${ApiPaths.COMPANIES}/${companyId}/students`;
  }

  /** Return the path of the companies of the school with that id. */
  static companiesOf(schoolId: number) {
    return `${ApiPaths.SCHOOLS}/${schoolId}/companies`;
  }

  /** Return the path of the students of the school with that id. */
  static studentsOf(schoolId: number) {
    return `${ApiPaths.SCHOOLS}/${schoolId}/students`;
  }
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

/** The most characters the name of a school accepts, which is the server's own limit. */
export class SchoolNameLimit {
  static readonly MAX_CHARACTERS = 100;
}

/** The tasks offered to select the company or the school of a simulation and the one its page starts with. */
export class SelectionTaskOptions {
  static readonly DEFAULT: SelectionTask = "register";
  static readonly IN_ORDER: readonly SelectionTask[] = ["register", "choose"];
}

/** The steps to create a school and the one it starts with. */
export class SchoolStepOptions {
  static readonly DEFAULT: SchoolStep = "school";
  static readonly IN_ORDER: readonly SchoolStep[] = ["school", "companies"];
}

/** The steps to register a bus, the one it starts with and the text fields of each one, in order. */
export class BusStepOptions {
  static readonly DEFAULT: BusStep = "bus";
  static readonly IN_ORDER: readonly BusStep[] = [
    "bus",
    "conductor",
    "monitor",
  ];
  static readonly FIELDS: Readonly<Record<BusStep, readonly BusFieldName[]>> = {
    bus: ["plate", "model"],
    conductor: [
      "conductor.name",
      "conductor.document",
      "conductor.phone",
      "conductor.license_number",
    ],
    monitor: ["monitor.name", "monitor.document", "monitor.phone"],
  };
}

/** The most characters each text field to register a bus accepts, which are the server's own limits. */
export class BusFieldLimits {
  static readonly MAX_CHARACTERS: Readonly<Record<BusFieldName, number>> = {
    plate: 10,
    model: 100,
    "conductor.name": 100,
    "conductor.document": 20,
    "conductor.phone": 20,
    "conductor.license_number": 20,
    "monitor.name": 100,
    "monitor.document": 20,
    "monitor.phone": 20,
  };
}

/** The colors offered for a bus, the one already selected and how a bus of each color is painted. */
export class BusColorOptions {
  static readonly DEFAULT: BusColor = "yellow";
  static readonly IN_ORDER: readonly BusColor[] = [
    "yellow",
    "white",
    "blue",
    "green",
    "orange",
  ];
  static readonly PAINTS: Readonly<Record<BusColor, BusPaint>> = {
    yellow: BusPaints.YELLOW,
    white: BusPaints.WHITE,
    blue: BusPaints.BLUE,
    green: BusPaints.GREEN,
    orange: BusPaints.ORANGE,
  };
}

/** The list of the buses of a company. */
export class BusListLimit {
  /** The most buses shown, which is the server's own limit. */
  static readonly MAX_BUSES = 5;
}

/** The bus drawn while a company has none or its buses are not loaded: of the default color, without a plate or a crew. */
export class EmptyBus {
  static readonly DATA = {
    color: BusColorOptions.DEFAULT,
    plate: "",
    conductor: { name: "" },
    monitor: { name: "" },
  };
}

/** The groups of fields to register a student, the text fields of each one and the schedules offered, in order. */
export class StudentFormOptions {
  static readonly GROUPS: readonly StudentGroup[] = ["student", "parent"];
  static readonly FIELDS: Readonly<
    Record<StudentGroup, readonly StudentFieldName[]>
  > = {
    student: ["student.name", "student.document", "student.course"],
    parent: ["parent.name", "parent.phone", "parent.document"],
  };
  static readonly SHIFTS: readonly StudentShift[] = [
    "morning",
    "afternoon",
    "full_day",
  ];
}

/** The most characters each text field to register a student accepts, which are the server's own limits. */
export class StudentFieldLimits {
  static readonly MAX_CHARACTERS: Readonly<Record<StudentFieldName, number>> = {
    "student.name": 100,
    "student.document": 20,
    "student.course": 20,
    "parent.name": 100,
    "parent.phone": 20,
    "parent.document": 20,
  };
}

/** The list of the students of a school or of a company. */
export class StudentListLimit {
  /** The most students shown, which are the ones that fit in the drawing. */
  static readonly MAX_STUDENTS = 5;
}

/** How a student is drawn: their colors, their hair and their backpack. */
export type StudentLook = Pick<
  ComponentProps<typeof Person>,
  | "skinColor"
  | "hairColor"
  | "shirtColor"
  | "trousersColor"
  | "hairStyle"
  | "backpack"
>;

/** The looks that the drawn students take in turns, in the order they are registered. */
export class StudentLooks {
  static readonly IN_ORDER: readonly StudentLook[] = [
    {
      skinColor: Palette.MEDIUM_SKIN,
      hairColor: Palette.DARK_BROWN_HAIR,
      shirtColor: Palette.BRAND_BLUE,
      trousersColor: Palette.NAVY,
      hairStyle: "long",
      backpack: { color: Palette.SCHOOL_YELLOW, side: "left" },
    },
    {
      skinColor: Palette.TAN_SKIN,
      hairColor: Palette.BLACK_HAIR,
      shirtColor: Palette.BUS_GREEN,
      trousersColor: Palette.NAVY,
      hairStyle: "short",
      backpack: { color: Palette.BUS_ORANGE, side: "left" },
    },
    {
      skinColor: Palette.LIGHT_SKIN,
      hairColor: Palette.BLACK_HAIR,
      shirtColor: Palette.BUS_ORANGE,
      trousersColor: Palette.NAVY,
      hairStyle: "bun",
      backpack: { color: Palette.BRAND_BLUE, side: "left" },
    },
    {
      skinColor: Palette.DEEP_SKIN,
      hairColor: Palette.BLACK_HAIR,
      shirtColor: Palette.SCHOOL_YELLOW,
      trousersColor: Palette.NAVY,
      hairStyle: "short",
      backpack: { color: Palette.PURPLE_SHIRT, side: "left" },
    },
    {
      skinColor: Palette.LIGHT_SKIN,
      hairColor: Palette.BROWN_HAIR,
      shirtColor: Palette.PURPLE_SHIRT,
      trousersColor: Palette.NAVY,
      hairStyle: "long",
      backpack: { color: Palette.GREEN_SHIRT, side: "left" },
    },
  ];

  /** Return the look of the student registered after the one with that look, or the first look if there was none. */
  static after(look?: StudentLook) {
    // Without a look, the index is -1, so the next one is the first.
    const index = StudentLooks.IN_ORDER.findIndex((other) => other === look);
    return StudentLooks.IN_ORDER[(index + 1) % StudentLooks.IN_ORDER.length];
  }
}

/** The lists and formats that the data of a fake bus is made from. */
export class FakeBusOptions {
  static readonly PLATE_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  static readonly PLATE_LETTER_COUNT = 3;
  static readonly PLATE_DIGIT_COUNT = 3;
  static readonly MODELS: readonly string[] = [
    "Chevrolet NKR 2022",
    "Chevrolet NPR 2019",
    "Hino FC 2020",
    "Hino Dutro 2023",
    "Mercedes-Benz LO 916 2021",
    "Volkswagen 9.160 2018",
    "Nissan Urvan 2024",
    "Renault Master 2022",
  ];
  static readonly LICENSE_PREFIX = "LC-";
  static readonly LICENSE_DIGIT_COUNT = 6;
}

/** The lists and formats that the data of every fake person is made from. */
export class FakePersonOptions {
  /** First names of 9 characters at most, so that with any last name they fit in the 19 of CrewBubble, and so on the student's card too. */
  static readonly FIRST_NAMES: readonly string[] = [
    "Adriana",
    "Andrés",
    "Camila",
    "Germán",
    "Julián",
    "Lucía",
    "Mateo",
    "Mónica",
    "Nicolás",
    "Sebastián",
    "Sofía",
    "Valentina",
  ];
  /** Last names of 9 characters at most, for the same reason. */
  static readonly LAST_NAMES: readonly string[] = [
    "Cárdenas",
    "Gómez",
    "Herrera",
    "Martínez",
    "Molina",
    "Muñoz",
    "Ospina",
    "Peña",
    "Quintero",
    "Ramírez",
    "Rodríguez",
    "Vélez",
  ];
  /** The start of every fake document. No real Colombian document of 10 digits starts with 99, so a fake one belongs to nobody. */
  static readonly DOCUMENT_PREFIX = "99";
  static readonly DOCUMENT_DIGIT_COUNT = 8;
  /** The start of every fake phone, with the invented 555. */
  static readonly PHONE_PREFIX = "300 555 ";
  static readonly PHONE_DIGIT_COUNT = 4;
}

/** The list that the data of a fake student is made from, besides that of every fake person. */
export class FakeStudentOptions {
  static readonly COURSES: readonly string[] = [
    "Transición",
    "1.º A",
    "2.º A",
    "3.º C",
    "4.º B",
    "5.º A",
    "6.º C",
    "7.º A",
    "8.º B",
    "9.º A",
    "10.º B",
    "11.º A",
  ];
}

/** The locale that joins names in each language of the page. */
export class NameListLocales {
  /** British English, because American English adds a comma before "and". */
  static readonly BY_LANGUAGE: Readonly<Record<Language, string>> = {
    es: "es",
    en: "en-GB",
  };
}

/** The look shared by the cards that offer a company or a school. */
export class CompanyCardLook {
  /** The shape, colors and text, also while the card is checked. */
  static readonly SURFACE_CLASSES =
    "rounded-control border-[1.5px] border-slate-300 bg-white text-sm wrap-anywhere text-slate-600 has-checked:border-brand-600 has-checked:bg-brand-50";
  /** The same with the focus outline, for a card with nothing else to focus. Each component adds its own layout. */
  static readonly CLASSES = `${CompanyCardLook.SURFACE_CLASSES} has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-600`;
}

/** The look shared by the primary button and the primary link. */
export class PrimaryLook {
  /** The shape, colors, text and focus outline. Each component adds its own size. */
  static readonly CLASSES =
    "rounded-control bg-brand-600 px-6 font-display text-lg font-semibold text-white hover:bg-brand-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-600";
}

/** The look shared by the outlined buttons for the actions that are not the main one. */
export class SecondaryLook {
  /** The shape, colors, text and focus outline. Each component adds its own size. */
  static readonly CLASSES =
    "rounded-control border-[1.5px] border-brand-600 bg-white px-5.5 font-display text-base font-semibold text-brand-700 hover:bg-brand-50 hover:text-brand-950 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand-600";
}

/** The frame of the drawing beside a simulation. */
export class SimulationScene {
  /** The id of the clip path that rounds the drawing's corners, which no other element may use. A page has only one of these drawings. */
  static readonly CLIP_ID = "simulation-scene-clip";
}

/** The row of buses in front of the school, in the units of its drawing. */
export class SchoolBusRow {
  /** The most buses drawn, however many companies are marked. */
  static readonly MAX_BUSES = 5;
  /** The middle of the row, which is the middle of the drawing. */
  static readonly CENTER_X = 280;
  /** The ground under the buses. */
  static readonly GROUND_Y = 489;
  /** The room shared by the buses, each with its gap. */
  static readonly WIDTH = 531;
  /** The most a bus takes with its gap, so that 1 or 2 are as big as 3. */
  static readonly MAX_STEP = 173;
  /** The room left free between two buses. */
  static readonly GAP = 5;
  /** The room a bus takes at scale 1. */
  static readonly FULL_BUS_WIDTH = 504;
}

/** The row of students beside the school or the bus, in the units of the wide drawing. */
export class WideStudentRow {
  /** The middle of the room between the school or the bus and the right edge. */
  static readonly CENTER_X = 825;
  /** The ground under the students. */
  static readonly GROUND_Y = 362;
  /** The room shared by the students, enough for 5. */
  static readonly WIDTH = 540;
  /** The most room a student takes, so that a few stay together. */
  static readonly MAX_STEP = 140;
}

/** The measures of a sign that has a name painted on it, in the units of its piece. */
export interface NameSign {
  readonly WIDTH: number;
  /** The font size of a name short enough to fit at it. */
  readonly MAX_FONT_SIZE: number;
  /** The room left free on each side of the name: PaintedNameRules.SIGN_PADDING by default. */
  readonly PADDING?: number;
  /** The most characters painted, counting the ellipsis: PaintedNameRules.MAX_CHARACTERS by default. */
  readonly MAX_CHARACTERS?: number;
}

/** The sign on the bus, for the name of the company, in the units of the bus. */
export class CompanyBusSign {
  static readonly WIDTH = BusSign.WIDTH;
  static readonly MAX_FONT_SIZE = 34;
}

/** The license plate of the bus, in the units of the bus. */
export class BusPlateSign {
  static readonly WIDTH = BusPlate.WIDTH;
  static readonly MAX_FONT_SIZE = 22;
  static readonly PADDING = 8;
  static readonly MAX_CHARACTERS = 10;
}

/** The speech bubble with the name of the conductor or the monitor, in the units of its drawing. */
export class CrewBubble {
  static readonly WIDTH = 204;
  static readonly MAX_FONT_SIZE = 18;
  static readonly PADDING = 4;
  static readonly MAX_CHARACTERS = 19;
}

/** The sign on the school, for its name, in the units of the school. */
export class SchoolNameSign {
  static readonly WIDTH = SchoolSign.WIDTH;
  static readonly MAX_FONT_SIZE = 36;
}

/** The top of the student's card, for the name of the school, in the units of its drawing. */
export class StudentCardSchoolSign {
  static readonly WIDTH = 348;
  static readonly MAX_FONT_SIZE = 20;
}

/** The place for the name of the student on their card, in the units of its drawing. */
export class StudentCardNameSign {
  static readonly WIDTH = 348;
  static readonly MAX_FONT_SIZE = 25;
}

/** The place for each detail on the student's card, beside its label, in the units of its drawing. */
export class StudentCardDetailSign {
  static readonly WIDTH = 196;
  static readonly MAX_FONT_SIZE = 18;
  static readonly PADDING = 0;
  static readonly MAX_CHARACTERS = 21;
}

/** The baselines of the details on the student's card, in the units of its drawing: those of a school are three, and those of a company are closer together because they are four. */
export class StudentCardLines {
  static readonly SCHOOL = { COURSE: 464, SHIFT: 504, PARENT: 544 };
  static readonly COMPANY = { COURSE: 458, SHIFT: 490, PARENT: 522 };
  /** The line of the bus, which only the card of a company has. */
  static readonly BUS = 554;
}

/** The rules that shorten a painted name, estimate its width and keep it inside its sign. */
export class PaintedNameRules {
  /** The room left free on each side of the name, in the units of the piece with the sign, unless the sign sets its own. */
  static readonly SIGN_PADDING = 16;
  /** The most characters of a name that are painted, counting the ellipsis that ends a shortened one, unless the sign sets its own. */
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
