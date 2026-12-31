import { NameListLocales } from "@/routes/demo/constants";
import { type Language } from "@/shared/constants";

/** Joins names in one sentence. */
export class NameList {
  /** Return the names separated by commas, with the word "and" of that language before the last one. */
  static join(names: readonly string[], language: Language) {
    return new Intl.ListFormat(NameListLocales.BY_LANGUAGE[language], {
      type: "conjunction",
    }).format(names);
  }
}
