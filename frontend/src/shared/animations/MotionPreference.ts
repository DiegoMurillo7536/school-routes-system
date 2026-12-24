import { MediaQueries } from "@/shared/animations/constants";

/** Reads whether the visitor's device asks for reduced motion. */
export class MotionPreference {
  /** Return true if the device asks for reduced motion, and false when it does not or the browser cannot say. */
  static prefersReduced(): boolean {
    return window.matchMedia?.(MediaQueries.REDUCED_MOTION).matches ?? false;
  }
}
