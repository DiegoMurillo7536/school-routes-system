import {
  StudentFieldLimits,
  StudentFormOptions,
} from "@/routes/demo/constants";
import { type ChosenRoute } from "@/routes/demo/services/RouteOptionsApi";
import {
  RequiredTextRules,
  type TextErrorReason,
} from "@/routes/demo/utils/RequiredTextRules";
import {
  type StudentFieldName,
  type StudentInputName,
  type StudentRouteField,
  StudentRouteFields,
  type StudentShift,
} from "@/shared/constants";

/** What each text field to register a student holds, as the visitor wrote it. A field that never changed is missing. */
export type StudentFieldValues = Partial<Record<StudentFieldName, string>>;

/** Why each rejected field was rejected, by the rules or because its value belongs to another student, by field name. The schedule can only be missing. The school and the bus can be missing, or "taken" if the server says that they are no longer of the company. A field without an error is missing or undefined. */
export type StudentFieldErrors = Partial<
  Record<StudentFieldName, TextErrorReason | "taken">
> & { "student.shift"?: "required" } & Partial<
    Record<StudentRouteField, "required" | "taken">
  >;

/** The rules that the fields to register a student must follow, which are the same as the server's. */
export class StudentFieldRules {
  /** Return the text of one field without outer spaces, which do not count, or an empty one if it never changed. */
  static textOf(name: StudentFieldName, values: StudentFieldValues): string {
    return (values[name] ?? "").trim();
  }

  /** Return why each field breaks the rules, if it does. The schedule is undefined until the visitor chooses one. */
  static check(
    values: StudentFieldValues,
    shift?: StudentShift,
  ): StudentFieldErrors {
    const { student, parent } = StudentFormOptions.FIELDS;
    const textErrors = Object.fromEntries(
      [...student, ...parent].map((name) => [
        name,
        RequiredTextRules.check(
          StudentFieldRules.textOf(name, values),
          StudentFieldLimits.MAX_CHARACTERS[name],
        ),
      ]),
    );
    return { ...textErrors, "student.shift": shift ? undefined : "required" };
  }

  /** Return which of the school and the bus, that a company must choose, are missing. */
  static checkRoute({ school, bus }: Partial<ChosenRoute>): StudentFieldErrors {
    return {
      school: school ? undefined : "required",
      bus: bus ? undefined : "required",
    };
  }

  /** Return the first field with an error, in the order of the page, or undefined if none has one. */
  static firstRejected(
    fieldErrors: StudentFieldErrors,
  ): StudentInputName | undefined {
    const { student, parent } = StudentFormOptions.FIELDS;
    const inPageOrder = [
      ...StudentRouteFields.ALL,
      ...student,
      "student.shift",
      ...parent,
    ] as const;
    return inPageOrder.find((name) => fieldErrors[name]);
  }
}
