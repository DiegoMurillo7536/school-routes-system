/** User-visible copy shown on the index page. */
export class IndexPageCopy {
  static readonly SYSTEM_NAME = "School Route System";
  static readonly DESCRIPTION =
    "Un sistema para organizar las rutas escolares y mantener informadas a las familias.";
  static readonly PHASES_HEADING = "Cómo se construirá el sistema";
  static readonly PHASES_INTRO =
    "Avanzamos por fases. Cada una suma una parte del sistema para la comunidad escolar.";
  static readonly FOOTER_NOTE =
    "School Route System · Transporte escolar organizado";
}

/** The statuses a phase can have, as shown to visitors. */
export class PhaseStatus {
  static readonly PLANNED = "Planificada";
  static readonly IN_PROGRESS = "En progreso";
  static readonly AVAILABLE = "Disponible";
}

/** One of the values defined in PhaseStatus; any other string is a type error. */
export type PhaseStatusValue = (typeof PhaseStatus)[Exclude<
  keyof typeof PhaseStatus,
  "prototype"
>];

/** The copy and status of each phase listed on the index page, in order. */
export class PhaseCopy {
  static readonly PHASES = [
    {
      title: "Administradores de rutas",
      description: "Registra a las personas que gestionarán las rutas.",
      status: PhaseStatus.PLANNED,
    },
    {
      title: "Estudiantes",
      description: "Registra a los estudiantes que usan las rutas.",
      status: PhaseStatus.PLANNED,
    },
    {
      title: "Padres y acudientes o tutores",
      description:
        "Registra a los padres y acudientes o tutores de cada estudiante.",
      status: PhaseStatus.PLANNED,
    },
    {
      title: "Ejecución de rutas",
      description:
        "Pon en marcha las rutas con los administradores, estudiantes, padres y acudientes o tutores registrados.",
      status: PhaseStatus.PLANNED,
    },
  ] as const;
}

/** Tailwind classes that color the status pill of a phase, one entry per status. */
export class PhaseStatusStyle {
  static readonly CLASSES: Readonly<Record<PhaseStatusValue, string>> = {
    [PhaseStatus.PLANNED]:
      "bg-persian-blue-50 text-persian-blue-700 ring-persian-blue-200",
    [PhaseStatus.IN_PROGRESS]: "bg-amber-50 text-amber-800 ring-amber-200",
    [PhaseStatus.AVAILABLE]: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  };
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
