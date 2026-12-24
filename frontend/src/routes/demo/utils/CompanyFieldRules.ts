import { CompanyFieldLimits } from "@/routes/demo/constants";
import { type PageCopy } from "@/shared/language/translationConstants";

/** The name that identifies each field of the company form, in the form and in the page copy. */
export type FieldName = keyof PageCopy["demoFields"];

/** Why the value of a field was rejected. */
export type FieldErrorReason = "required" | "tooLong" | "nameTaken";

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
  ): FieldErrorReason | undefined {
    // Array.from splits by code point, which is how the server counts characters.
    const length = Array.from(values[name]).length;
    if (length === 0) {
      return "required";
    }
    return length > CompanyFieldLimits.MAX_CHARACTERS[name]
      ? "tooLong"
      : undefined;
  }
}
