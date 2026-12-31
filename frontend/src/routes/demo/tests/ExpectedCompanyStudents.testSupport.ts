import {
  CompanySelection,
  ExistingBuses,
} from "@/routes/demo/tests/ExpectedBus.testSupport";
import {
  ExpectedStudentRegistration,
  SaraMolina,
  TakenStudentDocument,
} from "@/routes/demo/tests/ExpectedStudent.testSupport";
import { type ServerAnswer } from "@/routes/demo/tests/ServerFake.testSupport";

/** The students of "Rutas del Valle", with the schools and the buses that it can choose for them: the server's answers and the request that "Sara Molina" must become. */
export class RutasDelValleStudents {
  static readonly PATH = "/api/companies/9/students";
  static readonly SCHOOLS_PATH = "/api/companies/9/schools";
  static readonly BUSES_PATH = "/api/companies/9/buses";
  static readonly SAN_RAFAEL = { id: 31, name: "Colegio San Rafael" };
  static readonly MAR_AZUL = { id: 24, name: "Colegio Mar Azul" };
  static readonly SCHOOLS = [
    RutasDelValleStudents.SAN_RAFAEL,
    RutasDelValleStudents.MAR_AZUL,
  ];
  static readonly BUS_907 = ExistingBuses.BUS_907;
  static readonly TRB_482 = {
    ...ExistingBuses.BUS_907,
    id: 17,
    plate: "TRB 482",
    model: "Chevrolet NKR 2022",
    color: "blue",
  };
  static readonly BUSES = [
    RutasDelValleStudents.BUS_907,
    RutasDelValleStudents.TRB_482,
  ];
  /** The names of its 5 newest students, newest first. */
  static readonly FIVE_NAMES = ["Elisa", "Darío", "Carla", "Beto", "Ana"];
  static readonly UNAVAILABLE: ServerAnswer = {
    status: 503,
    body: { detail: "The service is unavailable. Try again later." },
  };
  static readonly ANSWERS: Record<string, ServerAnswer> = {
    ...CompanySelection.ANSWERS,
    [`GET ${RutasDelValleStudents.BUSES_PATH}`]: {
      status: 200,
      body: RutasDelValleStudents.BUSES,
    },
    [`GET ${RutasDelValleStudents.SCHOOLS_PATH}`]: {
      status: 200,
      body: RutasDelValleStudents.SCHOOLS,
    },
    [`GET ${RutasDelValleStudents.PATH}`]: {
      status: 200,
      body: RutasDelValleStudents.FIVE_NAMES.map((name, index) => ({
        id: 60 - index,
        student: { name, course: "2.º A", shift: "afternoon" },
        parent: { name: "Marta Ruiz" },
        school: { name: RutasDelValleStudents.SAN_RAFAEL.name },
        bus: { plate: "BUS 907", color: "orange" },
      })),
    },
    [`POST ${RutasDelValleStudents.PATH}`]: { status: 201, body: { id: 73 } },
  };
  /** Saving "Sara Molina" in "Colegio Mar Azul" and the bus "TRB 482". */
  static readonly REQUEST = RutasDelValleStudents.requestWith({});

  /** Return the server's answers with those instead of the usual ones. */
  static answersWith(
    answers: Record<string, ServerAnswer>,
  ): Record<string, ServerAnswer> {
    return { ...RutasDelValleStudents.ANSWERS, ...answers };
  }

  /** Return the server's answers when saving the student is rejected because of that field. */
  static answersRejecting(field: string) {
    return RutasDelValleStudents.answersWith({
      [`POST ${RutasDelValleStudents.PATH}`]: {
        status: 409,
        body: { detail: { field, message: "The value was rejected." } },
      },
    });
  }

  /** Return the request that saves "Sara Molina" with those parts of its body instead of the usual ones. */
  static requestWith(changes: Record<string, unknown>) {
    return {
      ...SaraMolina.REQUEST,
      path: RutasDelValleStudents.PATH,
      body: {
        school_id: RutasDelValleStudents.MAR_AZUL.id,
        bus_id: RutasDelValleStudents.TRB_482.id,
        ...SaraMolina.REQUEST.body,
        ...changes,
      },
    };
  }
}

/** What the pages of the students of "Rutas del Valle" show in each language, written out independently of the production constants. */
export class ExpectedCompanyStudents {
  static readonly SPANISH = {
    chooseExisting: "Elegir una existente",
    useCompany: "Usar esta empresa",
    busesHeading: "Los buses de Rutas del Valle",
    seeStudents: "Ver estudiantes",
    seeBuses: "Ver buses",
    listHeading: "Los estudiantes de Rutas del Valle",
    drawing: "Los estudiantes de Rutas del Valle junto a su bus",
    registerAnother: "Registrar otro estudiante",
    formHeading: "Registra un estudiante de Rutas del Valle",
    routeGroup: "Su ruta",
    schoolGroup: "Colegio",
    busGroup: "Bus",
    noSchoolOnCard: "Su colegio",
    noBusOnCard: "Sin bus aún",
    sara: ExpectedStudentRegistration.SPANISH,
    saraRoute: "Colegio: Colegio Mar Azul · Bus: TRB 482",
    olderRoute: "Colegio: Colegio San Rafael · Bus: BUS 907",
    schoolMissing: "Elige el colegio.",
    busMissing: "Elige el bus.",
    schoolRejected: "Este colegio ya no trabaja con la empresa. Elige otro.",
    busRejected: "Este bus ya no es de la empresa. Elige otro.",
    noSchoolsHeading: "Ningún colegio trabaja todavía con Rutas del Valle",
    noSchoolsText: "Primero, un colegio tiene que elegir esta empresa.",
    backToStudents: "Volver a los estudiantes",
    studentsFailed: "No pudimos cargar los estudiantes. Inténtalo de nuevo.",
    optionsFailed: "No pudimos cargar los colegios y los buses.",
    savingFailed: "No pudimos guardar el estudiante. Inténtalo de nuevo.",
    retry: "Intentar de nuevo",
  };
  static readonly ENGLISH: typeof ExpectedCompanyStudents.SPANISH = {
    chooseExisting: "Choose an existing one",
    useCompany: "Use this company",
    busesHeading: "The buses of Rutas del Valle",
    seeStudents: "See students",
    seeBuses: "See buses",
    listHeading: "The students of Rutas del Valle",
    drawing: "The students of Rutas del Valle next to their bus",
    registerAnother: "Register another student",
    formHeading: "Register a student of Rutas del Valle",
    routeGroup: "Their route",
    schoolGroup: "School",
    busGroup: "Bus",
    noSchoolOnCard: "Their school",
    noBusOnCard: "No bus yet",
    sara: ExpectedStudentRegistration.ENGLISH,
    saraRoute: "School: Colegio Mar Azul · Bus: TRB 482",
    olderRoute: "School: Colegio San Rafael · Bus: BUS 907",
    schoolMissing: "Choose the school.",
    busMissing: "Choose the bus.",
    schoolRejected:
      "This school no longer works with the company. Choose another one.",
    busRejected:
      "This bus no longer belongs to the company. Choose another one.",
    noSchoolsHeading: "No school works with Rutas del Valle yet",
    noSchoolsText: "First, a school has to choose this company.",
    backToStudents: "Back to the students",
    studentsFailed: "We couldn't load the students. Please try again.",
    optionsFailed: "We couldn't load the schools and the buses.",
    savingFailed: "We couldn't save the student. Please try again.",
    retry: "Try again",
  };
  static readonly LANGUAGE_ROWS = [
    { name: "Spanish", language: "es", expected: ExpectedCompanyStudents.SPANISH },
    { name: "English", language: "en", expected: ExpectedCompanyStudents.ENGLISH },
  ];
}

/** Registering a student while "Rutas del Valle" has none, in Spanish, written out independently of the production constants. */
export class ExpectedNoCompanyStudents {
  static readonly TEXT = "Rutas del Valle todavía no tiene estudiantes";
  static readonly REGISTER = "Registrar un estudiante";
}

/** The school or the bus that the server rejects when "Sara Molina" is saved, in each language: the group that must say why and get the focus, the option to choose then and the request it must become. */
export class RejectedRoute {
  static readonly ROWS = ExpectedCompanyStudents.LANGUAGE_ROWS.flatMap(
    ({ name, language, expected }) => [
      {
        name,
        language,
        expected,
        field: "school",
        group: expected.schoolGroup,
        error: expected.schoolRejected,
        otherOption: RutasDelValleStudents.SAN_RAFAEL.name,
        newRequest: RutasDelValleStudents.requestWith({
          school_id: RutasDelValleStudents.SAN_RAFAEL.id,
        }),
      },
      {
        name,
        language,
        expected,
        field: "bus",
        group: expected.busGroup,
        error: expected.busRejected,
        otherOption: RutasDelValleStudents.BUS_907.plate,
        newRequest: RutasDelValleStudents.requestWith({
          bus_id: RutasDelValleStudents.BUS_907.id,
        }),
      },
    ],
  );
}

/** Saving "Sara Molina" from the company with the document of another student, in Spanish: the field, its error and the request with another document. */
export class TakenCompanyStudentDocument {
  static readonly LABEL = "Documento";
  static readonly ERROR = "Ya existe un estudiante con este documento";
  static readonly NEW_REQUEST = RutasDelValleStudents.requestWith({
    student: TakenStudentDocument.NEW_REQUEST.body.student,
  });
}
