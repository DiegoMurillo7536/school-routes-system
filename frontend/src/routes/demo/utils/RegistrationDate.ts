import { type Language } from "@/shared/constants";
import { type PageCopy } from "@/shared/language/translationConstants";

/** Says when a company was registered or a school was created, by the calendar of the visitor's time zone. */
export class RegistrationDate {
  /** Return the page's word for today or yesterday if the instant falls on one of them, and otherwise its day and short month in the given language. */
  static describe(createdAt: string, language: Language, copy: PageCopy) {
    const date = new Date(createdAt);
    const today = new Date();
    // Built from calendar parts, because a day lasts 23 or 25 hours when the clocks change.
    const yesterday = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - 1,
    );
    if (RegistrationDate.areSameDay(date, today)) {
      return copy.demoToday;
    }
    if (RegistrationDate.areSameDay(date, yesterday)) {
      return copy.demoYesterday;
    }
    return new Intl.DateTimeFormat(language, {
      day: "numeric",
      month: "short",
    }).format(date);
  }

  /** Return whether both instants fall on the same calendar day in the visitor's time zone. */
  private static areSameDay(one: Date, other: Date) {
    return one.toDateString() === other.toDateString();
  }
}
