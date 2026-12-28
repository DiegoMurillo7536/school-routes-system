/** Every color of every drawing of the site, once each. A color is named by its tone when several things share it, or by the thing when only it has it. */
export class DrawingPalette {
  // Whites and grays, from light to dark.
  static readonly WHITE = "#FFFFFF";
  /** The lines of the road and the paint of a white bus. */
  static readonly LANE_MARKING = "#F8FAFC";
  static readonly PHONE_LIST_ROW = "#F1F5F9";
  static readonly SIDEWALK = "#E2E8F0";
  static readonly LIGHT_SLATE = "#CBD5E1";
  static readonly SLATE = "#94A3B8";
  static readonly HERO_ROAD = "#64748B";
  static readonly DARK_SLATE = "#475569";
  static readonly PHONE_LIST_NAME = "#334155";
  /** The eyes and the smile of every face. */
  static readonly INK = "#1E293B";
  /** The shadows on the ground, which are translucent, and the screen of a camera. */
  static readonly NEAR_BLACK = "#0F172A";

  // Blues, from light to dark.
  static readonly ASSISTANT_BACKDROP = "#EEF2FF";
  static readonly PHONE_SCREEN = "#EDF2FF";
  static readonly LIGHT_INDIGO = "#DEE7FF";
  /** The sky and the glass of the windows. */
  static readonly PALE_SKY_BLUE = "#CFE8F7";
  static readonly PHONE_TEXT_BAR = "#C3D2FF";
  /** What glows on a screen: the face of the robot, a phone and the focus ring of a camera. */
  static readonly SCREEN_BLUE = "#7DD3FC";
  static readonly BLUE_SPARKLE = "#A5B4FC";
  static readonly SKY_BLUE_SHIRT = "#0EA5E9";
  static readonly BUS_BLUE = "#5863FC";
  /** The lower body of a blue bus. */
  static readonly BUS_BLUE_SHADE = "#312CD5";
  static readonly BRAND_BLUE = "#3C3AF1";
  static readonly CHILD_TROUSERS = "#1E3A8A";
  static readonly PHONE_SPEAKER = "#282987";
  static readonly NAVY = "#18174F";

  // Greens of the landscape: the hills and grass, then the leaves.
  static readonly HERO_FAR_HILL = "#BBE3B5";
  static readonly HERO_GRASS = "#86C98C";
  static readonly FAR_HILL = "#9ED39A";
  static readonly NEAR_HILL = "#6DBE6B";
  static readonly ISLAND_GRASS = "#6CBF73";
  /** The light trees and the tufts of grass. */
  static readonly LEAF_GREEN = "#4CAF5E";
  static readonly DARK_TREE_LEAVES = "#3F9A4E";

  // Other greens, from light to dark.
  static readonly CHECK_BACKGROUND = "#DCFCE7";
  static readonly GREEN_SHIRT = "#10B981";
  static readonly BUS_GREEN = "#4FA85A";
  static readonly CHECK_GREEN = "#16A34A";
  /** The lower body of a green bus. */
  static readonly BUS_GREEN_SHADE = "#2F7D3B";
  static readonly DEEP_GREEN = "#15803D";

  // Yellows and sands, from light to dark.
  static readonly HEADLIGHT = "#FFF7D6";
  static readonly VEST_STRIPE = "#FEF3C7";
  static readonly ROBOT_CHEST_MAP = "#FFF3C4";
  static readonly SAND_FLOOR = "#F6E3BC";
  static readonly SCHOOL_WALL = "#FDE68A";
  static readonly ISLAND_SAND = "#F6D58E";
  /** The sun, the bell, the hands of the robot and a sparkle beside it. */
  static readonly SUN_YELLOW = "#FCD34D";
  static readonly PAPER_EDGE = "#E0C99A";
  /** The bus, the robot and the other accents of the brand. */
  static readonly SCHOOL_YELLOW = "#F5B700";
  static readonly BELL_RING = "#F59E0B";
  static readonly BUS_LOWER_BODY = "#D99A00";

  // Oranges and browns, from light to dark.
  static readonly SAFETY_VEST = "#FB923C";
  static readonly BUS_ORANGE = "#EE7B30";
  /** The lower body of an orange bus. */
  static readonly BUS_ORANGE_SHADE = "#C2571A";
  static readonly SCHOOL_ROOF = "#B5542B";
  static readonly AMBER_OUTLINE = "#B45309";
  static readonly WOOD_BROWN = "#8A5A2B";

  // Reds, pinks and purples.
  static readonly CHEEK = "#F9A8A8";
  static readonly BRIGHT_RED = "#EF4444";
  static readonly DEEP_RED = "#B42318";
  static readonly PINK_SHIRT = "#EC4899";
  static readonly PURPLE_SHIRT = "#7C3AED";

  // Skins, from light to dark.
  static readonly LIGHT_SKIN = "#F1C27D";
  static readonly MEDIUM_SKIN = "#E0AC69";
  static readonly TAN_SKIN = "#C68642";
  static readonly DEEP_SKIN = "#8D5524";

  // Hair, from light to dark.
  static readonly BROWN_HAIR = "#7C4A1E";
  static readonly DARK_BROWN_HAIR = "#5B3A1A";
  static readonly BLACK_HAIR = "#111827";
}

/** The font of the text painted on the drawings. */
export class DrawingFont {
  static readonly FAMILY = "Lexend Variable, sans-serif";
}

/** The colors that a bus is painted with. */
export interface BusPaint {
  readonly body: string;
  /** The band along the bottom of the body. */
  readonly lowerBody: string;
  /** The thin border of the white sign, only for a body too light to tell them apart. */
  readonly signBorder?: string;
}

/** The paints a bus can have. */
export class BusPaints {
  static readonly YELLOW: BusPaint = {
    body: DrawingPalette.SCHOOL_YELLOW,
    lowerBody: DrawingPalette.BUS_LOWER_BODY,
  };
  static readonly WHITE: BusPaint = {
    body: DrawingPalette.LANE_MARKING,
    lowerBody: DrawingPalette.LIGHT_SLATE,
    signBorder: DrawingPalette.LIGHT_SLATE,
  };
  static readonly BLUE: BusPaint = {
    body: DrawingPalette.BUS_BLUE,
    lowerBody: DrawingPalette.BUS_BLUE_SHADE,
  };
  static readonly GREEN: BusPaint = {
    body: DrawingPalette.BUS_GREEN,
    lowerBody: DrawingPalette.BUS_GREEN_SHADE,
  };
  static readonly ORANGE: BusPaint = {
    body: DrawingPalette.BUS_ORANGE,
    lowerBody: DrawingPalette.BUS_ORANGE_SHADE,
  };
}

/** The white sign on the side of the bus, in the units of the bus. */
export class BusSign {
  /** The middle of the sign, where its text is centered. */
  static readonly CENTER_X = -17;
  static readonly WIDTH = 418;
}

/** The license plate between the wheels of the bus, in the units of the bus. */
export class BusPlate {
  /** The middle of the plate, where its text is centered. */
  static readonly CENTER_X = -4;
  static readonly WIDTH = 140;
}

/** The white sign across the front of the school, in the units of the school. */
export class SchoolSign {
  static readonly WIDTH = 420;
}

/** The style of a speech bubble that does not set its own, in the units of the bubble. */
export class SpeechBubbleStyle {
  static readonly CORNER_RADIUS = 18;
  static readonly BORDER_WIDTH = 2.5;
}
