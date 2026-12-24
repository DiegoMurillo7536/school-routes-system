import type { CSSProperties } from "react";
import {
  Movement,
  MovementDefaults,
  PopInDefaults,
  Shown,
  WaveDefaults,
} from "@/shared/animations/constants";

/** The props that give a ready-made movement to the SVG or HTML element they are spread on. */
export interface MovementProps {
  [Movement.ATTRIBUTE]: string;
  style: CSSProperties;
}

/** The props that tell when the SVG or HTML element they are spread on is shown. */
interface ShownProps {
  [Shown.ATTRIBUTE]: string;
}

/** What every ready-made movement takes; MovementDefaults has the value of each option left out. */
interface MovementOptions {
  /** How long the part waits before it moves, in seconds. */
  delay?: number;
}

/** How a part waves; WaveDefaults has the value of each option left out. */
interface WaveOptions extends MovementOptions {
  /** How many times the part swings. */
  times?: number;
  /** How far each swing goes, in degrees; a negative angle turns to the left. */
  angle?: number;
  /** Where the part comes back to between two swings, in degrees. */
  backAngle?: number;
  /** How long one swing takes, there and back. */
  swingSeconds?: number;
  /** The point of the part that stays in place, as a CSS transform-origin. */
  origin?: string;
}

/** How a part pops in; PopInDefaults has the value of each option left out. */
interface PopInOptions extends MovementOptions {
  /** The size the part starts at, where 1 is its final size. */
  fromScale?: number;
}

/**
 * The ready-made movements: each method returns the props to spread on the part that moves.
 * The part must be inside a wrapper that starts it: PlayOnOpen, as soon as the page opens, or
 * PlayWhenVisible, once it scrolls into view. No CSS is needed.
 *
 * @example
 * <PlayWhenVisible className="mt-12">
 *   <svg viewBox="0 0 220 150">
 *     <g {...Animation.popIn({ delay: 0.6 })}>...</g>
 *     <g {...Animation.wave({ times: 3 })}>...</g>
 *   </svg>
 * </PlayWhenVisible>
 */
export class Animation {
  /** Return the props of a part that drives in from the right and stops with a small bounce. */
  static driveIn({ delay }: MovementOptions = {}): MovementProps {
    return Animation.propsOf(Movement.DRIVE_IN, delay);
  }

  /** Return the props of a part that turns around its center, like a wheel, until it stops. */
  static turn({ delay }: MovementOptions = {}): MovementProps {
    return Animation.propsOf(Movement.TURN, delay);
  }

  /** Return the props of a part that waves, like an arm. */
  static wave({
    delay,
    times = WaveDefaults.TIMES,
    angle = WaveDefaults.ANGLE,
    backAngle = WaveDefaults.BACK_ANGLE,
    swingSeconds = WaveDefaults.SWING_SECONDS,
    origin = WaveDefaults.ORIGIN,
  }: WaveOptions = {}): MovementProps {
    return Animation.propsOf(Movement.WAVE, delay, {
      "--wave-times": times,
      "--wave-angle": `${angle}deg`,
      "--wave-back-angle": `${backAngle}deg`,
      "--wave-swing": `${swingSeconds}s`,
      "--wave-origin": origin,
    });
  }

  /** Return the props of a part that blinks twice, like an eye. */
  static blink({ delay }: MovementOptions = {}): MovementProps {
    return Animation.propsOf(Movement.BLINK, delay);
  }

  /** Return the props of a part that appears while it grows to its final size. */
  static popIn({
    delay,
    fromScale = PopInDefaults.FROM_SCALE,
  }: PopInOptions = {}): MovementProps {
    return Animation.propsOf(Movement.POP_IN, delay, {
      "--pop-in-from-scale": fromScale,
    });
  }

  /** Return the props of a part that appears while it slides up to its place. */
  static rise({ delay }: MovementOptions = {}): MovementProps {
    return Animation.propsOf(Movement.RISE, delay);
  }

  /** Return the props of a part that is revealed from left to right, as if it were being drawn. */
  static draw({ delay }: MovementOptions = {}): MovementProps {
    return Animation.propsOf(Movement.DRAW, delay);
  }

  /** Return the props of a detail that shows only while its wrapper plays, such as the spokes that let a wheel be seen turning. */
  static shownWhilePlaying(): ShownProps {
    return { [Shown.ATTRIBUTE]: Shown.WHILE_PLAYING };
  }

  /** Return the props that mark a part with its movement, with the CSS custom properties that AnimationStyles.css reads for it. The delay is always set, so that a part never inherits the one of a part around it. */
  private static propsOf(
    movement: string,
    delay: number = MovementDefaults.DELAY,
    values: Record<`--${string}`, string | number> = {},
  ): MovementProps {
    return {
      [Movement.ATTRIBUTE]: movement,
      style: { "--movement-delay": `${delay}s`, ...values } as CSSProperties,
    };
  }
}
