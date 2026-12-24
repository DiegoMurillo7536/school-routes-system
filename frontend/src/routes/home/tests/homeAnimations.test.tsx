import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "../../../App";
import { BrowserFake } from "../../../shared/tests/BrowserFake.testSupport";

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

afterEach(() => {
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
