import { expect } from "vitest";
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

/** The school the visitor creates with 2 of the newest companies: the request it must become and the server's answers. */
export class ColegioMarAzul {
  static readonly NAME = "Colegio Mar Azul";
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
}

/** The buttons that create the school and the page once it is created in each language, written out independently of the production constants. */
export class ExpectedSchoolCreation {
  static readonly SPANISH = {
    nameField: ExpectedSchoolPage.SPANISH.nameField,
    next: "Continuar",
    save: "Guardar colegio",
    confirmation:
      '"Colegio Mar Azul" fue creado y es el colegio seleccionado para la demo.',
  };
  static readonly ENGLISH = {
    nameField: ExpectedSchoolPage.ENGLISH.nameField,
    next: "Continue",
    save: "Save school",
    confirmation:
      '"Colegio Mar Azul" was created and is the school selected for the demo.',
  };
}

/** What the drawing beside the steps must show in Spanish, written out independently of the production constants. */
export class ExpectedSchoolDrawing {
  static readonly DEFAULT_NAME = "Tu colegio";
  static readonly MARKING_ROWS = [
    {
      situation: "unmarks the only company marked",
      pressed: ["Rutas del Valle", "Rutas del Valle"],
      buses: 0,
    },
    {
      situation: "marks 3 companies",
      pressed: ["Buses El Roble", "Rutas del Valle", "El Buen Camino"],
      buses: 3,
    },
    {
      situation: "marks the 5 companies",
      pressed: RegisteredCompanies.ANSWER.map(({ name }) => name),
      buses: 5,
    },
  ];

  /** Return the only drawing expected, announced with that school name, and the words painted on it: the name on the school and the sign of each bus. */
  static of(schoolName: string, buses: number) {
    return {
      drawings: [`Colegio con el nombre "${schoolName}" en su letrero`],
      signs: [schoolName, ...Array<string>(buses).fill("ESCOLAR")],
    };
  }
}
