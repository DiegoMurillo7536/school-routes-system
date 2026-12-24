/** Named colors of the ready-made drawing pieces, named by what they paint, or by their tone when several parts share them. */
export class DrawingPalette {
  static readonly WHITE = "#FFFFFF";
  static readonly NAVY = "#18174F";
  static readonly SHADOW = "#0F172A";
  static readonly INK = "#1E293B";
  static readonly CHEEK = "#F9A8A8";
  static readonly SCHOOL_YELLOW = "#F5B700";
  static readonly BUS_LOWER_BODY = "#D99A00";
  static readonly BUS_WINDOW = "#CFE8F7";
  static readonly HEADLIGHT = "#FFF7D6";
  static readonly HUBCAP = "#CBD5E1";
  static readonly WHEEL_HUB = "#475569";
  static readonly SAFETY_VEST = "#FB923C";
  static readonly VEST_STRIPE = "#FEF3C7";
}

/** The font of the text painted on the drawings. */
export class DrawingFont {
  static readonly FAMILY = "Lexend Variable, sans-serif";
}

/** The white sign on the side of the bus, in the units of the bus. */
export class BusSign {
  /** The middle of the sign, where its text is centered. */
  static readonly CENTER_X = -17;
  static readonly WIDTH = 418;
}

/** The style that every speech bubble shares, in the units of the bubble. */
export class SpeechBubbleStyle {
  static readonly CORNER_RADIUS = 18;
  static readonly BORDER_WIDTH = 2.5;
}
