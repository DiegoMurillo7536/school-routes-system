import { ApiPaths } from "@/routes/demo/constants";
import { CreationRequest } from "@/routes/demo/services/CreationRequest";
import { type StudentShift } from "@/shared/constants";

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

/** How saving a student ended: it was saved, or it failed for any reason. */
export type StudentSavingResult =
  | { status: "saved"; student: SavedStudent }
  | { status: "failed" };

/** Sends the requests about students to the server. */
export class StudentsApi {
  /** Save the student with its parent in the school with that id and return how it ended, with the student as it was sent, because the server only answers its id. Not reaching the server counts as a failure. */
  static async save(
    schoolId: number,
    data: StudentData,
  ): Promise<StudentSavingResult> {
    const result = await CreationRequest.sendWithConflict<
      { id: number },
      { status: "failed" }
    >(ApiPaths.studentsOf(schoolId), data, () => ({ status: "failed" }));
    if (result.status === "failed") {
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
