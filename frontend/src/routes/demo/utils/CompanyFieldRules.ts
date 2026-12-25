import { CompanyFieldLimits } from "@/routes/demo/constants";
import { type PageCopy } from "@/shared/language/translationConstants";

/** The name that identifies each field of the company form, in the form and in the page copy. */
export type FieldName = keyof PageCopy["demoFields"];

/** Why a text breaks the rules of a required field with a limit of characters. */
export type TextErrorReason = "required" | "tooLong";

/** Why the value of a field was rejected, by the rules or by the server. */
export type FieldErrorReason = TextErrorReason | "nameTaken";

/** Why each rejected field was rejected, by field name. A field without an error is missing or undefined. */
export type FieldErrors = Partial<Record<FieldName, FieldErrorReason>>;

/** The rules that the values of the company form must follow before they are sent, which are the same as the server's. The rule of a single text and what its errors say also serve the other forms of the demo. */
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

  /** Return why a text breaks the rules of a required field with that limit of characters, or undefined if it follows them. The text must come without outer spaces, which do not count. */
  static reasonForText(
    text: string,
    maxCharacters: number,
  ): TextErrorReason | undefined {
    // Array.from splits by code point, which is how the server counts characters.
    const length = Array.from(text).length;
    if (length === 0) {
      return "required";
    }
    return length > maxCharacters ? "tooLong" : undefined;
  }

  /** Return what a field with that limit of characters says, in the language of the copy, when its text was rejected for that reason. */
  static errorText(
    reason: TextErrorReason,
    maxCharacters: number,
    copy: PageCopy,
  ): string {
    return reason === "tooLong"
      ? copy.demoFieldTooLong(maxCharacters)
      : copy.demoFieldErrors[reason];
  }

  /** Return why the value of one field breaks the rules, or undefined if it follows them. */
  private static reasonFor(
    name: FieldName,
    values: Record<FieldName, string>,
  ): TextErrorReason | undefined {
    return CompanyFieldRules.reasonForText(
      values[name],
      CompanyFieldLimits.MAX_CHARACTERS[name],
    );
  }
}
