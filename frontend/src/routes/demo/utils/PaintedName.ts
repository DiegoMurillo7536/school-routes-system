import { type NameSign, PaintedNameRules } from "@/routes/demo/constants";

/** A name as it is painted on a sign, such as the one of the bus or the school: its text and the font size that fits it there. */
export class PaintedName {
  /** The text painted on the sign. */
  readonly text: string;

  /** The measures of the sign the name is painted on. */
  private readonly sign: NameSign;

  /** Trim the name and shorten it if it is long, or use the default name if it is empty. */
  constructor(name: string, defaultName: string, sign: NameSign) {
    this.text = PaintedName.shorten(name.trim()) || defaultName;
    this.sign = sign;
  }

  /** Return the largest font size for short names, and a smaller one the more room the letters may take, so the text stays inside the sign. */
  get fontSize() {
    // An emoji counts as two wide characters, its two halves, because it is wider than any letter.
    const widthInEms = this.text
      .split("")
      .reduce(
        (ems, character) => ems + PaintedName.characterEms(character),
        0,
      );
    const room = this.sign.WIDTH - 2 * PaintedNameRules.SIGN_PADDING;
    return Math.min(this.sign.MAX_FONT_SIZE, Math.floor(room / widthInEms));
  }

  /** Return the name as it is if it fits in the most characters painted, or else its start followed by an ellipsis. */
  private static shorten(name: string) {
    // Array.from splits by code point, so an emoji is never cut in half.
    const characters = Array.from(name);
    if (characters.length <= PaintedNameRules.MAX_CHARACTERS) {
      return name;
    }
    const start = characters.slice(0, PaintedNameRules.MAX_CHARACTERS - 1);
    return start.join("").trimEnd() + PaintedNameRules.ELLIPSIS;
  }

  /** Return the most room that a character may take on the sign, as a share of the font size. */
  private static characterEms(character: string) {
    if (PaintedNameRules.NARROW_CHARACTER.test(character)) {
      return PaintedNameRules.NARROW_CHARACTER_EMS;
    }
    if (PaintedNameRules.MEDIUM_CHARACTER.test(character)) {
      return PaintedNameRules.MEDIUM_CHARACTER_EMS;
    }
    return PaintedNameRules.WIDE_CHARACTER_EMS;
  }
}
