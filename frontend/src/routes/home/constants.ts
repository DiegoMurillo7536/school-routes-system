/** Symbols drawn as text in the assistant illustration, which are the same in every language. */
export class AssistantIllustrationSymbols {
  static readonly QUESTION_MARK = "?";
}

/** Tailwind classes that set a process step card and its label apart, depending on whether the step is the destination. */
export class ProcessStepHighlightClasses {
  static readonly DESTINATION_CARD = "shadow-[inset_0_0_0_2px_var(--color-success)]";
  static readonly REGULAR_CARD = "shadow-[0_1px_0_var(--color-sea-foam)]";
  static readonly DESTINATION_LABEL = "text-success";
  static readonly REGULAR_LABEL = "text-brand-700";
}

/** Tailwind classes that give each attendance way card its background, in the same order as the ways in the page copy. */
export class AttendanceWayCardClasses {
  static readonly IN_ORDER = ["bg-brand-50", "bg-cream"] as const;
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

/** The people who stand on the process islands. */
export class ProcessIslandPeople {
  /** The ground where they stand, in the coordinates of the island's image. */
  static readonly GROUND_Y = 114;
  /** The size of the adults who are drawn a little smaller, to fit in a group. */
  static readonly SMALLER_ADULT_SCALE = 0.95;
}

/** The people who talk to the robot of the assistant illustration. */
export class AssistantPeople {
  /** The ground where they stand. */
  static readonly GROUND_Y = 363.7;
  static readonly SCALE = 1.7;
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
