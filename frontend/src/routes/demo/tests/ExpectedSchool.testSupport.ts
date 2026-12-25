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
