import { BusFieldLimits, BusStepOptions } from "@/routes/demo/constants";
import {
  RequiredTextRules,
  type TextErrorReason,
} from "@/routes/demo/utils/RequiredTextRules";
import { type BusFieldName, type BusStep } from "@/shared/constants";

/** What each text field to register a bus holds, as the visitor wrote it. A field that never changed is missing. */
export type BusFieldValues = Partial<Record<BusFieldName, string>>;

/** Why each rejected field was rejected, by the rules or because its value belongs to another bus, by field name. A field without an error is missing or undefined. */
export type BusFieldErrors = Partial<Record<BusFieldName, TextErrorReason | "taken">>;

/** The rules that the text fields of each step to register a bus must follow, which are the same as the server's. */
export class BusFieldRules {
  /** Return the text of one field without outer spaces, which do not count, or an empty one if it never changed. */
  static textOf(name: BusFieldName, values: BusFieldValues): string {
    return (values[name] ?? "").trim();
  }

  /** Return why each field of that step breaks the rules, if it does. */
  static check(step: BusStep, values: BusFieldValues): BusFieldErrors {
    return Object.fromEntries(
      BusStepOptions.FIELDS[step].map((name) => [
        name,
        RequiredTextRules.check(
          BusFieldRules.textOf(name, values),
          BusFieldLimits.MAX_CHARACTERS[name],
        ),
      ]),
    );
  }
}
