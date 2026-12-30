import { ApiPaths } from "@/routes/demo/constants";
import {
  CreationRequest,
  type FieldCreationFailure,
} from "@/routes/demo/services/CreationRequest";
import {
  type StudentShift,
  type UniqueStudentField,
  UniqueStudentFields,
} from "@/shared/constants";

/** What the visitor enters to register a student, in the shape the server expects. */
export interface StudentData {
  student: {
    name: string;
    document: string;
    course: string;
    shift: StudentShift;
  };
  parent: { name: string; phone: string; document: string };
}

/** A student saved on the server, with what the page shows of it: neither the documents nor the phone. */
export interface SavedStudent {
  id: number;
  name: string;
  course: string;
  shift: StudentShift;
  parent: { name: string };
}

/** How saving a student ended: it was saved, the value of a field belongs to another student, or it failed for any other reason. */
export type StudentSavingResult =
  | { status: "saved"; student: SavedStudent }
  | FieldCreationFailure<UniqueStudentField>;

/** Sends the requests about students to the server. */
export class StudentsApi {
  /** Save the student with its parent in the school with that id and return how it ended, with the student as it was sent, because the server only answers its id. Not reaching the server counts as a failure. */
  static async save(
    schoolId: number,
    data: StudentData,
  ): Promise<StudentSavingResult> {
    const result = await CreationRequest.sendWithUniqueFields<
      { id: number },
      UniqueStudentField
    >(ApiPaths.studentsOf(schoolId), data, UniqueStudentFields.ALL);
    if (result.status !== "created") {
      return result;
    }
    const { name, course, shift } = data.student;
    return {
      status: "saved",
      student: {
        id: result.created.id,
        name,
        course,
        shift,
        parent: { name: data.parent.name },
      },
    };
  }
}
