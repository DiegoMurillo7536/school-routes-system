import { CompanyFieldLimits } from "@/routes/demo/constants";
import {
  RequiredTextRules,
  type TextErrorReason,
} from "@/routes/demo/utils/RequiredTextRules";
import { type PageCopy } from "@/shared/language/translationConstants";

/** The name that identifies each field of the company form, in the form and in the page copy. */
export type FieldName = keyof PageCopy["demoFields"];

/** Why the value of a field was rejected, by the rules or by the server. */
export type FieldErrorReason = TextErrorReason | "nameTaken";

/** Why each rejected field was rejected, by field name. A field without an error is missing or undefined. */
export type FieldErrors = Partial<Record<FieldName, FieldErrorReason>>;

/** The rules that the values of the company form must follow before they are sent, which are the same as the server's. */
export class CompanyFieldRules {
  /** Return why each value breaks the rules, if it does. The values must come without outer spaces, which do not count. */
  static check(values: Record<FieldName, string>): FieldErrors {
    return {
      companyName: CompanyFieldRules.reasonFor("companyName", values),
      address: CompanyFieldRules.reasonFor("address", values),
      administratorName: CompanyFieldRules.reasonFor(
        "administratorName",
        values,
      ),
      role: CompanyFieldRules.reasonFor("role", values),
    };
  }

  /** Return why the value of one field breaks the rules, or undefined if it follows them. */
  private static reasonFor(
    name: FieldName,
    values: Record<FieldName, string>,
  ): TextErrorReason | undefined {
    return RequiredTextRules.check(
      values[name],
      CompanyFieldLimits.MAX_CHARACTERS[name],
    );
  }
}
