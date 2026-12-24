import { render, screen, within } from "@testing-library/react";
// @ts-expect-error: the project does not install the types of Node.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import App from "@/App";
import {
  AnimationContract,
  AnimationStyles,
  StartDelays,
} from "@/shared/tests/AnimationStyles.testSupport";
import { BrowserFake } from "@/shared/tests/BrowserFake.testSupport";

/** The approved accessible names of the animated illustrations on the home page, written out independently of the production constants. */
class ExpectedHomeIllustration {
  static readonly SPANISH_HERO =
    "Una monitora de ruta y un niño esperan en el paradero mientras llega el bus escolar";
  static readonly SPANISH_FIRST_PROCESS_ISLAND =
    "Un grupo de tutores se registra en el sistema";
  static readonly SPANISH_ASSISTANT =
    "Un asistente robot sonriente responde las preguntas de un padre, una monitora y un administrador de rutas";
}

/** The copy of the removed test animations page and of its footer link in Spanish, written out so the tests can check that neither is shown. */
class RemovedTestPage {
  static readonly SPANISH_HEADING = "Animaciones de prueba";
  static readonly SPANISH_FOOTER_LINK = "Ver animaciones de prueba";

  /** The addresses a visitor may open that must show the home page. */
  static readonly PATHS = [{ path: "/" }, { path: "/animations" }];
}

/** One row of the S2 scenario outline: the section and the accessible name of an image inside its animated illustration. */
class SectionInViewExample {
  /** The rows of the S2 examples table, in the issue's order. */
  static readonly ROWS = [
    {
      section: "process",
      imageName: ExpectedHomeIllustration.SPANISH_FIRST_PROCESS_ISLAND,
    },
    {
      section: "assistant",
      imageName: ExpectedHomeIllustration.SPANISH_ASSISTANT,
    },
  ];
}

/** One row of the S3 table: an animated illustration on the home page and the accessible name of an image inside it. */
class StillIllustrationExample {
  /** Every animated illustration on the home page, in page order. */
  static readonly ROWS = [
    { illustration: "hero", imageName: ExpectedHomeIllustration.SPANISH_HERO },
    {
      illustration: "process",
      imageName: ExpectedHomeIllustration.SPANISH_FIRST_PROCESS_ISLAND,
    },
    {
      illustration: "assistant",
      imageName: ExpectedHomeIllustration.SPANISH_ASSISTANT,
    },
  ];
}

/** Reads the animation state the home page exposes on the wrapper around each animated illustration. */
class AnimationStateQuery {
  /** The attribute whose value tells whether an illustration's animation is waiting, playing or still. */
  static readonly ATTRIBUTE = "data-animation";

  /** Return the closest element around the image with that accessible name that carries the animation state attribute, or null when there is none. */
  static wrapperAround(imageName: string) {
    return screen
      .getByRole("img", { name: imageName })
      .closest(`[${AnimationStateQuery.ATTRIBUTE}]`);
  }

  /** Return the animation state of the wrapper around the image with that accessible name, or null when the image is not inside an animated wrapper. */
  static stateAround(imageName: string) {
    return (
      AnimationStateQuery.wrapperAround(imageName)?.getAttribute(
        AnimationStateQuery.ATTRIBUTE,
      ) ?? null
    );
  }
}

/** One row of the S5 table: an animated illustration on the home page, the accessible name of an image inside it and its moving parts. */
class MovingPartsExample {
  /** Every animated illustration in page order, each with its parts in drawing order: their movement and when it starts, in milliseconds. */
  static readonly ROWS = [
    {
      illustration: "hero",
      imageName: ExpectedHomeIllustration.SPANISH_HERO,
      parts: [
        // The bus, its two wheels and the monitor's arm.
        { movement: "drive-in", delay: 0 },
        { movement: "turn", delay: 0 },
        { movement: "turn", delay: 0 },
        { movement: "wave", delay: 1900 },
      ],
    },
    {
      illustration: "process",
      imageName: ExpectedHomeIllustration.SPANISH_FIRST_PROCESS_ISLAND,
      parts: [
        // The route, then the island and the card of each of the five steps.
        { movement: "draw", delay: 0 },
        { movement: "pop-in", delay: 150 },
        { movement: "rise", delay: 150 },
        { movement: "pop-in", delay: 750 },
        { movement: "rise", delay: 750 },
        { movement: "pop-in", delay: 1350 },
        { movement: "rise", delay: 1350 },
        { movement: "pop-in", delay: 1950 },
        { movement: "rise", delay: 1950 },
        { movement: "pop-in", delay: 2550 },
        { movement: "rise", delay: 2550 },
      ],
    },
    {
      illustration: "assistant",
      imageName: ExpectedHomeIllustration.SPANISH_ASSISTANT,
      parts: [
        // The robot's arm and two eyes, then the three bubbles.
        { movement: "wave", delay: 200 },
        { movement: "blink", delay: 0 },
        { movement: "blink", delay: 0 },
        { movement: "pop-in", delay: 600 },
        { movement: "pop-in", delay: 1300 },
        { movement: "pop-in", delay: 2000 },
      ],
    },
  ];
}

/** Reads the parts that the shared animations move inside a home page illustration. */
class MovingParts {
  /** Return the movement of each part around the image with that accessible name and when it starts, in milliseconds and in drawing order. */
  static around(imageName: string) {
    const parts =
      AnimationStateQuery.wrapperAround(imageName)?.querySelectorAll(
        `[${AnimationContract.MOVEMENT_ATTRIBUTE}]`,
      ) ?? [];
    return [...parts].map((part) => ({
      movement: part.getAttribute(AnimationContract.MOVEMENT_ATTRIBUTE),
      delay: StartDelays.of(part)[0],
    }));
  }
}

/** Reads the spokes of the hero's wheels, which show that the wheels turn. */
class WheelSpokes {
  /** The shared mark of a detail that AnimationStyles.css shows only while its wrapper plays, inside a part that turns. */
  private static readonly SELECTOR = `[${AnimationContract.MOVEMENT_ATTRIBUTE}="turn"] [${AnimationContract.SHOWN_ATTRIBUTE}="while-playing"]`;

  /** Return the opacity that the applied styles give to the spokes of each wheel. */
  static opacities(): string[] {
    const hero = AnimationStateQuery.wrapperAround(
      ExpectedHomeIllustration.SPANISH_HERO,
    );
    return [...(hero?.querySelectorAll(WheelSpokes.SELECTOR) ?? [])].map(
      (spokes) => window.getComputedStyle(spokes).opacity,
    );
  }
}

/** Reads the CSS files of the home page from disk, because Vitest empties every CSS module. Tests run from the frontend folder. */
class HomeStyles {
  /** Lazy loaders by path: only the paths are read. */
  private static readonly FILES = import.meta.glob("/src/routes/home/**/*.css");
  private static readonly COMMENT = /\/\*[\s\S]*?\*\//g;
  /** Matches keyframes, or a declaration of animation or of any of its longhands. */
  private static readonly ANIMATION =
    /@(?:-webkit-)?keyframes\b|(?:^|[{;\s])(?:-webkit-)?animation(?:-[a-z-]+)?\s*:/;

  /** Return the path of every CSS file of the home page that defines or uses an animation. */
  static filesWithAnimations(): string[] {
    return Object.keys(HomeStyles.FILES).filter((path) =>
      HomeStyles.ANIMATION.test(
        readFileSync(path.slice(1), "utf8").replace(HomeStyles.COMMENT, ""),
      ),
    );
  }
}

afterEach(() => {
  AnimationStyles.remove();
  BrowserFake.reset();
  document.documentElement.removeAttribute("lang");
});

describe("#25 S1 Bring the bus to the stop when the page opens", () => {
  it("#25 S1 plays the hero's bus arrives animation as soon as the home page opens", () => {
    // Arrange
    BrowserFake.prefer("es-CO");
    BrowserFake.openPath("/");

    // Act
    render(<App />);

    // Assert
    expect(
      AnimationStateQuery.wrapperAround(ExpectedHomeIllustration.SPANISH_HERO),
    ).not.toBeNull();
    expect(
      AnimationStateQuery.stateAround(ExpectedHomeIllustration.SPANISH_HERO),
    ).toBe("playing");
  });
});

describe("#25 S2 Animate a section when it comes into view", () => {
  it.each(SectionInViewExample.ROWS)(
    "#25 S2 waits until the $section illustration scrolls into view, then plays once",
    ({ imageName }) => {
      // Arrange
      BrowserFake.prefer("es-CO");
      BrowserFake.watchVisibility();
      BrowserFake.openPath("/");
      render(<App />);
      const stateBeforeScrolling = AnimationStateQuery.stateAround(imageName);
      const image = screen.getByRole("img", { name: imageName });

      // Act
      BrowserFake.scrollIntoView(image);
      const stateInView = AnimationStateQuery.stateAround(imageName);
      BrowserFake.scrollAway(image);
      BrowserFake.scrollIntoView(image);

      // Assert
      expect(stateBeforeScrolling).toBe("waiting");
      expect(stateInView).toBe("playing");
      expect(AnimationStateQuery.stateAround(imageName)).toBe("playing");
      expect(screen.getByRole("img", { name: imageName })).toBe(image);
    },
  );

  it("#25 S2 plays the hero on open without waiting for it to scroll into view", () => {
    // Arrange
    BrowserFake.prefer("es-CO");
    BrowserFake.watchVisibility();
    BrowserFake.openPath("/");

    // Act
    render(<App />);

    // Assert
    expect(
      AnimationStateQuery.stateAround(ExpectedHomeIllustration.SPANISH_HERO),
    ).toBe("playing");
  });
});

describe("#25 S3 Keep the home page still when the device asks for reduced motion", () => {
  it.each(StillIllustrationExample.ROWS)(
    "#25 S3 keeps the $illustration illustration still on open and after it scrolls into view",
    ({ imageName }) => {
      // Arrange
      BrowserFake.prefer("es-CO");
      BrowserFake.preferReducedMotion();
      BrowserFake.watchVisibility();
      BrowserFake.openPath("/");

      // Act
      render(<App />);
      const stateOnOpen = AnimationStateQuery.stateAround(imageName);
      BrowserFake.scrollIntoView(screen.getByRole("img", { name: imageName }));

      // Assert
      expect(stateOnOpen).toBe("still");
      expect(AnimationStateQuery.stateAround(imageName)).toBe("still");
    },
  );
});

describe("#25 S4 Remove the test page", () => {
  it.each(RemovedTestPage.PATHS)(
    "#25 S4 shows the home page when the visitor opens $path",
    ({ path }) => {
      // Arrange
      BrowserFake.prefer("es-CO");
      BrowserFake.openPath(path);

      // Act
      render(<App />);

      // Assert
      expect(
        screen.queryByRole("img", { name: ExpectedHomeIllustration.SPANISH_HERO }),
      ).not.toBeNull();
      expect(
        screen.queryByRole("heading", { name: RemovedTestPage.SPANISH_HEADING }),
      ).toBeNull();
    },
  );

  it("#25 S4 shows no link to test animations in the footer", () => {
    // Arrange
    BrowserFake.prefer("es-CO");
    BrowserFake.openPath("/");

    // Act
    render(<App />);

    // Assert
    expect(
      within(screen.getByRole("contentinfo")).queryByRole("link", {
        name: RemovedTestPage.SPANISH_FOOTER_LINK,
      }),
    ).toBeNull();
  });
});

describe("#37 S5 Build the home page with the shared animations", () => {
  it.each(MovingPartsExample.ROWS)(
    "#37 S5 moves the parts of the $illustration illustration with the same movements, times and order as before",
    ({ imageName, parts }) => {
      // Arrange
      BrowserFake.prefer("es-CO");
      BrowserFake.openPath("/");
      AnimationStyles.apply();

      // Act
      render(<App />);

      // Assert
      expect(MovingParts.around(imageName)).toEqual(parts);
    },
  );

  it("#37 S5 shows the spokes of the hero's wheels while it plays", () => {
    // Arrange
    BrowserFake.prefer("es-CO");
    BrowserFake.openPath("/");
    AnimationStyles.apply();

    // Act
    render(<App />);

    // Assert
    expect(WheelSpokes.opacities()).toEqual(["1", "1"]);
  });

  it("#37 S5 hides the spokes of the hero's wheels when it is still", () => {
    // Arrange
    BrowserFake.prefer("es-CO");
    BrowserFake.preferReducedMotion();
    BrowserFake.openPath("/");
    AnimationStyles.apply();

    // Act
    render(<App />);

    // Assert
    expect(WheelSpokes.opacities()).toEqual(["0", "0"]);
  });

  it("#37 S5 has no animation CSS of its own in the home page", () => {
    // Act
    const files = HomeStyles.filesWithAnimations();

    // Assert
    expect(files, "home CSS files with animations").toEqual([]);
  });
});
