import { expect } from "vitest";
import { ExpectedSchoolCreation } from "@/routes/demo/tests/ExpectedSchool.testSupport";
import {
  ExpectedSchoolChoice,
  RegisteredSchools,
} from "@/routes/demo/tests/ExpectedSchoolChoice.testSupport";
import { CompaniesWithBuses } from "@/routes/demo/tests/RegisteredCompanies.testSupport";

/** Changing the companies of "Colegio San Rafael", which works with "Rutas del Valle" and with "Ruta Feliz", a company that is not among the newest 5: the server's answers, the request, and the names marked before and after. */
export class SanRafaelCompanies {
  static readonly SCHOOL = RegisteredSchools.SAN_RAFAEL;
  static readonly PATH = `${RegisteredSchools.PATH}/4/companies`;
  static readonly ANSWERS = {
    ...RegisteredSchools.ANSWERS,
    ...CompaniesWithBuses.ANSWERS,
    [`PUT ${SanRafaelCompanies.PATH}`]: {
      status: 200,
      body: [
        { id: 13, name: "Ruta Feliz", address: "Carrera 15 # 93-40" },
        { id: 11, name: "Buses El Roble", address: "Avenida 19 # 104-62" },
        { id: 3, name: "Viajes El Faro", address: "Calle 170 # 9-50" },
      ],
    },
  };
  static readonly UNAVAILABLE_ANSWERS = {
    ...SanRafaelCompanies.ANSWERS,
    [`PUT ${SanRafaelCompanies.PATH}`]: { status: 503, body: {} },
  };
  static readonly OLD_NAMES = ["Rutas del Valle", "Ruta Feliz"];
  /** The companies to press, in order: the first one is unmarked and the others are marked. */
  static readonly PRESSED = [
    "Rutas del Valle",
    "Buses El Roble",
    "Viajes El Faro",
  ];
  static readonly NEW_NAMES = ["Ruta Feliz", "Buses El Roble", "Viajes El Faro"];
  static readonly REQUEST = {
    method: "PUT",
    path: SanRafaelCompanies.PATH,
    contentType: expect.stringMatching(/^application\/json\b/),
    body: { company_ids: [13, 11, 3] },
  };
  /** The checklist when it opens: the companies of the school, marked, and then the newest ones that are not among them. */
  static readonly CHECKLIST = [
    { label: "Rutas del Valle Calle 45 # 12-30", marked: true },
    { label: "Ruta Feliz Carrera 15 # 93-40", marked: true },
    { label: "Buses El Roble Avenida 19 # 104-62", marked: false },
    { label: "Escolares Andinos Transversal 3 # 52-08", marked: false },
    { label: "El Buen Camino Diagonal 61 # 24-77", marked: false },
    { label: "Viajes El Faro Calle 170 # 9-50", marked: false },
  ];

  /** Return that checklist with only the companies with those names marked. */
  static checklistWithMarked(names: string[]) {
    return SanRafaelCompanies.CHECKLIST.map(({ label }) => ({
      label,
      marked: names.some((name) => label.startsWith(name)),
    }));
  }
}

/** The texts of changing the companies of a school in each language, written out independently of the production constants. */
export class ExpectedSchoolCompanies {
  static readonly SPANISH = {
    ...ExpectedSchoolChoice.SPANISH,
    change: "Cambiar empresas",
    save: "Guardar empresas",
    cancel: "Cancelar",
    oldNames: "Empresas: Rutas del Valle y Ruta Feliz",
    newNames: "Empresas: Ruta Feliz, Buses El Roble y Viajes El Faro",
    newCount: "3 empresas · 1 estudiante",
    saved: "Guardamos las empresas de Colegio San Rafael.",
    noCompanyError: ExpectedSchoolCreation.SPANISH.noCompanyError,
    savingError: "No pudimos guardar las empresas. Inténtalo de nuevo.",
  };
  static readonly ENGLISH: typeof ExpectedSchoolCompanies.SPANISH = {
    ...ExpectedSchoolChoice.ENGLISH,
    change: "Change companies",
    save: "Save companies",
    cancel: "Cancel",
    oldNames: "Companies: Rutas del Valle and Ruta Feliz",
    newNames: "Companies: Ruta Feliz, Buses El Roble and Viajes El Faro",
    newCount: "3 companies · 1 student",
    saved: "We saved the companies of Colegio San Rafael.",
    noCompanyError: ExpectedSchoolCreation.ENGLISH.noCompanyError,
    savingError: "We couldn't save the companies. Please try again.",
  };
  static readonly LANGUAGE_ROWS = [
    {
      name: "Spanish",
      language: "es",
      expected: ExpectedSchoolCompanies.SPANISH,
    },
    {
      name: "English",
      language: "en",
      expected: ExpectedSchoolCompanies.ENGLISH,
    },
  ];
}
