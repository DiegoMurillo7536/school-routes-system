import {
  StudentListLimit,
  type StudentLook,
  StudentLooks,
} from "@/routes/demo/constants";
import { type SavedStudent } from "@/routes/demo/services/StudentsApi";

/** A saved student with the look it has in every drawing. */
export interface DrawnStudent extends SavedStudent {
  look: StudentLook;
}

/** Gives the newest students of a school or of a company, newest first, the looks they are drawn with. */
export class DrawnStudents {
  /** Return the students that the server sent, newest first, with their looks, which they take from the oldest to the newest, as if they were registered in this visit. */
  static from(students: readonly SavedStudent[]): DrawnStudent[] {
    return students.reduceRight<DrawnStudent[]>(
      (drawn, student) => DrawnStudents.withNewest(drawn, student),
      [],
    );
  }

  /** Return the students with a new one, which takes the next look, before the others, without those over the limit. */
  static withNewest(
    students: readonly DrawnStudent[],
    student: SavedStudent,
  ): DrawnStudent[] {
    return [
      { ...student, look: DrawnStudents.nextLook(students) },
      ...students,
    ].slice(0, StudentListLimit.MAX_STUDENTS);
  }

  /** Return the look of the next student to register after those, which are newest first. */
  static nextLook(students: readonly DrawnStudent[]) {
    return StudentLooks.after(students.at(0)?.look);
  }
}
