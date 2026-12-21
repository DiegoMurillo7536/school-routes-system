import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "./App";
import { BrowserFake } from "./BrowserFake.testSupport";

/** The approved accessible names of the animated illustrations on the home page, written out independently of the production constants. */
class ExpectedHomeIllustration {
  static readonly SPANISH_HERO =
    "Una monitora de ruta y un niño esperan en el paradero mientras llega el bus escolar";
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
