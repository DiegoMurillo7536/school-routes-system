import { expect } from "vitest";
import { RutasDelValle } from "@/routes/demo/tests/CompanyRegistrations.testSupport";
import { ExpectedFieldErrors } from "@/routes/demo/tests/ExpectedFieldErrors.testSupport";
import { RegisteredCompanies } from "@/routes/demo/tests/RegisteredCompanies.testSupport";
import { type ServerAnswer } from "@/routes/demo/tests/ServerFake.testSupport";

/** What the page to register a bus shows in each language, written out independently of the production constants. */
export class ExpectedBusPage {
  static readonly COLOR_GROUP = "Color";
  /** The first step with nothing typed yet, in Spanish. */
  static readonly FIRST_STEP = {
    steps: [
      { name: "Bus", current: "step" },
      { name: "Conductor", current: null },
      { name: "Monitor", current: null },
    ],
    fields: ["Placa", "Modelo"],
    colors: [
      { name: "Amarillo", checked: true },
      { name: "Blanco", checked: false },
      { name: "Azul", checked: false },
      { name: "Verde", checked: false },
      { name: "Naranja", checked: false },
    ],
  };

  /** Return the main heading expected in Spanish while registering a bus of that company. */
  static heading(companyName: string) {
    return `Registra un bus de ${companyName}`;
  }

  /** Return the main heading expected in English while registering a bus of that company. */
  static englishHeading(companyName: string) {
    return `Register a bus for ${companyName}`;
  }
}

/** Selecting "Rutas del Valle" before registering its bus: the texts used in Spanish, written out independently of the production constants, and the server's answers. */
export class CompanySelection {
  static readonly COMPANY = RutasDelValle.CREATED.name;
  static readonly PATH = "/demo/company";
  static readonly SWITCH = "Qué quieres hacer";
  static readonly CHOOSE = "Elegir una existente";
  static readonly LIST = "Últimas 5 empresas registradas";
  static readonly REGISTER_COMPANY = "Registrar empresa";
  static readonly USE_COMPANY = "Usar esta empresa";
  static readonly ANSWERS = {
    "GET /api/companies": { status: 200, body: RegisteredCompanies.ANSWER },
    "POST /api/companies": { status: 201, body: RutasDelValle.CREATED },
    "GET /api/companies/9/buses": { status: 200, body: [] },
  };
}

/** What one step to register a bus shows, what the visitor types under each label and the color they choose there, if any, and the button that finishes the step. */
export interface BusStepExample {
  shown: {
    steps: { name: string; current: string | null }[];
    fields: string[];
    colors: { name: string; checked: boolean }[];
  };
  typed: Record<string, string>;
  color?: string;
  finish: string;
}

/** The bus "TRY 215" that the visitor registers for the company chosen from the list: the request it must become and the server's answers. */
export class BusTry215 {
  static readonly COMPANY_ID = 9;
  static readonly PATH = `/api/companies/${BusTry215.COMPANY_ID}/buses`;
  static readonly REQUEST = {
    method: "POST",
    path: BusTry215.PATH,
    contentType: expect.stringMatching(/^application\/json\b/),
    body: {
      plate: "TRY 215",
      model: "Hino FC 2021",
      color: "blue",
      conductor: {
        name: "Óscar Beltrán",
        document: "1020555027",
        phone: "300 555 0163",
        license_number: "LC-318240",
      },
      monitor: {
        name: "Paula Nieto",
        document: "1020555031",
        phone: "300 555 0178",
      },
    },
  };
  /** The bus as the server answers it once it is saved. */
  static readonly SAVED = {
    id: 1,
    plate: "TRY 215",
    model: "Hino FC 2021",
    color: "blue",
    conductor: { name: "Óscar Beltrán" },
    monitor: { name: "Paula Nieto" },
  };
  static readonly ANSWERS = BusTry215.answersWith({
    status: 201,
    body: BusTry215.SAVED,
  });

  /** Return the server's answers when saving the bus gets that one. */
  static answersWith(saving: ServerAnswer): Record<string, ServerAnswer> {
    return {
      ...CompanySelection.ANSWERS,
      [`POST ${BusTry215.PATH}`]: saving,
    };
  }
}

/** Registering the bus "TRY 215" in Spanish, step by step, and what the page shows once it is saved, written out independently of the production constants. */
export class SpanishBusRegistration {
  static readonly LANGUAGE_BUTTON = "Español";
  static readonly BACK = "Atrás";
  static readonly BUS_STEP: BusStepExample = {
    shown: ExpectedBusPage.FIRST_STEP,
    typed: { Placa: "TRY 215", Modelo: "Hino FC 2021" },
    color: "Azul",
    finish: "Continuar",
  };
  static readonly CONDUCTOR_STEP: BusStepExample = {
    shown: {
      steps: [
        { name: "Bus", current: null },
        { name: "Conductor", current: "step" },
        { name: "Monitor", current: null },
      ],
      fields: [
        "Nombre completo",
        "Documento",
        "Teléfono",
        "Número de licencia",
      ],
      colors: [],
    },
    typed: {
      "Nombre completo": "Óscar Beltrán",
      Documento: "1020555027",
      Teléfono: "300 555 0163",
      "Número de licencia": "LC-318240",
    },
    finish: "Continuar",
  };
  static readonly MONITOR_STEP: BusStepExample = {
    shown: {
      steps: [
        { name: "Bus", current: null },
        { name: "Conductor", current: null },
        { name: "Monitor", current: "step" },
      ],
      fields: ["Nombre completo", "Documento", "Teléfono"],
      colors: [],
    },
    typed: {
      "Nombre completo": "Paula Nieto",
      Documento: "1020555031",
      Teléfono: "300 555 0178",
    },
    finish: "Guardar bus",
  };
  static readonly STEPS = [
    SpanishBusRegistration.BUS_STEP,
    SpanishBusRegistration.CONDUCTOR_STEP,
    SpanishBusRegistration.MONITOR_STEP,
  ];
  static readonly SAVED = {
    heading: "Los buses de Rutas del Valle",
    status: "Guardamos el bus TRY 215.",
    details: [
      "TRY 215",
      "Hino FC 2021",
      "Color: Azul",
      "Conductor: Óscar Beltrán",
      "Monitor: Paula Nieto",
    ],
  };
}

/** Registering the bus "TRY 215" in English, step by step, and what the page shows once it is saved, written out independently of the production constants. */
export class EnglishBusRegistration {
  static readonly LANGUAGE_BUTTON = "English";
  static readonly BACK = "Back";
  static readonly BUS_STEP: BusStepExample = {
    shown: {
      steps: [
        { name: "Bus", current: "step" },
        { name: "Driver", current: null },
        { name: "Monitor", current: null },
      ],
      fields: ["Plate", "Model"],
      colors: [
        { name: "Yellow", checked: true },
        { name: "White", checked: false },
        { name: "Blue", checked: false },
        { name: "Green", checked: false },
        { name: "Orange", checked: false },
      ],
    },
    typed: { Plate: "TRY 215", Model: "Hino FC 2021" },
    color: "Blue",
    finish: "Continue",
  };
  static readonly CONDUCTOR_STEP: BusStepExample = {
    shown: {
      steps: [
        { name: "Bus", current: null },
        { name: "Driver", current: "step" },
        { name: "Monitor", current: null },
      ],
      fields: ["Full name", "ID document", "Phone", "License number"],
      colors: [],
    },
    typed: {
      "Full name": "Óscar Beltrán",
      "ID document": "1020555027",
      Phone: "300 555 0163",
      "License number": "LC-318240",
    },
    finish: "Continue",
  };
  static readonly MONITOR_STEP: BusStepExample = {
    shown: {
      steps: [
        { name: "Bus", current: null },
        { name: "Driver", current: null },
        { name: "Monitor", current: "step" },
      ],
      fields: ["Full name", "ID document", "Phone"],
      colors: [],
    },
    typed: {
      "Full name": "Paula Nieto",
      "ID document": "1020555031",
      Phone: "300 555 0178",
    },
    finish: "Save bus",
  };
  static readonly STEPS = [
    EnglishBusRegistration.BUS_STEP,
    EnglishBusRegistration.CONDUCTOR_STEP,
    EnglishBusRegistration.MONITOR_STEP,
  ];
  static readonly SAVED = {
    heading: "The buses of Rutas del Valle",
    status: "We saved the bus TRY 215.",
    details: [
      "TRY 215",
      "Hino FC 2021",
      "Color: Blue",
      "Driver: Óscar Beltrán",
      "Monitor: Paula Nieto",
    ],
  };
}

/** The wide drawing of the bus of "Rutas del Valle" in Spanish as the visitor fills in "TRY 215", written out independently of the production constants. */
export class ExpectedBusDrawing {
  static readonly NAME = 'Bus escolar con el nombre "Rutas del Valle" pintado';
  static readonly YELLOW = "#F5B700";
  static readonly BLUE = "#5863FC";
  static readonly ORANGE = "#EE7B30";
  /** The paints that only the body of a bus has, unlike those of its headlight or the sun. */
  static readonly BODY_PAINTS = [
    ExpectedBusDrawing.YELLOW,
    ExpectedBusDrawing.BLUE,
    ExpectedBusDrawing.ORANGE,
  ];
  static readonly EMPTY = {
    texts: ["Rutas del Valle"],
    bodyPaints: [ExpectedBusDrawing.YELLOW],
  };
  static readonly WITH_BUS = {
    texts: ["Rutas del Valle", "TRY 215"],
    bodyPaints: [ExpectedBusDrawing.BLUE],
  };
  static readonly WITH_CONDUCTOR = {
    ...ExpectedBusDrawing.WITH_BUS,
    texts: ["Conductor", "Rutas del Valle", "TRY 215", "Óscar Beltrán"],
  };
  static readonly WITH_MONITOR = {
    ...ExpectedBusDrawing.WITH_BUS,
    texts: [
      "Conductor",
      "Monitor",
      "Paula Nieto",
      "Rutas del Valle",
      "TRY 215",
      "Óscar Beltrán",
    ],
  };
  /** The names of a conductor around the most characters that the drawing shows, which are 19 with the ellipsis. */
  static readonly LONG_NAME_ROWS = [
    {
      situation: "cut in the middle of a word",
      name: "María Fernanda Rodríguez Castellanos",
      painted: "María Fernanda Rod…",
    },
    {
      situation: "cut after a space, which is removed",
      name: "María Elena Rojas Castellanos",
      painted: "María Elena Rojas…",
    },
    {
      situation: "but not one of exactly 19 characters",
      name: "Ana Sofía Rodríguez",
      painted: "Ana Sofía Rodríguez",
    },
  ];
}

/** One value that a step rejects: the step, the steps to complete before it, what the value is and the label of its field, the value itself and the error shown. */
export interface RejectedBusValueRow {
  step: string;
  data: string;
  label: string;
  value: string;
  error: string;
  example: BusStepExample;
  previous: BusStepExample[];
}

/** The values that each step rejects in Spanish, with the error each one gets, written out independently of the production constants. */
export class RejectedBusValue {
  private static readonly IN_BUS = {
    step: "bus",
    example: SpanishBusRegistration.BUS_STEP,
    previous: [],
  };
  private static readonly IN_CONDUCTOR = {
    step: "conductor",
    example: SpanishBusRegistration.CONDUCTOR_STEP,
    previous: [SpanishBusRegistration.BUS_STEP],
  };
  private static readonly IN_MONITOR = {
    step: "monitor",
    example: SpanishBusRegistration.MONITOR_STEP,
    previous: [
      SpanishBusRegistration.BUS_STEP,
      SpanishBusRegistration.CONDUCTOR_STEP,
    ],
  };
  static readonly MISSING_ROWS: RejectedBusValueRow[] = [
    { ...RejectedBusValue.IN_BUS, data: "plate", label: "Placa", value: "" },
    // Only spaces count as nothing.
    { ...RejectedBusValue.IN_BUS, data: "model", label: "Modelo", value: "   " },
    {
      ...RejectedBusValue.IN_CONDUCTOR,
      data: "full name",
      label: "Nombre completo",
      value: "",
    },
    {
      ...RejectedBusValue.IN_CONDUCTOR,
      data: "ID document",
      label: "Documento",
      value: "",
    },
    {
      ...RejectedBusValue.IN_CONDUCTOR,
      data: "phone",
      label: "Teléfono",
      value: "",
    },
    {
      ...RejectedBusValue.IN_CONDUCTOR,
      data: "license number",
      label: "Número de licencia",
      value: "",
    },
    {
      ...RejectedBusValue.IN_MONITOR,
      data: "full name",
      label: "Nombre completo",
      value: "",
    },
    {
      ...RejectedBusValue.IN_MONITOR,
      data: "ID document",
      label: "Documento",
      value: "",
    },
    {
      ...RejectedBusValue.IN_MONITOR,
      data: "phone",
      label: "Teléfono",
      value: "",
    },
  ].map((row) => ({ ...row, error: ExpectedFieldErrors.REQUIRED }));
  static readonly TOO_LONG_ROWS: RejectedBusValueRow[] = [
    {
      ...RejectedBusValue.IN_BUS,
      data: "plate",
      label: "Placa",
      value: "a".repeat(11),
      error: "Máximo 10 caracteres",
    },
    {
      ...RejectedBusValue.IN_CONDUCTOR,
      data: "conductor's document",
      label: "Documento",
      value: "1".repeat(21),
      error: "Máximo 20 caracteres",
    },
  ];
}

/** One value that the server rejects because another bus has it: the scenario, the name and the position of its step, what the value is and its label in each language, the server's answer, the error shown in each language, the value typed instead, and what is then sent, answered and shown. */
export interface TakenBusValueRow {
  scenario: string;
  step: string;
  stepIndex: number;
  data: string;
  label: string;
  englishLabel: string;
  rejection: ServerAnswer;
  error: string;
  englishError: string;
  newValue: string;
  newBody: typeof BusTry215.REQUEST.body;
  newAnswer: ServerAnswer;
  saved: typeof SpanishBusRegistration.SAVED;
}

/** The values that the server rejects because another bus has them, written out independently of the production constants. */
export class TakenBusValue {
  static readonly ROWS: TakenBusValueRow[] = [
    {
      scenario: "S5.2",
      step: "bus",
      stepIndex: 0,
      data: "plate",
      label: "Placa",
      englishLabel: "Plate",
      rejection: {
        status: 409,
        body: {
          detail: {
            field: "plate",
            message: "A bus with this plate is already registered.",
          },
        },
      },
      error: "Ya existe un bus con esta placa",
      englishError: "A bus with this plate already exists",
      newValue: "TRY 216",
      newBody: { ...BusTry215.REQUEST.body, plate: "TRY 216" },
      newAnswer: {
        status: 201,
        body: { ...BusTry215.SAVED, plate: "TRY 216" },
      },
      saved: {
        heading: SpanishBusRegistration.SAVED.heading,
        status: "Guardamos el bus TRY 216.",
        details: ["TRY 216", ...SpanishBusRegistration.SAVED.details.slice(1)],
      },
    },
    {
      scenario: "S6.2",
      step: "conductor",
      stepIndex: 1,
      data: "document",
      label: "Documento",
      englishLabel: "ID document",
      rejection: {
        status: 409,
        body: {
          detail: {
            field: "conductor.document",
            message: "A conductor with this document is already registered.",
          },
        },
      },
      error: "Ya existe un conductor con este documento",
      englishError: "A driver with this document already exists",
      newValue: "1020555063",
      newBody: {
        ...BusTry215.REQUEST.body,
        conductor: {
          ...BusTry215.REQUEST.body.conductor,
          document: "1020555063",
        },
      },
      newAnswer: { status: 201, body: BusTry215.SAVED },
      saved: SpanishBusRegistration.SAVED,
    },
    {
      scenario: "S6.2",
      step: "monitor",
      stepIndex: 2,
      data: "document",
      label: "Documento",
      englishLabel: "ID document",
      rejection: {
        status: 409,
        body: {
          detail: {
            field: "monitor.document",
            message: "A monitor with this document is already registered.",
          },
        },
      },
      error: "Ya existe un monitor con este documento",
      englishError: "A monitor with this document already exists",
      newValue: "1020555079",
      newBody: {
        ...BusTry215.REQUEST.body,
        monitor: {
          ...BusTry215.REQUEST.body.monitor,
          document: "1020555079",
        },
      },
      newAnswer: { status: 201, body: BusTry215.SAVED },
      saved: SpanishBusRegistration.SAVED,
    },
  ];
}

/** Saving a bus that fails without the visitor having done anything wrong: the server's answers and the alert in each language, written out independently of the production constants. */
export class FailedBusSaving {
  static readonly UNAVAILABLE = {
    status: 503,
    body: { detail: "The service is unavailable. Try again later." },
  };
  static readonly UNKNOWN_CONFLICT = {
    status: 409,
    body: {
      detail: { field: "chassis", message: "This chassis is already registered." },
    },
  };
  static readonly SPANISH_ALERT =
    "No pudimos guardar el bus. Inténtalo de nuevo.";
  static readonly ENGLISH_ALERT =
    "We couldn't save the bus. Please try again.";
}

/** What the visitor entered in one step: the text of each field by its label, and the label of the color, or undefined if the step has none. */
export interface EnteredBusStep {
  typed: Record<string, string>;
  color?: string;
}

/** Filling the steps with fake data: the button in each language and the request that what the steps hold must become, written out independently of the production constants. The data itself is random, so no test expects a concrete value. */
export class FakeBusData {
  static readonly BUTTON = "Llenar con datos de prueba";
  static readonly ENGLISH_BUTTON = "Fill with test data";
  /** The plate that the visitor types before asking for fake data. */
  static readonly REPLACED_PLATE = "TRY 215";
  /** Three capital letters, a space and three digits. */
  static readonly PLATE = /^[A-Z]{3} \d{3}$/;
  /** What ends a name that the drawing shortens. */
  static readonly ELLIPSIS = "…";
  /** How many buses a test asks for to see that they vary: with 5 colors, all of them having the same one is practically impossible. */
  static readonly MANY = 30;
  /** The steps after the first one, each with its position. */
  static readonly LATER_STEP_ROWS = [
    { step: "conductor", stepIndex: 1 },
    { step: "monitor", stepIndex: 2 },
  ];
  /** The color that the server expects for each label in Spanish. */
  private static readonly COLORS: Record<string, string> = {
    Amarillo: "yellow",
    Blanco: "white",
    Azul: "blue",
    Verde: "green",
    Naranja: "orange",
  };

  /** Return the request that saves exactly what the three steps hold in Spanish. */
  static requestOf([bus, conductor, monitor]: EnteredBusStep[]) {
    return {
      ...BusTry215.REQUEST,
      body: {
        plate: bus.typed.Placa,
        model: bus.typed.Modelo,
        color: FakeBusData.COLORS[bus.color ?? ""],
        conductor: {
          name: conductor.typed["Nombre completo"],
          document: conductor.typed.Documento,
          phone: conductor.typed["Teléfono"],
          license_number: conductor.typed["Número de licencia"],
        },
        monitor: {
          name: monitor.typed["Nombre completo"],
          document: monitor.typed.Documento,
          phone: monitor.typed["Teléfono"],
        },
      },
    };
  }

  /** Return the texts of the wide drawing in Spanish, in alphabetical order, when it shows the plate and both names that the three steps hold. */
  static drawnTexts([bus, conductor, monitor]: EnteredBusStep[]) {
    return [
      "Conductor",
      "Monitor",
      "Rutas del Valle",
      bus.typed.Placa,
      conductor.typed["Nombre completo"],
      monitor.typed["Nombre completo"],
    ].sort();
  }
}

/** Leaving the first bus of "Rutas del Valle" for later: the button, what the page without buses shows and the title of the steps that it opens, in each language, written out independently of the production constants. */
export class ExpectedNoBuses {
  static readonly SPANISH = {
    later: "Hacerlo después",
    heading: "Los buses de Rutas del Valle",
    text: "Rutas del Valle todavía no tiene buses",
    register: "Registrar un bus",
    stepsHeading: "Registra un bus de Rutas del Valle",
  };
  static readonly ENGLISH = {
    later: "Do it later",
    heading: "The buses of Rutas del Valle",
    text: "Rutas del Valle has no buses yet",
    register: "Register a bus",
    stepsHeading: "Register a bus for Rutas del Valle",
  };
  /** Every step, with its position. */
  static readonly STEP_ROWS = [
    { step: "bus", stepIndex: 0 },
    { step: "conductor", stepIndex: 1 },
    { step: "monitor", stepIndex: 2 },
  ];
}

/** The buses that "Rutas del Valle" already has when the visitor chooses it from the list, "BUS 907" and the older "TRY 215": the server's answers, the requests that the page must send and what it shows in Spanish, written out independently of the production constants. */
export class ExistingBuses {
  static readonly BUS_907 = {
    id: 2,
    plate: "BUS 907",
    model: "Mercedes-Benz LO 2019",
    color: "orange",
    conductor: { name: "Rosa Quintero" },
    monitor: { name: "Iván Salcedo" },
  };
  static readonly ANSWERS: Record<string, ServerAnswer> = {
    ...CompanySelection.ANSWERS,
    "GET /api/companies/9/buses": {
      status: 200,
      body: [ExistingBuses.BUS_907, BusTry215.SAVED],
    },
  };
  static readonly REQUESTS = [
    expect.objectContaining({ method: "GET", path: "/api/companies" }),
    expect.objectContaining({
      method: "GET",
      path: "/api/companies/9/buses",
    }),
  ];
  static readonly HEADING = "Los buses de Rutas del Valle";
  /** The details in the item of each bus, newest first. */
  static readonly DETAILS = [
    [
      "BUS 907",
      "Mercedes-Benz LO 2019",
      "Color: Naranja",
      "Conductor: Rosa Quintero",
      "Monitor: Iván Salcedo",
    ],
    SpanishBusRegistration.SAVED.details,
  ];
  static readonly DRAWING = {
    texts: [
      "BUS 907",
      "Conductor",
      "Iván Salcedo",
      "Monitor",
      "Rosa Quintero",
      "Rutas del Valle",
    ],
    bodyPaints: [ExpectedBusDrawing.ORANGE],
  };
}

/** Registering "BUS 907" for "Rutas del Valle", which already has other buses: the buttons of the list, the server's answers, what the visitor enters in Spanish, the request it must become and what the page says, written out independently of the production constants. */
export class AnotherBus {
  static readonly BUTTON = "Registrar otro bus";
  static readonly ENGLISH_BUTTON = "Register another bus";
  static readonly STATUS = "Guardamos el bus BUS 907.";
  static readonly STEPS: BusStepExample[] = [
    {
      ...SpanishBusRegistration.BUS_STEP,
      typed: { Placa: "BUS 907", Modelo: "Mercedes-Benz LO 2019" },
      color: "Naranja",
    },
    {
      ...SpanishBusRegistration.CONDUCTOR_STEP,
      typed: {
        "Nombre completo": "Rosa Quintero",
        Documento: "1020555044",
        Teléfono: "300 555 0191",
        "Número de licencia": "LC-774102",
      },
    },
    {
      ...SpanishBusRegistration.MONITOR_STEP,
      typed: {
        "Nombre completo": "Iván Salcedo",
        Documento: "1020555058",
        Teléfono: "300 555 0126",
      },
    },
  ];
  static readonly REQUEST = {
    ...BusTry215.REQUEST,
    body: {
      plate: "BUS 907",
      model: "Mercedes-Benz LO 2019",
      color: "orange",
      conductor: {
        name: "Rosa Quintero",
        document: "1020555044",
        phone: "300 555 0191",
        license_number: "LC-774102",
      },
      monitor: {
        name: "Iván Salcedo",
        document: "1020555058",
        phone: "300 555 0126",
      },
    },
  };
  /** The plates of the 5 buses of a company that has the most that the page lists, newest first. */
  static readonly FIVE_PLATES = [
    "QWE 105",
    "QWE 104",
    "QWE 103",
    "QWE 102",
    "QWE 101",
  ];
  /** The plates listed once "BUS 907" is saved in that company, each as the only detail of its bus. */
  static readonly NEWEST_FIVE_PLATES = [
    ["BUS 907"],
    ["QWE 105"],
    ["QWE 104"],
    ["QWE 103"],
    ["QWE 102"],
  ];

  /** Return the server's answers when the company has the buses with those plates, newest first, and "BUS 907" can be saved. */
  static answersWith(plates: string[]): Record<string, ServerAnswer> {
    return {
      ...BusTry215.answersWith({ status: 201, body: ExistingBuses.BUS_907 }),
      "GET /api/companies/9/buses": {
        status: 200,
        body: plates.map((plate, index) => ({
          ...BusTry215.SAVED,
          id: 100 - index,
          plate,
        })),
      },
    };
  }
}

/** The buses of "Rutas del Valle" that cannot be loaded: the server's answers and what the page says in each language, written out independently of the production constants. */
export class ExpectedBusesFailure {
  static readonly SPANISH = {
    heading: "Los buses de Rutas del Valle",
    alert: "No pudimos cargar los buses.",
    retry: "Intentar de nuevo",
  };
  static readonly ENGLISH = {
    heading: "The buses of Rutas del Valle",
    alert: "We couldn't load the buses.",
    retry: "Try again",
  };
  static readonly UNAVAILABLE_ANSWERS: Record<string, ServerAnswer> = {
    ...CompanySelection.ANSWERS,
    "GET /api/companies/9/buses": FailedBusSaving.UNAVAILABLE,
  };
  /** The requests once the visitor tries again: the companies, and the buses twice. */
  static readonly REQUESTS_WITH_RETRY = [
    ...ExistingBuses.REQUESTS,
    ...ExistingBuses.REQUESTS.slice(1),
  ];
}
