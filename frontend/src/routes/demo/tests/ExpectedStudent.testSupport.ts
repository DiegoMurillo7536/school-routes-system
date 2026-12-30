import { expect } from "vitest";
import { ExpectedFieldErrors } from "@/routes/demo/tests/ExpectedFieldErrors.testSupport";
import {
  ColegioMarAzul,
  ExpectedSchoolCreation,
} from "@/routes/demo/tests/ExpectedSchool.testSupport";

/** What the page shows and the visitor types to register "Sara Molina" in one language. */
export interface StudentRegistrationExample {
  /** The texts of the steps that save the school before. */
  school: typeof ExpectedSchoolCreation.SPANISH;
  notice: string;
  /** What the visitor types in each group of fields, by the name of the group and the label of the field. */
  typed: Record<string, Record<string, string>>;
  studentGroup: string;
  scheduleGroup: string;
  schedules: string[];
  chosenSchedule: string;
  save: string;
  saved: { heading: string; status: string; name: string; details: string[] };
}

/** The student "Sara Molina" that the visitor registers with her parent in "Colegio Mar Azul": the request it must become, the server's answers and the values that the page must not show once she is saved. */
export class SaraMolina {
  static readonly PATH = "/api/schools/1/students";
  static readonly REQUEST = {
    method: "POST",
    path: SaraMolina.PATH,
    contentType: expect.stringMatching(/^application\/json\b/),
    body: {
      student: {
        name: "Sara Molina",
        document: "9912345678",
        course: "4.º B",
        shift: "morning",
      },
      parent: {
        name: "Lucía Molina",
        phone: "300 555 0142",
        document: "9987654321",
      },
    },
  };
  static readonly ANSWERS = SaraMolina.answersWith(1);
  static readonly PRIVATE_VALUES = ["9912345678", "300 555 0142", "9987654321"];

  /** Return the server's answers when the next student saved gets that id. */
  static answersWith(id: number) {
    return {
      ...ColegioMarAzul.ANSWERS,
      [`POST ${SaraMolina.PATH}`]: { status: 201, body: { id } },
    };
  }
}

/** Registering "Sara Molina" in each language, with outer spaces in her name, written out independently of the production constants. */
export class ExpectedStudentRegistration {
  static readonly SPANISH: StudentRegistrationExample = {
    school: ExpectedSchoolCreation.SPANISH,
    notice:
      "Es una prueba: usa datos inventados, porque otros visitantes podrán verlos.",
    typed: {
      Estudiante: {
        "Nombre completo": "  Sara Molina  ",
        Documento: "9912345678",
        Curso: "4.º B",
      },
      Acudiente: {
        "Nombre completo": "Lucía Molina",
        Teléfono: "300 555 0142",
        Documento: "9987654321",
      },
    },
    studentGroup: "Estudiante",
    scheduleGroup: "Jornada",
    schedules: ["Mañana", "Tarde", "Única"],
    chosenSchedule: "Mañana",
    save: "Guardar estudiante",
    saved: {
      heading: "Los estudiantes de Colegio Mar Azul",
      status: "Guardamos a Sara Molina.",
      name: "Sara Molina",
      details: ["Curso: 4.º B", "Jornada: Mañana", "Acudiente: Lucía Molina"],
    },
  };
  static readonly ENGLISH: StudentRegistrationExample = {
    school: ExpectedSchoolCreation.ENGLISH,
    notice:
      "This is a demo: use made-up data, because other visitors will be able to see it.",
    typed: {
      Student: {
        "Full name": "  Sara Molina  ",
        "ID document": "9912345678",
        Grade: "4.º B",
      },
      Parent: {
        "Full name": "Lucía Molina",
        Phone: "300 555 0142",
        "ID document": "9987654321",
      },
    },
    studentGroup: "Student",
    scheduleGroup: "Schedule",
    schedules: ["Morning", "Afternoon", "Full day"],
    chosenSchedule: "Morning",
    save: "Save student",
    saved: {
      heading: "The students of Colegio Mar Azul",
      status: "Sara Molina was saved.",
      name: "Sara Molina",
      details: ["Grade: 4.º B", "Schedule: Morning", "Parent: Lucía Molina"],
    },
  };
  /** One row for each language, for the tests that check the page in both. */
  static readonly LANGUAGE_ROWS = [
    {
      name: "Spanish",
      language: "es",
      expected: ExpectedStudentRegistration.SPANISH,
    },
    {
      name: "English",
      language: "en",
      expected: ExpectedStudentRegistration.ENGLISH,
    },
  ];
}

/** The drawings of the students in Spanish, written out independently of the production constants: each one with its accessible name and the texts painted on it, in alphabetical order. */
export class ExpectedStudentDrawing {
  static readonly EMPTY_CARD = ExpectedStudentDrawing.card([
    "Sin nombre aún",
    "—",
    "—",
    "Sin nombre aún",
  ]);
  static readonly SARA_CARD = ExpectedStudentDrawing.card([
    "Sara Molina",
    "4.º B",
    "Mañana",
    "Lucía Molina",
  ]);
  static readonly SCHOOL_WITH_SARA = {
    name: "Colegio Mar Azul y sus estudiantes: Sara Molina",
    texts: [ColegioMarAzul.NAME],
  };

  /** Return the card of a student of "Colegio Mar Azul" with those values besides its labels. */
  static card(values: string[]) {
    return {
      name: "El carné del estudiante, con su nombre, su curso, su jornada y su acudiente",
      texts: [
        ColegioMarAzul.NAME,
        "Curso",
        "Jornada",
        "Acudiente",
        ...values,
      ].sort(),
    };
  }
}

/** Registering more students after "Sara Molina" in Spanish, written out independently of the production constants. */
export class ExpectedMoreStudents {
  static readonly ANOTHER = "Registrar otro estudiante";
  /** Her brother, with the same parent. */
  static readonly MATEO = ExpectedMoreStudents.student(
    "Mateo Molina",
    "9923456789",
    "2.º A",
    "Tarde",
  );
  static readonly SIBLINGS_DRAWING =
    "Colegio Mar Azul y sus estudiantes: Mateo Molina, Sara Molina";
  /** Ids as a server used by other visitors gives them, neither in a row nor from 1. */
  static readonly SPACED_IDS = [41, 58];
  static readonly SIX_NAMES = ["Ana", "Beto", "Carla", "Darío", "Elisa", "Fabio"];
  static readonly NEWEST_5_NAMES = ["Fabio", "Elisa", "Darío", "Carla", "Beto"];
  static readonly NEWEST_5_DRAWING =
    "Colegio Mar Azul y sus estudiantes: Fabio, Elisa, Darío, Carla, Beto";

  /** Return how to register a student with those values and the parent of "Sara Molina", and what the page then shows. */
  static student(
    name: string,
    document: string,
    course = "4.º B",
    schedule = "Mañana",
  ): StudentRegistrationExample {
    const sara = ExpectedStudentRegistration.SPANISH;
    return {
      ...sara,
      typed: {
        ...sara.typed,
        Estudiante: {
          "Nombre completo": name,
          Documento: document,
          Curso: course,
        },
      },
      chosenSchedule: schedule,
      saved: {
        ...sara.saved,
        status: `Guardamos a ${name}.`,
        name,
        details: [
          `Curso: ${course}`,
          `Jornada: ${schedule}`,
          "Acudiente: Lucía Molina",
        ],
      },
    };
  }
}

/** Saving "Sara Molina" with the document of another student: the server's answers, the error in each language, written out independently of the production constants, and another document to try then, with the request it must become. */
export class TakenStudentDocument {
  static readonly ANSWERS = {
    ...ColegioMarAzul.ANSWERS,
    [`POST ${SaraMolina.PATH}`]: {
      status: 409,
      body: {
        detail: {
          field: "student.document",
          message: "A student with this document is already registered.",
        },
      },
    },
  };
  static readonly NEW_DOCUMENT = "9934567890";
  static readonly NEW_REQUEST = {
    ...SaraMolina.REQUEST,
    body: {
      ...SaraMolina.REQUEST.body,
      student: {
        ...SaraMolina.REQUEST.body.student,
        document: TakenStudentDocument.NEW_DOCUMENT,
      },
    },
  };
  static readonly LANGUAGE_ROWS = [
    {
      name: "Spanish",
      language: "es",
      expected: ExpectedStudentRegistration.SPANISH,
      label: "Documento",
      error: "Ya existe un estudiante con este documento",
    },
    {
      name: "English",
      language: "en",
      expected: ExpectedStudentRegistration.ENGLISH,
      label: "ID document",
      error: "A student with this document already exists",
    },
  ];
}

/** What the student form says about the values that it rejects, written out independently of the production constants. */
export class RejectedStudentValue {
  static readonly NO_SCHEDULE = "Elige una jornada";
  static readonly EMPTY_FORM_ROWS = [
    {
      name: "Spanish",
      language: "es",
      expected: ExpectedStudentRegistration.SPANISH,
      required: ExpectedFieldErrors.REQUIRED,
      noSchedule: RejectedStudentValue.NO_SCHEDULE,
    },
    {
      name: "English",
      language: "en",
      expected: ExpectedStudentRegistration.ENGLISH,
      required: "This field is required",
      noSchedule: "Choose a schedule",
    },
  ];
  /** The student in Spanish with every text one character over its limit. */
  static readonly TOO_LONG: StudentRegistrationExample = {
    ...ExpectedStudentRegistration.SPANISH,
    typed: {
      Estudiante: {
        "Nombre completo": "a".repeat(101),
        Documento: "9".repeat(21),
        Curso: "4".repeat(21),
      },
      Acudiente: {
        "Nombre completo": "a".repeat(101),
        Teléfono: "3".repeat(21),
        Documento: "9".repeat(21),
      },
    },
  };

  /** Return the errors expected when every text field has the one given for its label, with the focus on the first field. */
  static onEveryField(
    { typed }: StudentRegistrationExample,
    errorOf: (label: string) => string,
  ) {
    return Object.entries(typed)
      .flatMap(([group, values]) =>
        Object.keys(values).map((label) => ({ group, label })),
      )
      .map(({ group, label }, index) => ({
        group,
        label,
        error: errorOf(label),
        focused: index === 0,
      }));
  }
}

/** What the student form holds: each text and the chosen schedule, or undefined if there is none. */
export interface EnteredStudent {
  name: string;
  document: string;
  course: string;
  parentName: string;
  phone: string;
  parentDocument: string;
  schedule?: string;
}

/** Filling in the student form with fake data in Spanish, and what every fake student must be, written out independently of the production constants. */
export class FakeStudentData {
  static readonly BUTTON = "Llenar con datos de prueba";
  /** How many students a test asks for to see that they vary: with 3 schedules, all of them having the same one is practically impossible. */
  static readonly MANY = 30;
  /** From 1 to 100 characters, without outer spaces. */
  static readonly NAME = /^(?=.{1,100}$)\S(.*\S)?$/;
  /** From 1 to 20 characters, without outer spaces. */
  static readonly COURSE = /^(?=.{1,20}$)\S(.*\S)?$/;
  /** 10 digits that start with 99, as no real document does. */
  static readonly DOCUMENT = /^99\d{8}$/;
  static readonly PHONE = /^300 555 \d{4}$/;
  /** A valid fake student, whatever its values are. */
  static readonly VALID = {
    name: expect.stringMatching(FakeStudentData.NAME),
    document: expect.stringMatching(FakeStudentData.DOCUMENT),
    course: expect.stringMatching(FakeStudentData.COURSE),
    parentName: expect.stringMatching(FakeStudentData.NAME),
    phone: expect.stringMatching(FakeStudentData.PHONE),
    parentDocument: expect.stringMatching(FakeStudentData.DOCUMENT),
    schedule: expect.stringMatching(/^(Mañana|Tarde|Única)$/),
  };
  /** The shift that the server expects for each schedule in Spanish. */
  private static readonly SHIFTS: Record<string, string> = {
    Mañana: "morning",
    Tarde: "afternoon",
    Única: "full_day",
  };

  /** Return the request that saves exactly that student. */
  static requestOf(student: EnteredStudent) {
    const { name, document, course, schedule = "" } = student;
    return {
      ...SaraMolina.REQUEST,
      body: {
        student: {
          name,
          document,
          course,
          shift: FakeStudentData.SHIFTS[schedule],
        },
        parent: {
          name: student.parentName,
          phone: student.phone,
          document: student.parentDocument,
        },
      },
    };
  }

  /** Return the card expected beside the form that holds that student. */
  static cardOf({ name, course, schedule = "", parentName }: EnteredStudent) {
    return ExpectedStudentDrawing.card([name, course, schedule, parentName]);
  }
}

/** Leaving the first student of "Colegio Mar Azul" for later: the button, what the page without students then says and how its drawing is named, in each language, written out independently of the production constants. */
export class ExpectedNoStudents {
  static readonly SPANISH = {
    later: "Hacerlo después",
    text: "Colegio Mar Azul todavía no tiene estudiantes",
    drawing: "Colegio Mar Azul, sin estudiantes todavía",
    register: "Registrar un estudiante",
  };
  static readonly ENGLISH = {
    later: "Do it later",
    text: "Colegio Mar Azul has no students yet",
    drawing: "Colegio Mar Azul, with no students yet",
    register: "Register a student",
  };
  static readonly LANGUAGE_ROWS = [
    {
      name: "Spanish",
      language: "es",
      expected: ExpectedStudentRegistration.SPANISH,
      noStudents: ExpectedNoStudents.SPANISH,
    },
    {
      name: "English",
      language: "en",
      expected: ExpectedStudentRegistration.ENGLISH,
      noStudents: ExpectedNoStudents.ENGLISH,
    },
  ];
}

/** Saving "Sara Molina" while the server cannot save students: its answers and the alert in each language, written out independently of the production constants. */
export class FailedStudentSaving {
  static readonly ANSWERS = {
    ...ColegioMarAzul.ANSWERS,
    [`POST ${SaraMolina.PATH}`]: {
      status: 503,
      body: { detail: "The service is unavailable. Try again later." },
    },
  };
  static readonly SPANISH_ALERT =
    "No pudimos guardar el estudiante. Inténtalo de nuevo.";
  static readonly ENGLISH_ALERT =
    "We couldn't save the student. Please try again.";
}
