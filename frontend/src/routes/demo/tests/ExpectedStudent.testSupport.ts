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
  private static card(values: string[]) {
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
