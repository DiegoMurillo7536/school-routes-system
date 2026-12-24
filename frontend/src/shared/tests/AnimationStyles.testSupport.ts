// @ts-expect-error: the project does not install the types of Node.
import { readFileSync } from "node:fs";

/** The attributes that the shared animations put on the page, written out independently of the production constants. */
export class AnimationContract {
  /** Tells, on the wrapper, whether its movements are waiting, playing or still. */
  static readonly STATE_ATTRIBUTE = "data-animation";
  /** Tells, on a part, which ready-made movement it has. */
  static readonly MOVEMENT_ATTRIBUTE = "data-movement";
  /** Tells, on a detail that does not move by itself, when it is shown. */
  static readonly SHOWN_ATTRIBUTE = "data-shown";
}

/** Reads how long the animations of a part wait before they start, once the shared styles are applied. */
export class StartDelays {
  /** Return the delay of each animation of the part, in whole milliseconds and in the order the styles list them. */
  static of(part: Element): number[] {
    return window
      .getComputedStyle(part)
      .animationDelay.split(",")
      .map((delay) => StartDelays.toMilliseconds(delay.trim()));
  }

  /** Convert a CSS time in "s" or "ms" to whole milliseconds. */
  private static toMilliseconds(time: string): number {
    return Math.round(parseFloat(time) * (time.endsWith("ms") ? 1 : 1000));
  }
}

/** A rule of the shared styles that chooses parts by their movement, and the media queries around it. */
interface MovementRule {
  selector: string;
  media: string[];
}

/** Reads the shared animation styles from disk, because Vitest empties every CSS module and the test browser plays no animations. Tests run from the frontend folder. */
export class AnimationStyles {
  /** The media query that matches only when the device does not ask for reduced motion. */
  static readonly MOTION_ALLOWED = "(prefers-reduced-motion: no-preference)";

  private static readonly FILE = "src/shared/animations/AnimationStyles.css";
  private static readonly COMMENT = /\/\*[\s\S]*?\*\//g;
  /** Matches a rule without other rules inside: its selector and its declarations. */
  private static readonly RULE = /([^{};]+)\{([^{}]*)\}/g;
  /** Matches the value of a declaration that chooses the keyframes of an element. */
  private static readonly ANIMATION_VALUE =
    /(?:^|[;\s])animation(?:-name)?\s*:\s*([^;]+)/g;
  private static readonly KEYFRAMES_NAME = /@keyframes\s+([\w-]+)/g;

  /** The style element that has the file's rules, while a test applies them. */
  private static applied: HTMLStyleElement | null = null;

  /** Apply the file's rules to the page, so that getComputedStyle tells which declaration wins on a part. */
  static apply() {
    AnimationStyles.applied = document.createElement("style");
    AnimationStyles.applied.textContent = AnimationStyles.text();
    document.head.append(AnimationStyles.applied);
  }

  /** Take the file's rules off the page, if a test applied them. */
  static remove() {
    AnimationStyles.applied?.remove();
    AnimationStyles.applied = null;
  }

  /** Return the names of the keyframes, defined in the file, that its rules for the given mark apply to the part where it is now. */
  static keyframesPlayedBy(part: Element, mark: string): string[] {
    const text = AnimationStyles.text();
    const words = [...text.matchAll(AnimationStyles.RULE)]
      .filter(([, selector]) => AnimationStyles.mentions(selector, mark))
      .filter(([, selector]) => part.matches(selector.trim()))
      .flatMap(([, , declarations]) => [
        ...declarations.matchAll(AnimationStyles.ANIMATION_VALUE),
      ])
      .flatMap(([, value]) => value.split(/[\s,]+/));
    return [...text.matchAll(AnimationStyles.KEYFRAMES_NAME)]
      .map(([, name]) => name)
      .filter((name) => words.includes(name));
  }

  /** Return the applied rules that choose parts by their movement, each with the media queries it is inside. */
  static movementRules(): MovementRule[] {
    const sheet = AnimationStyles.applied?.sheet;
    return sheet ? AnimationStyles.movementRulesIn(sheet.cssRules, []) : [];
  }

  /** Return the movement rules of the list and of the media queries inside it, where media has the queries around the list. */
  private static movementRulesIn(
    rules: CSSRuleList,
    media: string[],
  ): MovementRule[] {
    return [...rules].flatMap((rule) => {
      if (rule instanceof window.CSSMediaRule) {
        return AnimationStyles.movementRulesIn(rule.cssRules, [
          ...media,
          rule.media.mediaText,
        ]);
      }
      return rule instanceof window.CSSStyleRule &&
        rule.selectorText.includes(AnimationContract.MOVEMENT_ATTRIBUTE)
        ? [{ selector: rule.selectorText, media }]
        : [];
    });
  }

  /** Return the text of the file without its comments. */
  private static text(): string {
    return readFileSync(AnimationStyles.FILE, "utf8").replace(
      AnimationStyles.COMMENT,
      "",
    );
  }

  /** Say whether the selector asks for the given movement mark. */
  private static mentions(selector: string, mark: string): boolean {
    return selector.includes(
      `[${AnimationContract.MOVEMENT_ATTRIBUTE}="${mark}"]`,
    );
  }
}
