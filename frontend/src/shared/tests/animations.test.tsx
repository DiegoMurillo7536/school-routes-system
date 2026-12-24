import { render, screen } from "@testing-library/react";
import { Component, type ComponentType, type ReactNode } from "react";
// @ts-expect-error: the project does not install the types of Node.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { Animation } from "@/shared/animations/Animation";
import PlayOnOpen from "@/shared/animations/PlayOnOpen";
import PlayWhenVisible from "@/shared/animations/PlayWhenVisible";
import { BrowserFake } from "@/shared/tests/BrowserFake.testSupport";

/** The attributes that the shared animations put on the page, written out independently of the production constants. */
class AnimationContract {
  /** Tells, on the wrapper, whether its movements are waiting, playing or still. */
  static readonly STATE_ATTRIBUTE = "data-animation";
  /** Tells, on a part, which ready-made movement it has. */
  static readonly MOVEMENT_ATTRIBUTE = "data-movement";
}

/** The option that every ready-made movement takes. */
interface DelayOptions {
  /** How long the part waits before it moves, in seconds. */
  delay?: number;
}

/** The rows of the S1 examples table: each ready-made movement, the mark it leaves on a part and how a developer asks for its props. */
class MovementExample {
  static readonly ROWS = [
    {
      movement: "drive in",
      mark: "drive-in",
      /** Return the props of a part that drives in. */
      partProps: (options?: DelayOptions): object => Animation.driveIn(options),
    },
    {
      movement: "turn",
      mark: "turn",
      /** Return the props of a part that turns. */
      partProps: (options?: DelayOptions): object => Animation.turn(options),
    },
    {
      movement: "wave",
      mark: "wave",
      /** Return the props of a part that waves. */
      partProps: (options?: DelayOptions): object => Animation.wave(options),
    },
    {
      movement: "blink",
      mark: "blink",
      /** Return the props of a part that blinks. */
      partProps: (options?: DelayOptions): object => Animation.blink(options),
    },
    {
      movement: "pop in",
      mark: "pop-in",
      /** Return the props of a part that pops in. */
      partProps: (options?: DelayOptions): object => Animation.popIn(options),
    },
    {
      movement: "rise",
      mark: "rise",
      /** Return the props of a part that rises. */
      partProps: (options?: DelayOptions): object => Animation.rise(options),
    },
    {
      movement: "draw",
      mark: "draw",
      /** Return the props of a part that is drawn. */
      partProps: (options?: DelayOptions): object => Animation.draw(options),
    },
  ];
}

/** What a wrapper that starts the movements of its parts takes. */
type AnimationWrapper = ComponentType<{
  className: string;
  children: ReactNode;
}>;

/** The props of KiteDrawing: the ones that a ready-made movement gives to its animated part, the wrapper that starts the movement and the test ID of the part. */
interface KiteDrawingProps {
  partProps: object;
  wrapper: AnimationWrapper;
  partId: string;
}

/** A made-up drawing that is not on any page, with one animated part and no CSS of its own. */
class KiteDrawing extends Component<KiteDrawingProps> {
  static readonly PART_ID = "kite";
  /** Unless a test says otherwise, the drawing plays as soon as the page opens. */
  static readonly defaultProps = {
    wrapper: PlayOnOpen,
    partId: KiteDrawing.PART_ID,
  };

  /** Render the drawing inside its wrapper. */
  render() {
    const { wrapper: Wrapper, partId, partProps } = this.props;
    return (
      <Wrapper className="kite-drawing">
        <svg viewBox="0 0 10 10">
          <g data-testid={partId} {...partProps}>
            <path d="M5 0 L10 5 L5 10 L0 5 Z" />
          </g>
        </svg>
      </Wrapper>
    );
  }
}

/** The props of KiteTail: the ones that a ready-made movement gives to each of its animated parts. */
interface KiteTailProps {
  bows: object[];
}

/** A made-up drawing with several animated parts that share one wrapper, so that they all start together unless they have delays. */
class KiteTail extends Component<KiteTailProps> {
  static readonly BOW_ID = "bow";

  /** Render the parts in order inside one wrapper. */
  render() {
    return (
      <PlayOnOpen className="kite-tail">
        <svg viewBox="0 0 30 10">
          {this.props.bows.map((bowProps, index) => (
            <g key={index} data-testid={KiteTail.BOW_ID} {...bowProps}>
              <path d="M0 0 L10 10 L10 0 L0 10 Z" />
            </g>
          ))}
        </svg>
      </PlayOnOpen>
    );
  }
}

/** Reads what a visitor would see of an animated part at one moment. */
class PartSnapshot {
  /** Return the state its wrapper tells, the keyframes the shared styles give the part and whether these are running or paused. */
  static of(part: Element, mark: string) {
    return {
      state: part
        .closest(`[${AnimationContract.STATE_ATTRIBUTE}]`)
        ?.getAttribute(AnimationContract.STATE_ATTRIBUTE),
      keyframes: AnimationStyles.keyframesPlayedBy(part, mark),
      playState: window.getComputedStyle(part).animationPlayState,
    };
  }
}

/** Reads how long the animations of a part wait before they start, once the shared styles are applied. */
class StartDelays {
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

/** Reads the styles that could move a part or change its final look, once the shared styles are applied. */
class PartLook {
  /** What the ready-made movements change on a part, now or while they play. */
  private static readonly PROPERTIES = [
    "animation-name",
    "opacity",
    "transform",
    "clip-path",
  ];

  /** Return the value of each of those styles on the part. */
  static of(part: Element) {
    const style = window.getComputedStyle(part);
    return Object.fromEntries(
      PartLook.PROPERTIES.map((name) => [name, style.getPropertyValue(name)]),
    );
  }
}

/** Reads whether an animated part is still and looks as if it had no movement. */
class StillSnapshot {
  /** Return the state its wrapper tells, the keyframes the shared styles give the part and the styles that would change its look. */
  static of(part: Element, mark: string) {
    const { state, keyframes } = PartSnapshot.of(part, mark);
    return { state, keyframes, look: PartLook.of(part) };
  }
}

/** A rule of the shared styles that chooses parts by their movement, and the media queries around it. */
interface MovementRule {
  selector: string;
  media: string[];
}

/** Reads the shared animation styles from disk, because Vitest empties every CSS module and the test browser plays no animations. Tests run from the frontend folder. */
class AnimationStyles {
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

afterEach(() => {
  AnimationStyles.remove();
  BrowserFake.reset();
});

describe("#37 S1 Animate any part with a ready-made movement", () => {
  it.each(MovementExample.ROWS)(
    "#37 S1 plays the $movement movement on a part of a new component without new CSS",
    ({ mark, partProps }) => {
      // Act
      render(<KiteDrawing partProps={partProps()} />);

      // Assert
      const part = screen.getByTestId(KiteDrawing.PART_ID);
      const wrapper = part.closest(`[${AnimationContract.STATE_ATTRIBUTE}]`);
      expect(wrapper?.getAttribute(AnimationContract.STATE_ATTRIBUTE)).toBe(
        "playing",
      );
      expect(part.getAttribute(AnimationContract.MOVEMENT_ATTRIBUTE)).toBe(
        mark,
      );
      expect(
        AnimationStyles.keyframesPlayedBy(part, mark),
        `keyframes that AnimationStyles.css plays on a "${mark}" part`,
      ).not.toEqual([]);
    },
  );
});

describe("#37 S2 Choose when the animation starts", () => {
  it.each(MovementExample.ROWS)(
    "#37 S2 plays the $movement movement on open in one component, and once it scrolls into view in another",
    ({ mark, partProps }) => {
      // Arrange
      BrowserFake.watchVisibility();
      AnimationStyles.apply();

      // Act
      render(
        <>
          <KiteDrawing partProps={partProps()} partId="on-open" />
          <KiteDrawing
            partProps={partProps()}
            partId="when-visible"
            wrapper={PlayWhenVisible}
          />
        </>,
      );
      const partOnOpen = screen.getByTestId("on-open");
      const partWhenVisible = screen.getByTestId("when-visible");
      const onOpen = PartSnapshot.of(partOnOpen, mark);
      const beforeScrolling = PartSnapshot.of(partWhenVisible, mark);
      BrowserFake.scrollIntoView(partWhenVisible);
      const inView = PartSnapshot.of(partWhenVisible, mark);
      BrowserFake.scrollAway(partWhenVisible);
      const outOfViewAgain = PartSnapshot.of(partWhenVisible, mark);
      BrowserFake.scrollIntoView(partWhenVisible);
      const inViewAgain = PartSnapshot.of(partWhenVisible, mark);

      // Assert
      const { keyframes } = onOpen;
      const playing = { state: "playing", keyframes, playState: "running" };
      expect(keyframes).not.toEqual([]);
      expect(onOpen).toEqual(playing);
      // The part already has its keyframes, paused, so that its final picture
      // never flashes before the start.
      expect(beforeScrolling).toEqual({
        state: "waiting",
        keyframes,
        playState: "paused",
      });
      // Staying in the playing state is what keeps it from starting again.
      expect(inView).toEqual(playing);
      expect(outOfViewAgain).toEqual(playing);
      expect(inViewAgain).toEqual(playing);
      expect(screen.getByTestId("when-visible")).toBe(partWhenVisible);
    },
  );
});

describe("#37 S3 Make the parts appear one by one", () => {
  it("#37 S3 starts each of three parts that pop in after its own delay", () => {
    // Arrange
    AnimationStyles.apply();

    // Act
    render(
      <KiteTail
        bows={[0, 0.5, 1].map((delay) => Animation.popIn({ delay }))}
      />,
    );

    // Assert
    const delays = screen.getAllByTestId(KiteTail.BOW_ID).map(StartDelays.of);
    expect(delays).toEqual([[0], [500], [1000]]);
  });

  it.each(MovementExample.ROWS)(
    "#37 S3 starts the $movement movement at once by default, and all of it later with a delay",
    ({ partProps }) => {
      // Arrange
      AnimationStyles.apply();

      // Act
      render(
        <>
          <KiteDrawing partProps={partProps()} partId="at-once" />
          <KiteDrawing partProps={partProps({ delay: 0.5 })} partId="later" />
        </>,
      );

      // Assert
      const atOnce = StartDelays.of(screen.getByTestId("at-once"));
      const later = StartDelays.of(screen.getByTestId("later"));
      expect(atOnce[0]).toBe(0);
      // A movement made of several animations in a row, such as the wave, keeps
      // the time between them: the delay is added to each one.
      expect(later).toEqual(atOnce.map((delay) => delay + 500));
    },
  );
});

describe("#37 S4 Keep everything still with reduced motion", () => {
  it.each(MovementExample.ROWS)(
    "#37 S4 shows a part with the $movement movement still and in its final place, on open and after it scrolls into view",
    ({ mark, partProps }) => {
      // Arrange
      BrowserFake.preferReducedMotion();
      BrowserFake.watchVisibility();
      // The test browser applies the rules for devices that allow motion, so
      // here only the state of the wrapper can keep the part still.
      AnimationStyles.apply();

      // Act
      render(
        <>
          <KiteDrawing partProps={partProps()} partId="on-open" />
          <KiteDrawing
            partProps={partProps()}
            partId="when-visible"
            wrapper={PlayWhenVisible}
          />
          <KiteDrawing partProps={{}} partId="never-animated" />
        </>,
      );
      const partWhenVisible = screen.getByTestId("when-visible");
      const onOpen = StillSnapshot.of(screen.getByTestId("on-open"), mark);
      const beforeScrolling = StillSnapshot.of(partWhenVisible, mark);
      BrowserFake.scrollIntoView(partWhenVisible);
      const inView = StillSnapshot.of(partWhenVisible, mark);

      // Assert
      const still = {
        state: "still",
        keyframes: [],
        look: PartLook.of(screen.getByTestId("never-animated")),
      };
      expect(onOpen).toEqual(still);
      expect(beforeScrolling).toEqual(still);
      expect(inView).toEqual(still);
    },
  );

  it("#37 S4 has every movement rule inside the media query for devices that allow motion", () => {
    // Act
    AnimationStyles.apply();
    const rules = AnimationStyles.movementRules();

    // Assert
    const selectors = rules.map(({ selector }) => selector).join("\n");
    MovementExample.ROWS.forEach(({ mark }) =>
      expect(selectors).toContain(`"${mark}"`),
    );
    // This also stops the movements when the visitor changes the setting with
    // the page open, after the wrappers have chosen their state.
    expect(
      rules.filter(
        ({ media }) => !media.includes(AnimationStyles.MOTION_ALLOWED),
      ),
    ).toEqual([]);
  });
});
