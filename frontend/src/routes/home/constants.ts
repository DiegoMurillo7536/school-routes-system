/** Symbols drawn as text in the assistant illustration, which are the same in every language. */
export class AssistantIllustrationSymbols {
  static readonly QUESTION_MARK = "?";
}

/** Named colors of the process step islands, grouped by what they paint. */
export class ProcessIllustrationPalette {
  static readonly SAND = "#F6D58E";
  static readonly ISLAND_GRASS = "#6CBF73";
  static readonly GRASS_TUFT = "#4CAF5E";
  static readonly WHITE = "#FFFFFF";
  static readonly BRAND_BLUE = "#3C3AF1";
  static readonly NAVY = "#18174F";
  static readonly SKETCH_LINE = "#94A3B8";
  static readonly FAINT_LINE = "#CBD5E1";
  static readonly OUTLINE = "#475569";
  static readonly AMBER_OUTLINE = "#B45309";
  static readonly DEEP_SKIN = "#8D5524";
  static readonly TAN_SKIN = "#C68642";
  static readonly MONITOR_SKIN = "#E0AC69";
  static readonly LIGHT_SKIN = "#F1C27D";
  static readonly BLACK_HAIR = "#111827";
  static readonly BROWN_HAIR = "#7C4A1E";
  static readonly MONITOR_HAIR = "#5B3A1A";
  static readonly TUTOR_PURPLE = "#7C3AED";
  static readonly SKY_SHIRT = "#0EA5E9";
  static readonly GREEN_SHIRT = "#10B981";
  static readonly PINK_SHIRT = "#EC4899";
  static readonly SCHOOL_YELLOW = "#F5B700";
  static readonly CHILD_TROUSERS = "#1E3A8A";
  static readonly RED_BACKPACK = "#EF4444";
  static readonly SAFETY_VEST = "#FB923C";
  static readonly VEST_STRIPE = "#FEF3C7";
  static readonly SCHOOL_WALL = "#FDE68A";
  static readonly SCHOOL_ROOF = "#B5542B";
  static readonly DOOR = "#8A5A2B";
  static readonly WINDOW = "#CFE8F7";
  static readonly CHECK_BACKGROUND = "#DCFCE7";
  static readonly CHECK_GREEN = "#16A34A";
  static readonly PHONE_SCREEN = "#EDF2FF";
  static readonly PHONE_BAR = "#C3D2FF";
  static readonly ALERT_RED = "#B42318";
  static readonly BELL = "#FCD34D";
  static readonly BELL_RING = "#F59E0B";
  static readonly HOME_GREEN = "#15803D";
  static readonly HEART = "#EF4444";
}

/** Named colors of the hero illustration, grouped by what they paint. */
export class HeroIllustrationPalette {
  static readonly SUN = "#FCD34D";
  static readonly WHITE = "#FFFFFF";
  static readonly FAR_HILL = "#BBE3B5";
  static readonly GRASS = "#86C98C";
  static readonly TREE_TRUNK = "#8A5A2B";
  static readonly DARK_LEAVES = "#3F9A4E";
  static readonly LIGHT_LEAVES = "#4CAF5E";
  static readonly SIDEWALK = "#E2E8F0";
  static readonly ROAD = "#64748B";
  static readonly LANE_MARKING = "#F8FAFC";
  static readonly SIGN_POLE = "#475569";
  static readonly BRAND_BLUE = "#3C3AF1";
  static readonly SHADOW = "#0F172A";
  static readonly SCHOOL_YELLOW = "#F5B700";
  static readonly BUS_WINDOW = "#EDF2FF";
  static readonly BUS_DOOR_SEAM = "#C3D2FF";
  static readonly NAVY = "#18174F";
  static readonly HEADLIGHT = "#FFF7D6";
  static readonly BUMPER = "#334155";
  static readonly INK = "#1E293B";
  static readonly HUBCAP = "#CBD5E1";
  static readonly CHEEK = "#F9A8A8";
  static readonly CHILD_TROUSERS = "#1E3A8A";
  static readonly CHILD_SKIN = "#F1C27D";
  static readonly CHILD_HAIR = "#111827";
  static readonly MONITOR_UNIFORM = "#7C3AED";
  static readonly MONITOR_SKIN = "#E0AC69";
  static readonly MONITOR_HAIR = "#5B3A1A";
  static readonly SAFETY_VEST = "#FB923C";
  static readonly VEST_STRIPE = "#FEF3C7";
}

/** Tailwind classes that set a process step card and its label apart, depending on whether the step is the destination. */
export class ProcessStepHighlightClasses {
  static readonly DESTINATION_CARD = "shadow-[0_0_0_2px_var(--color-treasure)]";
  static readonly REGULAR_CARD = "shadow-[0_1px_0_var(--color-sea-foam)]";
  static readonly DESTINATION_LABEL = "text-treasure";
  static readonly REGULAR_LABEL = "text-blue-700";
}

/** Named colors of the assistant illustration, grouped by what they paint. */
export class AssistantIllustrationPalette {
  static readonly BACKDROP = "#EEF2FF";
  static readonly FLOOR = "#DEE7FF";
  static readonly WHITE = "#FFFFFF";
  static readonly BRAND_BLUE = "#3C3AF1";
  static readonly NAVY = "#18174F";
  static readonly GREEN = "#15803D";
  static readonly SCHOOL_YELLOW = "#F5B700";
  static readonly LIGHT_YELLOW = "#FCD34D";
  static readonly CHEST_MAP = "#FFF3C4";
  static readonly MAP_ROUTE = "#B42318";
  static readonly ANTENNA_RED = "#EF4444";
  static readonly SCREEN_BLUE = "#7DD3FC";
  static readonly CHEEK = "#F9A8A8";
  static readonly SPARKLE_BLUE = "#A5B4FC";
  static readonly FATHER_SHIRT = "#10B981";
  static readonly FATHER_SKIN = "#F1C27D";
  static readonly FATHER_HAIR = "#7C4A1E";
  static readonly MONITOR_UNIFORM = "#7C3AED";
  static readonly MONITOR_SKIN = "#E0AC69";
  static readonly MONITOR_HAIR = "#5B3A1A";
  static readonly SAFETY_VEST = "#FB923C";
  static readonly VEST_STRIPE = "#FEF3C7";
  static readonly ADMIN_SHIRT = "#0EA5E9";
  static readonly ADMIN_SKIN = "#8D5524";
  static readonly ADMIN_HAIR = "#111827";
  static readonly CLIPBOARD_OUTLINE = "#475569";
  static readonly CLIPBOARD_LINE = "#94A3B8";
}

/** Named colors of the attendance illustrations, named by what they paint, or by their tone when several parts share them. */
export class AttendanceIllustrationPalette {
  static readonly LIGHT_INDIGO = "#DEE7FF";
  static readonly SAND_FLOOR = "#F6E3BC";
  static readonly NAVY = "#18174F";
  static readonly SPEAKER = "#282987";
  static readonly WHITE = "#FFFFFF";
  static readonly ROW = "#F1F5F9";
  static readonly ROW_TEXT = "#334155";
  static readonly GREEN = "#15803D";
  static readonly LIGHT_SLATE = "#CBD5E1";
  static readonly BRAND_BLUE = "#3C3AF1";
  static readonly SCHOOL_YELLOW = "#F5B700";
  static readonly PAPER_EDGE = "#E0C99A";
  static readonly HANDWRITING = "#475569";
  static readonly PEN_CHECK = "#B42318";
  static readonly CAMERA_SCREEN = "#0F172A";
  static readonly LENS = "#7DD3FC";
}

/** Tailwind classes that give each attendance way card its background, in the same order as the ways in the page copy. */
export class AttendanceWayCardClasses {
  static readonly IN_ORDER = ["bg-indigo-50", "bg-cream"] as const;
}

/** Named colors of the contact illustration, named by what they paint, or by their tone when several parts share them or other palettes already name it. */
export class ContactIllustrationPalette {
  static readonly SKY = "#CFE8F7";
  static readonly FAR_HILL = "#9ED39A";
  static readonly NEAR_HILL = "#6DBE6B";
  static readonly SUN = "#FCD34D";
  static readonly WHITE = "#FFFFFF";
  static readonly NAVY = "#18174F";
  static readonly ROUTE_LINE = "#B42318";
  static readonly BRAND_BLUE = "#3C3AF1";
  static readonly GREEN = "#15803D";
  static readonly POLE = "#475569";
  static readonly SCHOOL_YELLOW = "#F5B700";
  static readonly POLE_SHADOW = "#0F172A";
}

/** Where each way to make contact goes, in the same order as the ways in the page copy. These addresses are the same in every language. */
export class ContactWayLinks {
  static readonly IN_ORDER = [
    "mailto:trabajo.dams@gmail.com",
    "https://www.linkedin.com/in/diego-murillo-backend/",
    "https://diegomurillo7536.github.io/DiegoMurillo7536/",
  ] as const;
}

/** When the parts of the hero illustration start to move, in seconds. */
export class HeroAnimationTimes {
  /** The monitor waves once the bus has stopped. */
  static readonly MONITOR_WAVE_DELAY = 1.9;
}

/** When the process steps come in, in seconds, so that each one appears as the route reaches it. */
export class ProcessAnimationTimes {
  static readonly FIRST_STEP_DELAY = 0.15;
  /** How long each step waits after the one before. */
  static readonly STEP_INTERVAL = 0.6;
}

/** How the process islands pop in. */
export class ProcessIslandPop {
  /** The size an island starts at, where 1 is its final size. */
  static readonly FROM_SCALE = 0.8;
}

/** How the robot of the assistant illustration waves. */
export class RobotWave {
  static readonly OPTIONS = {
    times: 3,
    angle: 18,
    backAngle: -8,
    swingSeconds: 0.7,
    origin: "right bottom",
    delay: 0.2,
  } as const;
}

/** When each bubble of the assistant illustration pops in, in seconds: the question, the typing robot, then the answer. */
export class AssistantBubbleDelays {
  static readonly QUESTION = 0.6;
  static readonly TYPING = 1.3;
  static readonly ANSWERED = 2;
}
