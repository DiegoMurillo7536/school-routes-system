/** User-visible copy shown on the index page. */
export class IndexPageCopy {
  static readonly SYSTEM_NAME = "Trayo";
  /** The name without its last letter, which the wordmark shows in an accent color. */
  static readonly WORDMARK_START = IndexPageCopy.SYSTEM_NAME.slice(0, -1);
  static readonly WORDMARK_ACCENT = IndexPageCopy.SYSTEM_NAME.slice(-1);
  static readonly DESCRIPTION =
    "Un sistema para organizar las rutas escolares y mantener informadas a las familias.";
  static readonly PROCESS_HEADING = "¿Cómo funciona nuestro proceso?";
  static readonly PROCESS_INTRO =
    "Así acompañamos a cada estudiante, desde el colegio hasta la puerta de su casa.";
  static readonly FOOTER_NOTE = `${IndexPageCopy.SYSTEM_NAME} · Transporte escolar organizado`;
}

/** User-visible copy of the Trayo logo. */
export class TrayoLogoCopy {
  static readonly ACCESSIBLE_NAME = `Logotipo de ${IndexPageCopy.SYSTEM_NAME}`;
}

/** Named colors of the Trayo logo. */
export class TrayoLogoPalette {
  static readonly BRAND_BLUE = "#3C3AF1";
  static readonly WHITE = "#FFFFFF";
  static readonly SCHOOL_YELLOW = "#F5B700";
}

/** User-visible copy of each process step, in order: its label, its sentence and the accessible name of its illustration. */
export class ProcessStepCopy {
  static readonly STEPS = [
    {
      label: "Paso 1",
      text: "Las personas encargadas de las rutas se registran en el sistema",
      illustration: "Un grupo de tutores se registra en el sistema",
    },
    {
      label: "Paso 2",
      text: "Los monitores recogen a los niños del colegio",
      illustration: "Una monitora recoge a dos niños a la salida del colegio",
    },
    {
      label: "Paso 3",
      text: "El tutor llena la asistencia",
      illustration: "Un tutor marca la asistencia en una lista",
    },
    {
      label: "Paso 4",
      text: "Se te manda una notificación a tu teléfono como padre",
      illustration:
        "Un padre recibe en su teléfono una notificación del bus escolar",
    },
    {
      label: "Paso 5 · El tesoro",
      text: "Tu hijo llegará a casa y se te enviará una notificación cuando llegue",
      illustration: "Un niño llega a casa y su madre lo recibe",
    },
  ] as const;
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

/** User-visible copy of the hero illustration. */
export class HeroIllustrationCopy {
  static readonly ACCESSIBLE_NAME =
    "Una monitora de ruta y un niño esperan en el paradero mientras llega el bus escolar";
  static readonly BUS_SIGN = "ESCOLAR";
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

/** User-visible copy of the section that introduces the AI assistant. */
export class AssistantSectionCopy {
  static readonly HEADING = "Pregúntale a tu asistente de rutas";
  static readonly INTRO =
    "Nuestro asistente con inteligencia artificial responde tus preguntas sobre la ruta, en tus propias palabras.";
}

/** User-visible copy of the topics the assistant can answer, in order: the name of each one and an example question. */
export class AssistantTopicCopy {
  static readonly LABEL = "Puedes preguntarle por";
  static readonly TOPICS = [
    {
      name: "La ruta y sus paradas",
      question: "“¿A qué hora pasa la ruta por mi casa?”",
    },
    {
      name: "Asistencia y llegada",
      question: "“¿Mi hijo ya llegó a casa?”",
    },
    {
      name: "Quién está a cargo",
      question: "“¿Quién es la monitora de la ruta de hoy?”",
    },
  ] as const;
}

/** User-visible copy of the people who can use the assistant, in order: who they are, what they can ask about and the accessible name of their avatar. */
export class AssistantAudienceCopy {
  static readonly HEADING = "¿Quién puede usarlo?";
  static readonly PEOPLE = [
    {
      name: "Padres y acudientes",
      scope: "Sobre la ruta de sus hijos.",
      avatarName: "Un padre",
    },
    {
      name: "Administradores de rutas",
      scope: "Sobre las rutas que gestionan.",
      avatarName: "Un administrador de rutas",
    },
    {
      name: "Monitores y tutores",
      scope: "Sobre la ruta en la que trabajan.",
      avatarName: "Una monitora",
    },
  ] as const;
}

/** User-visible copy of the assistant illustration. */
export class AssistantIllustrationCopy {
  static readonly ACCESSIBLE_NAME =
    "Un asistente robot sonriente responde las preguntas de un padre, una monitora y un administrador de rutas";
  static readonly QUESTION_MARK = "?";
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
