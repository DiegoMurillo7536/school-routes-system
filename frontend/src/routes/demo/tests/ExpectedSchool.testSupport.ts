import { expect } from "vitest";
import { RutaFeliz } from "@/routes/demo/tests/CompanyRegistrations.testSupport";
import { ExpectedFieldErrors } from "@/routes/demo/tests/ExpectedFieldErrors.testSupport";
import { RegisteredCompanies } from "@/routes/demo/tests/RegisteredCompanies.testSupport";

/** The link that opens the school simulation and what its page first shows in each language, written out independently of the production constants. */
export class ExpectedSchoolPage {
  static readonly PATH = "/demo/school";
  static readonly SPANISH = {
    link: "Ir al colegio",
    title: "Arma tu colegio ficticio",
    nameField: "Nombre del colegio",
  };
  static readonly ENGLISH = {
    link: "Go to the school",
    title: "Build your fake school",
    nameField: "School name",
  };
}

/** The school the visitor creates with 2 of the newest companies: the request it must become, the server's answers, the one it gives if the name is taken, another name to try then and the one it gives while it cannot save schools. */
export class ColegioMarAzul {
  static readonly NAME = "Colegio Mar Azul";
  static readonly OTHER_NAME = "Colegio Mar Verde";
  static readonly COMPANIES = ["Rutas del Valle", "El Buen Camino"];
  static readonly REQUEST = {
    method: "POST",
    path: "/api/schools",
    contentType: expect.stringMatching(/^application\/json\b/),
    body: { name: ColegioMarAzul.NAME, company_ids: [9, 5] },
  };
  static readonly ANSWERS = {
    "GET /api/companies": { status: 200, body: RegisteredCompanies.ANSWER },
    "POST /api/schools": {
      status: 201,
      body: { id: 1, name: ColegioMarAzul.NAME },
    },
  };
  static readonly ALREADY_REGISTERED = {
    status: 409,
    body: { detail: "A school with this name is already registered." },
  };
  static readonly UNAVAILABLE = { status: 503, body: {} };
}

/** The buttons that create the school, the errors when no company is marked, when the name is taken and when the school could not be saved, and the page once it is created in each language, written out independently of the production constants. */
export class ExpectedSchoolCreation {
  static readonly SPANISH = {
    nameField: ExpectedSchoolPage.SPANISH.nameField,
    next: "Continuar",
    back: "Atrás",
    save: "Guardar colegio",
    noCompanyError: "Marca o registra al menos una empresa.",
    nameTakenError: "Ya existe un colegio con este nombre",
    savingError: "No pudimos guardar el colegio. Inténtalo de nuevo.",
    confirmation:
      '"Colegio Mar Azul" fue creado y es el colegio seleccionado para la demo.',
  };
  static readonly ENGLISH = {
    nameField: ExpectedSchoolPage.ENGLISH.nameField,
    next: "Continue",
    back: "Back",
    save: "Save school",
    noCompanyError: "Mark or register at least one company.",
    nameTakenError: "A school with this name already exists",
    savingError: "We couldn't save the school. Please try again.",
    confirmation:
      '"Colegio Mar Azul" was created and is the school selected for the demo.',
  };
  /** One row for each language, for the tests that check the page in both. */
  static readonly LANGUAGE_ROWS = [
    {
      name: "Spanish",
      language: "es",
      expected: ExpectedSchoolCreation.SPANISH,
    },
    {
      name: "English",
      language: "en",
      expected: ExpectedSchoolCreation.ENGLISH,
    },
  ];
}

/** The school names that the first step rejects, with the error each one gets in Spanish. */
export class InvalidSchoolName {
  static readonly ROWS = [
    {
      situation: "left empty",
      value: "",
      error: ExpectedFieldErrors.REQUIRED,
    },
    {
      situation: "with only spaces",
      value: "   ",
      error: ExpectedFieldErrors.REQUIRED,
    },
    {
      situation: "of 101 characters",
      value: "a".repeat(101),
      error: ExpectedFieldErrors.OVER_100_CHARACTERS,
    },
  ];
}

/** What the drawing beside the steps must show in Spanish, written out independently of the production constants. */
export class ExpectedSchoolDrawing {
  static readonly DEFAULT_NAME = "Tu colegio";
  static readonly MARKING_ROWS = [
    {
      situation: "unmarks the only company marked",
      pressed: ["Rutas del Valle", "Rutas del Valle"],
      marked: [],
    },
    {
      situation: "marks 3 companies",
      pressed: ["Buses El Roble", "Rutas del Valle", "El Buen Camino"],
      marked: ["Buses El Roble", "Rutas del Valle", "El Buen Camino"],
    },
    {
      situation: "marks the 5 companies",
      pressed: RegisteredCompanies.ANSWER.map(({ name }) => name),
      marked: RegisteredCompanies.ANSWER.map(({ name }) => name),
    },
  ];

  /** Return the only drawing expected, announced with that school name, and the words painted on it in alphabetical order: the name on the school and the name of a company on each bus. */
  static of(schoolName: string, companyNames: string[]) {
    return {
      drawings: [`Colegio con el nombre "${schoolName}" en su letrero`],
      signs: [schoolName, ...companyNames].sort(),
    };
  }
}

/** The companies the visitor marks to see their names on the buses: first the two of the scenario and then two more, so that the order they are marked in is neither the one of the checklist nor the alphabetical one. */
export class ExpectedBusNames {
  static readonly FIRST_MARKED = ["Buses El Roble", "Rutas del Valle"];
  static readonly MARKED_LATER = ["El Buen Camino", "Transportes La Colina"];
  static readonly ALL_MARKED = [
    ...ExpectedBusNames.FIRST_MARKED,
    ...ExpectedBusNames.MARKED_LATER,
  ];
}

/** A company whose name is too long for the sign of a bus: the server's answers with it in the list and what its bus must show, written out independently of the production constants. */
export class LongNamedCompany {
  static readonly NAME = "Transportes Escolares del Norte";
  static readonly ANSWERS = {
    ...ColegioMarAzul.ANSWERS,
    "GET /api/companies": {
      status: 200,
      body: [
        {
          id: 14,
          name: LongNamedCompany.NAME,
          address: "Calle 170 # 8-41",
          created_at: "2026-03-15T12:00:00Z",
          administrator: { name: "Sergio Molina", role: "Gerente" },
        },
        ...RegisteredCompanies.ANSWER,
      ],
    },
  };
  static readonly PAINTED = { text: "Transportes Escolares d…", fits: true };
}

/** The room that a text takes on a sign, estimated because the tests have no text layout. */
export class EstimatedText {
  /** The average width of a character in bold Lexend, as a share of the font size: "Transportes Escolares d…" measures 0.54 with the font of the site, rounded up to leave a margin. */
  static readonly AVERAGE_CHARACTER_EMS = 0.6;

  /** Return about how wide that text is at that font size, in the units of its drawing. */
  static width(text: string, fontSize: number) {
    return (
      Array.from(text).length * fontSize * EstimatedText.AVERAGE_CHARACTER_EMS
    );
  }
}

/** Registering a company while marking those of the school: the buttons and the error when it could not be saved in Spanish, written out independently of the production constants, the server's answers and the request that then saves the school with the newest 5 companies and the new one. */
export class ExpectedCompanyAddition {
  static readonly OPEN = "+ Registrar otra empresa";
  static readonly SUBMIT = "Registrar empresa";
  static readonly CANCEL = "Cancelar";
  static readonly SAVING_ERROR =
    "No pudimos guardar la empresa. Inténtalo de nuevo.";
  static readonly BUTTONS_WHILE_CLOSED = [
    ExpectedCompanyAddition.OPEN,
    ExpectedSchoolCreation.SPANISH.back,
    ExpectedSchoolCreation.SPANISH.save,
  ].sort();
  static readonly BUTTONS_WHILE_OPEN = [
    ExpectedCompanyAddition.CANCEL,
    ExpectedCompanyAddition.SUBMIT,
  ].sort();
  static readonly ANSWERS = {
    ...ColegioMarAzul.ANSWERS,
    "POST /api/companies": { status: 201, body: RutaFeliz.CREATED },
  };
  static readonly SCHOOL_REQUEST = {
    ...ColegioMarAzul.REQUEST,
    body: {
      name: ColegioMarAzul.NAME,
      company_ids: [12, 11, 9, 8, 5, RutaFeliz.CREATED.id],
    },
  };

  /** Return the cards of the newest 5 companies in the checklist, with only the companies with those names marked. */
  static cardsWithMarked(companyNames: string[]) {
    return RegisteredCompanies.ANSWER.map(({ name, address }) => ({
      label: `${name} ${address}`,
      marked: companyNames.includes(name),
    }));
  }
}

/** The server when its only company, "Andina Escolar", has no buses, and what the checklist then says and the buttons below it in each language, written out independently of the production constants. */
export class ExpectedNoBuses {
  static readonly ANSWERS = {
    "GET /api/companies": {
      status: 200,
      body: [
        {
          id: 1,
          name: "Andina Escolar",
          address: "Transversal 3 # 51-08",
          created_at: "2026-03-02T09:00:00Z",
          administrator: { name: "Felipe Rojas", role: "Asistente" },
        },
      ],
    },
    "GET /api/companies?with_buses=true": { status: 200, body: [] },
  };
  static readonly ROWS = [
    {
      name: "Spanish",
      language: "es",
      creation: ExpectedSchoolCreation.SPANISH,
      message: "Todavía no hay empresas con buses.",
      buttons: ["+ Registrar una empresa", "Atrás", "Guardar colegio"],
    },
    {
      name: "English",
      language: "en",
      creation: ExpectedSchoolCreation.ENGLISH,
      message: "There are no companies with buses yet.",
      buttons: ["+ Register a company", "Back", "Save school"],
    },
  ];
}
