import { ExpectedSchoolCreation } from "@/routes/demo/tests/ExpectedSchool.testSupport";
import { SaraMolina } from "@/routes/demo/tests/ExpectedStudent.testSupport";

/** The schools the server already has, newest first as it sends them, and the students of the newest one. */
export class RegisteredSchools {
  static readonly PATH = "/api/schools";
  static readonly CEREZOS = {
    id: 7,
    name: "Colegio Los Cerezos",
    created_at: "2026-03-14T12:00:00Z",
    companies: [
      { id: 9, name: "Rutas del Valle", address: "Calle 45 # 12-30" },
      { id: 11, name: "Buses El Roble", address: "Avenida 19 # 104-62" },
      { id: 5, name: "El Buen Camino", address: "Diagonal 61 # 24-77" },
    ],
    student_count: 5,
  };
  static readonly SAN_RAFAEL = {
    id: 4,
    name: "Colegio San Rafael",
    created_at: "2026-03-10T12:00:00Z",
    companies: [
      { id: 9, name: "Rutas del Valle", address: "Calle 45 # 12-30" },
      { id: 13, name: "Ruta Feliz", address: "Carrera 15 # 93-40" },
    ],
    student_count: 1,
  };
  static readonly ACACIAS = {
    id: 2,
    name: "Colegio Las Acacias",
    created_at: "2026-02-27T12:00:00Z",
    companies: [
      { id: 11, name: "Buses El Roble", address: "Avenida 19 # 104-62" },
    ],
    student_count: 0,
  };
  static readonly STUDENT_NAMES = [
    "Mateo Herrera",
    "Valentina Gómez",
    "Julián Peña",
    "Camila Vélez",
    "Andrés Muñoz",
  ];
  static readonly STUDENTS_PATH = `${RegisteredSchools.PATH}/7/students`;
  static readonly UNAVAILABLE = { status: 503, body: {} };
  static readonly ANSWERS = {
    [`GET ${RegisteredSchools.PATH}`]: {
      status: 200,
      body: [
        RegisteredSchools.CEREZOS,
        RegisteredSchools.SAN_RAFAEL,
        RegisteredSchools.ACACIAS,
      ],
    },
    [`GET ${RegisteredSchools.STUDENTS_PATH}`]: {
      status: 200,
      body: RegisteredSchools.STUDENT_NAMES.map((name, index) => ({
        id: 25 - index,
        student: { name, course: "2.º A", shift: "afternoon" },
        parent: { name: "Paula Nieto" },
      })),
    },
    [`GET ${RegisteredSchools.PATH}/2/students`]: { status: 200, body: [] },
    [`POST ${RegisteredSchools.STUDENTS_PATH}`]: {
      status: 201,
      body: { id: 30 },
    },
  };
  /** The request that registers "Sara Molina" in the newest school. */
  static readonly SARA_REQUEST = {
    ...SaraMolina.REQUEST,
    path: RegisteredSchools.STUDENTS_PATH,
  };
}

/** Choosing an existing school in each language, written out independently of the production constants. */
export class ExpectedSchoolChoice {
  static readonly SPANISH = {
    nameField: ExpectedSchoolCreation.SPANISH.nameField,
    switchName: "Qué colegio usar",
    createNew: "Crear uno nuevo",
    chooseExisting: "Elegir uno existente",
    list: "Últimos 5 colegios creados",
    cards: [
      ["Colegio Los Cerezos", "14 mar", "3 empresas · 5 estudiantes"],
      ["Colegio San Rafael", "10 mar", "2 empresas · 1 estudiante"],
      ["Colegio Las Acacias", "27 feb", "1 empresa · Sin estudiantes"],
    ],
    threeCompanies:
      "Empresas: Rutas del Valle, Buses El Roble y El Buen Camino",
    twoCompanies: "Empresas: Rutas del Valle y Ruta Feliz",
    seeStudents: "Ver estudiantes",
    studentsHeading: "Los estudiantes de Colegio Los Cerezos",
    noSchools: "Todavía no hay colegios",
    createSchool: "Crear un colegio",
    loadingError: "No pudimos cargar los colegios.",
    retry: "Intentar de nuevo",
    studentsError: "No pudimos cargar los estudiantes. Inténtalo de nuevo.",
  };
  static readonly ENGLISH: typeof ExpectedSchoolChoice.SPANISH = {
    nameField: ExpectedSchoolCreation.ENGLISH.nameField,
    switchName: "Which school to use",
    createNew: "Create a new one",
    chooseExisting: "Choose an existing one",
    list: "Last 5 schools created",
    cards: [
      ["Colegio Los Cerezos", "Mar 14", "3 companies · 5 students"],
      ["Colegio San Rafael", "Mar 10", "2 companies · 1 student"],
      ["Colegio Las Acacias", "Feb 27", "1 company · No students"],
    ],
    threeCompanies:
      "Companies: Rutas del Valle, Buses El Roble and El Buen Camino",
    twoCompanies: "Companies: Rutas del Valle and Ruta Feliz",
    seeStudents: "See students",
    studentsHeading: "The students of Colegio Los Cerezos",
    noSchools: "There are no schools yet",
    createSchool: "Create a school",
    loadingError: "We couldn't load the schools.",
    retry: "Try again",
    studentsError: "We couldn't load the students. Please try again.",
  };
  static readonly LANGUAGE_ROWS = [
    { name: "Spanish", language: "es", expected: ExpectedSchoolChoice.SPANISH },
    { name: "English", language: "en", expected: ExpectedSchoolChoice.ENGLISH },
  ];
  /** What the pages of the students say in Spanish about the schools of the list. */
  static readonly REGISTRATION_HEADING =
    "Registra un estudiante de Colegio Los Cerezos";
  static readonly EMPTY_HEADING = "Los estudiantes de Colegio Las Acacias";
  static readonly EMPTY_TEXT = "Colegio Las Acacias todavía no tiene estudiantes";
}
