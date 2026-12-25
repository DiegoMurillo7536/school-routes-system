import { type PageCopy } from "@/shared/language/translationConstants";

/** Why a text breaks the rules of a required field with a limit of characters. */
export type TextErrorReason = "required" | "tooLong";

/** Why the value of a field was rejected, by the rules or by the server. */
export type FieldErrorReason = TextErrorReason | "nameTaken";

/** The rules of the text of a required field with a limit of characters, which are the same as the server's, and what the field says when its text breaks them. */
export class RequiredTextRules {
  /** Return why the text breaks the rules, or undefined if it follows them. The text must come without outer spaces, which do not count. */
  static check(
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

  /** Return what the field says, in the language of the copy, when its text was rejected for that reason. */
  static errorText(
    reason: TextErrorReason,
    maxCharacters: number,
    copy: PageCopy,
  ): string {
    return reason === "tooLong"
      ? copy.demoFieldTooLong(maxCharacters)
      : copy.demoFieldErrors[reason];
  }
}
