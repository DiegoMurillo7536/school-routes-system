import type { CSSProperties } from "react";
import {
  Movement,
  PopInDefaults,
  WaveDefaults,
} from "@/shared/animations/constants";

/** The props that give a ready-made movement to the SVG or HTML element they are spread on. */
interface MovementProps {
  [Movement.ATTRIBUTE]: string;
  style?: CSSProperties;
}

/** How a part waves; WaveDefaults has the value of each option left out. */
interface WaveOptions {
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
interface PopInOptions {
  /** The size the part starts at, where 1 is its final size. */
  fromScale?: number;
}

/** The ready-made movements: each method returns the props to spread on the part that moves, inside a wrapper such as PlayOnOpen. */
export class Animation {
  /** Return the props of a part that drives in from the right and stops with a small bounce. */
  static driveIn(): MovementProps {
    return Animation.propsOf(Movement.DRIVE_IN);
  }

  /** Return the props of a part that turns around its center, like a wheel, until it stops. */
  static turn(): MovementProps {
    return Animation.propsOf(Movement.TURN);
  }

  /** Return the props of a part that waves, like an arm. */
  static wave({
    times = WaveDefaults.TIMES,
    angle = WaveDefaults.ANGLE,
    backAngle = WaveDefaults.BACK_ANGLE,
    swingSeconds = WaveDefaults.SWING_SECONDS,
    origin = WaveDefaults.ORIGIN,
  }: WaveOptions = {}): MovementProps {
    return Animation.propsOf(Movement.WAVE, {
      "--wave-times": times,
      "--wave-angle": `${angle}deg`,
      "--wave-back-angle": `${backAngle}deg`,
      "--wave-swing": `${swingSeconds}s`,
      "--wave-origin": origin,
    });
  }

  /** Return the props of a part that blinks twice, like an eye. */
  static blink(): MovementProps {
    return Animation.propsOf(Movement.BLINK);
  }

  /** Return the props of a part that appears while it grows to its final size. */
  static popIn({
    fromScale = PopInDefaults.FROM_SCALE,
  }: PopInOptions = {}): MovementProps {
    return Animation.propsOf(Movement.POP_IN, {
      "--pop-in-from-scale": fromScale,
    });
  }

  /** Return the props of a part that appears while it slides up to its place. */
  static rise(): MovementProps {
    return Animation.propsOf(Movement.RISE);
  }

  /** Return the props of a part that is revealed from left to right, as if it were being drawn. */
  static draw(): MovementProps {
    return Animation.propsOf(Movement.DRAW);
  }

  /** Return the props that mark a part with its movement, with the CSS custom properties that AnimationStyles.css reads for it, if any. */
  private static propsOf(
    movement: string,
    values?: Record<`--${string}`, string | number>,
  ): MovementProps {
    return {
      [Movement.ATTRIBUTE]: movement,
      ...(values && { style: values as CSSProperties }),
    };
  }
}
