import { render, screen } from "@testing-library/react";
import { Component, type ComponentType, type ReactNode } from "react";
// @ts-expect-error: the project does not install the types of Node.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { Animation } from "@/shared/animations/Animation";
import PlayOnOpen from "@/shared/animations/PlayOnOpen";
import { BrowserFake } from "@/shared/tests/BrowserFake.testSupport";

/** The attributes that the shared animations put on the page, written out independently of the production constants. */
class AnimationContract {
  /** Tells, on the wrapper, whether its movements are waiting, playing or still. */
  static readonly STATE_ATTRIBUTE = "data-animation";
  /** Tells, on a part, which ready-made movement it has. */
  static readonly MOVEMENT_ATTRIBUTE = "data-movement";
}

/** The rows of the S1 examples table: each ready-made movement, the mark it leaves on a part and how a developer asks for its props. */
class MovementExample {
  static readonly ROWS = [
    {
      movement: "drive in",
      mark: "drive-in",
      /** Return the props of a part that drives in. */
      partProps: (): object => Animation.driveIn(),
    },
    {
      movement: "turn",
      mark: "turn",
      /** Return the props of a part that turns. */
      partProps: (): object => Animation.turn(),
    },
    {
      movement: "wave",
      mark: "wave",
      /** Return the props of a part that waves. */
      partProps: (): object => Animation.wave(),
    },
    {
      movement: "blink",
      mark: "blink",
      /** Return the props of a part that blinks. */
      partProps: (): object => Animation.blink(),
    },
    {
      movement: "pop in",
      mark: "pop-in",
      /** Return the props of a part that pops in. */
      partProps: (): object => Animation.popIn(),
    },
    {
      movement: "rise",
      mark: "rise",
      /** Return the props of a part that rises. */
      partProps: (): object => Animation.rise(),
    },
    {
      movement: "draw",
      mark: "draw",
      /** Return the props of a part that is drawn. */
      partProps: (): object => Animation.draw(),
    },
  ];
}

/** What a wrapper that starts the movements of its parts takes. */
type AnimationWrapper = ComponentType<{
  className: string;
  children: ReactNode;
}>;

/** Finds the wrapper that waits until it comes into view. A missing file fails only the tests that ask for it, while a plain import would stop the whole file. */
class VisibilityWrapper {
  private static readonly MODULES = import.meta.glob<AnimationWrapper>(
    "/src/shared/animations/PlayWhenVisible.tsx",
    { eager: true, import: "default" },
  );

  /** Return the wrapper, or fail if shared/animations does not have it. */
  static find(): AnimationWrapper {
    const [wrapper] = Object.values(VisibilityWrapper.MODULES);
    expect(
      wrapper,
      "PlayWhenVisible, the wrapper in shared/animations that starts when it comes into view",
    ).toBeDefined();
    return wrapper;
  }
}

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

/** Reads the shared animation styles from disk, because Vitest empties every CSS module and the test browser plays no animations. Tests run from the frontend folder. */
class AnimationStyles {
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
      const PlayWhenVisible = VisibilityWrapper.find();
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
