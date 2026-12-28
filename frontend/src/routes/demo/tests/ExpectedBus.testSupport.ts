import { expect } from "vitest";
import { RutasDelValle } from "@/routes/demo/tests/CompanyRegistrations.testSupport";
import { RegisteredCompanies } from "@/routes/demo/tests/RegisteredCompanies.testSupport";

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
  static readonly ANSWERS = {
    ...CompanySelection.ANSWERS,
    [`POST ${BusTry215.PATH}`]: {
      status: 201,
      body: {
        id: 1,
        plate: "TRY 215",
        model: "Hino FC 2021",
        color: "blue",
        conductor: { name: "Óscar Beltrán" },
        monitor: { name: "Paula Nieto" },
      },
    },
  };
}

/** Registering the bus "TRY 215" in Spanish, step by step, and what the page shows once it is saved, written out independently of the production constants. */
export class SpanishBusRegistration {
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
