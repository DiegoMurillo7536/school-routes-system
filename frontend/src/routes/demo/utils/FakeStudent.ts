import { FakeStudentOptions, StudentFormOptions } from "@/routes/demo/constants";
import { FakeData } from "@/routes/demo/utils/FakeData";
import { type StudentFieldName, type StudentShift } from "@/shared/constants";

/** The invented data of a student and its parent: a text for each field and a schedule. */
interface FakeStudentData {
  values: Record<StudentFieldName, string>;
  shift: StudentShift;
}

/** Invents students, so that a visitor can fill in the form without typing. */
export class FakeStudent {
  /** Return the random data of an invented student that the form accepts, with a parent who has the same last name, and with texts short enough for the card to show them whole. */
  static create(): FakeStudentData {
    const lastName = FakeData.lastName();
    const [studentDocument, parentDocument] = FakeData.twoDocuments();
    return {
      values: {
        "student.name": `${FakeData.firstName()} ${lastName}`,
        "student.document": studentDocument,
        "student.course": FakeData.oneOf(FakeStudentOptions.COURSES),
        "parent.name": `${FakeData.firstName()} ${lastName}`,
        "parent.phone": FakeData.phone(),
        "parent.document": parentDocument,
      },
      shift: FakeData.oneOf(StudentFormOptions.SHIFTS),
    };
  }
}
