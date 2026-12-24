/** The media queries the animations ask the browser about. */
export class MediaQueries {
  /** Matches when the visitor's device asks for reduced motion. */
  static readonly REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
}

/** The attribute on the wrapper of animated parts that tells the state of its animation, and the values it takes. */
export class AnimationState {
  /** The name of the attribute that the animation styles read to decide whether the parts move. */
  static readonly ATTRIBUTE = "data-animation";
  /** The animation runs. */
  static readonly PLAYING = "playing";
  /** The animation is ready but paused until its wrapper scrolls into view. */
  static readonly WAITING = "waiting";
  /** The animation never runs, because the device asks for reduced motion, and the parts show in their final place. */
  static readonly STILL = "still";
  /** How much of a wrapper must be visible, from 0 to 1, before its animation starts. */
  static readonly VISIBLE_THRESHOLD = 0.3;
}

/** The attribute on an animated part that tells its ready-made movement, and the values it takes. AnimationStyles.css has one rule for each value. */
export class Movement {
  /** The name of the attribute that AnimationStyles.css reads to choose the movement of a part. */
  static readonly ATTRIBUTE = "data-movement";
  static readonly DRIVE_IN = "drive-in";
  static readonly TURN = "turn";
  static readonly WAVE = "wave";
  static readonly BLINK = "blink";
  static readonly POP_IN = "pop-in";
  static readonly RISE = "rise";
  static readonly DRAW = "draw";
}

/** The attribute on a detail that does not move by itself and tells when it is shown, and the values it takes. AnimationStyles.css has the rules for each value. */
export class Shown {
  /** The name of the attribute that AnimationStyles.css reads to show or hide the detail. */
  static readonly ATTRIBUTE = "data-shown";
  /** The detail shows only while its wrapper plays. */
  static readonly WHILE_PLAYING = "while-playing";
}

/** How any part moves when its component does not say otherwise. */
export class MovementDefaults {
  /** How long the part waits before it moves, in seconds. */
  static readonly DELAY = 0;
}

/** How a part waves when its component does not say otherwise. */
export class WaveDefaults {
  static readonly TIMES = 2;
  /** How far each swing goes, in degrees; a negative angle turns to the left. */
  static readonly ANGLE = -22;
  /** Where the part comes back to between two swings, in degrees. */
  static readonly BACK_ANGLE = 0;
  /** How long one swing takes, there and back. */
  static readonly SWING_SECONDS = 0.6;
  /** The point of the part that stays in place, as a CSS transform-origin. */
  static readonly ORIGIN = "left bottom";
}

/** How a part pops in when its component does not say otherwise. */
export class PopInDefaults {
  /** The size the part starts at, where 1 is its final size. */
  static readonly FROM_SCALE = 0.4;
}
