import { expect } from "vitest";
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
  static readonly ANSWERS = {
    ...ColegioMarAzul.ANSWERS,
    [`POST ${SaraMolina.PATH}`]: { status: 201, body: { id: 1 } },
  };
  static readonly PRIVATE_VALUES = ["9912345678", "300 555 0142", "9987654321"];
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
