import { CompanyBusSign } from "@/routes/demo/constants";

/** A company name as it is painted on the bus: its text and the font size that fits it on the sign. */
export class PaintedCompanyName {
  /** The text painted on the sign. */
  readonly text: string;

  /** Trim the company name and shorten it if it is long, or use the default name if it is empty. */
  constructor(companyName: string, defaultName: string) {
    this.text = PaintedCompanyName.shorten(companyName.trim()) || defaultName;
  }

  /** Return the largest font size for short names, and a smaller one the more room the letters may take, so the text stays inside the sign. */
  get fontSize() {
    // An emoji counts as two wide characters, its two halves, because it is wider than any letter.
    const widthInEms = this.text
      .split("")
      .reduce(
        (ems, character) => ems + PaintedCompanyName.characterEms(character),
        0,
      );
    return Math.min(
      CompanyBusSign.MAX_FONT_SIZE,
      Math.floor(CompanyBusSign.TEXT_WIDTH / widthInEms),
    );
  }

  /** Return the name as it is if it fits in the most characters painted, or else its start followed by an ellipsis. */
  private static shorten(name: string) {
    // Array.from splits by code point, so an emoji is never cut in half.
    const characters = Array.from(name);
    if (characters.length <= CompanyBusSign.MAX_CHARACTERS) {
      return name;
    }
    const start = characters.slice(0, CompanyBusSign.MAX_CHARACTERS - 1);
    return start.join("").trimEnd() + CompanyBusSign.ELLIPSIS;
  }

  /** Return the most room that a character may take on the sign, as a share of the font size. */
  private static characterEms(character: string) {
    if (CompanyBusSign.NARROW_CHARACTER.test(character)) {
      return CompanyBusSign.NARROW_CHARACTER_EMS;
    }
    if (CompanyBusSign.MEDIUM_CHARACTER.test(character)) {
      return CompanyBusSign.MEDIUM_CHARACTER_EMS;
    }
    return CompanyBusSign.WIDE_CHARACTER_EMS;
  }
}
