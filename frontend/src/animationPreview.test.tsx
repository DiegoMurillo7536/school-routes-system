import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "./App";
import { BrowserFake } from "./BrowserFake.testSupport";

/** The approved copy of the test animations page and of its link, per language, written out independently of the production constants. */
class ExpectedAnimationPreview {
  static readonly SPANISH = {
    language: "Spanish",
    browserLanguage: "es-CO",
    footerLink: "Ver animaciones de prueba",
    heading: "Animaciones de prueba",
    intro: "Elige la animación que más te guste para la página principal.",
    backLink: "Volver al inicio",
    reducedMotionNote:
      "Tu dispositivo pide reducir el movimiento, así que las animaciones están detenidas.",
    playAgainButtons: [
      "Repetir la animación A",
      "Repetir la animación B",
      "Repetir la animación C",
    ],
    options: [
      {
        name: "A · El bus llega a la parada",
        sentence:
          "El bus entra por la derecha, frena en la parada y la familia lo saluda.",
        illustrations: [
          "Una monitora de ruta y un niño esperan en el paradero mientras llega el bus escolar",
        ],
      },
      {
        name: "B · La ruta se dibuja sola",
        sentence:
          "El camino entre las islas se traza solo y cada paso aparece cuando la ruta llega a él.",
        illustrations: [
          "Un grupo de tutores se registra en el sistema",
          "Una monitora recoge a dos niños a la salida del colegio",
          "Un tutor marca la asistencia en una lista",
          "Un padre recibe en su teléfono una notificación del bus escolar",
          "Un niño llega a casa y su madre lo recibe",
        ],
      },
      {
        name: "C · El robot saluda",
        sentence:
          "El asistente saluda con la mano, parpadea y las burbujas de las preguntas aparecen una a una.",
        illustrations: [
          "Un asistente robot sonriente responde las preguntas de un padre, una monitora y un administrador de rutas",
        ],
      },
    ],
  };

  static readonly ENGLISH = {
    language: "English",
    browserLanguage: "en-US",
    footerLink: "See test animations",
    heading: "Test animations",
    intro: "Choose the animation you like best for the home page.",
    backLink: "Back to the home page",
    reducedMotionNote:
      "Your device asks for reduced motion, so the animations are paused.",
    playAgainButtons: [
      "Play animation A again",
      "Play animation B again",
      "Play animation C again",
    ],
    options: [
      {
        name: "A · The bus arrives at the stop",
        sentence:
          "The bus drives in from the right, stops at the stop and the family waves at it.",
        illustrations: [
          "A route monitor and a child wait at the bus stop as the school bus arrives",
        ],
      },
      {
        name: "B · The route draws itself",
        sentence:
          "The road between the islands traces itself, and each step appears as the route reaches it.",
        illustrations: [
          "A group of tutors signs up in the system",
          "A monitor picks up two children as they leave school",
          "A tutor marks attendance on a list",
          "A father gets a notification from the school bus on his phone",
          "A child gets home and is welcomed by his mother",
        ],
      },
      {
        name: "C · The robot waves",
        sentence:
          "The assistant waves, blinks, and the question bubbles pop in one by one.",
        illustrations: [
          "A smiling robot assistant answers questions from a father, a monitor and a route administrator",
        ],
      },
    ],
  };

  static readonly IN_EVERY_LANGUAGE = [
    ExpectedAnimationPreview.SPANISH,
    ExpectedAnimationPreview.ENGLISH,
  ];
}

/** Finds the parts of the site that link to and from the test animations page. */
class AnimationPreviewQuery {
  /** Return the link with that accessible name inside the page footer. */
  static footerLink(name: string) {
    return within(screen.getByRole("contentinfo")).getByRole("link", { name });
  }

  /** Return the animation options of the page in page order: every list item in the main content headed by a level-2 heading, read as its name, its sentence and the accessible names of its images. */
  static options() {
    return AnimationPreviewQuery.optionItems().map((item) => ({
      name: within(item).getByRole("heading", { level: 2 }).textContent,
      sentence: within(item)
        .queryAllByRole("paragraph")
        .map((paragraph) => paragraph.textContent)
        .join(" "),
      illustrations: AnimationPreviewQuery.imageNames(item),
    }));
  }

  /** Return the list items of the animation options in page order: every list item in the main content headed by a level-2 heading. */
  static optionItems() {
    return within(screen.getByRole("main"))
      .queryAllByRole("listitem")
      .filter(
        (item) =>
          within(item).queryAllByRole("heading", { level: 2 }).length > 0,
      );
  }

  /** Return the paragraphs of the main content, outside the option list items, whose text is exactly the given text. */
  static pageParagraphs(text: string) {
    return within(screen.getByRole("main"))
      .queryAllByRole("paragraph")
      .filter(
        (paragraph) =>
          paragraph.textContent === text && paragraph.closest("li") === null,
      );
  }

  /** Return the image elements of each animation option, one list per option in page order. */
  static optionImages() {
    return AnimationPreviewQuery.optionItems().map((item) =>
      within(item).queryAllByRole("img"),
    );
  }

  /** Return the accessible names of the images inside the element, in page order. */
  private static imageNames(element: HTMLElement) {
    const names: string[] = [];
    within(element).queryAllByRole("img", {
      /** Record the accessible name of each image and keep every image. */
      name: (accessibleName) => {
        names.push(accessibleName);
        return true;
      },
    });
    return names;
  }
}

afterEach(() => {
  BrowserFake.reset();
  document.documentElement.removeAttribute("lang");
});

describe("#24 S1 Open the test page from the home page", () => {
  it.each(ExpectedAnimationPreview.IN_EVERY_LANGUAGE)(
    "#24 S1 links the home page footer to /animations in $language",
    ({ browserLanguage, footerLink }) => {
      // Arrange
      BrowserFake.prefer(browserLanguage);

      // Act
      render(<App />);

      // Assert
      expect(
        AnimationPreviewQuery.footerLink(footerLink).getAttribute("href"),
      ).toBe("/animations");
    },
  );

  it.each(ExpectedAnimationPreview.IN_EVERY_LANGUAGE)(
    "#24 S1 opens the test page at /animations with its heading, intro and a link back home in $language",
    ({ browserLanguage, heading, intro, backLink }) => {
      // Arrange
      BrowserFake.prefer(browserLanguage);
      BrowserFake.openPath("/animations");

      // Act
      render(<App />);

      // Assert
      expect(
        screen.getByRole("heading", { level: 1, name: heading }),
      ).toBeTruthy();
      expect(screen.getByText(intro)).toBeTruthy();
      expect(
        screen.getByRole("link", { name: backLink }).getAttribute("href"),
      ).toBe("/");
      expect(screen.getByRole("banner")).toBeTruthy();
      expect(screen.getByRole("contentinfo")).toBeTruthy();
    },
  );
});

describe("#24 S2 Show the three options in order", () => {
  it.each(ExpectedAnimationPreview.IN_EVERY_LANGUAGE)(
    "#24 S2 shows options A, B and C in order, each with its name, sentence and illustration in $language",
    ({ browserLanguage, options }) => {
      // Arrange
      BrowserFake.prefer(browserLanguage);
      BrowserFake.openPath("/animations");

      // Act
      render(<App />);

      // Assert
      expect(AnimationPreviewQuery.options()).toEqual(options);
    },
  );
});

describe("#24 S3 Play one option again", () => {
  it.each(ExpectedAnimationPreview.IN_EVERY_LANGUAGE)(
    "#24 S3 gives options A, B and C each their own play again button in $language",
    ({ browserLanguage, playAgainButtons }) => {
      // Arrange
      BrowserFake.prefer(browserLanguage);
      BrowserFake.openPath("/animations");

      // Act
      render(<App />);

      // Assert
      const optionItems = AnimationPreviewQuery.optionItems();
      expect(optionItems).toHaveLength(playAgainButtons.length);
      optionItems.forEach((item, index) => {
        expect(
          within(item).getByRole("button", { name: playAgainButtons[index] }),
        ).toBeTruthy();
      });
    },
  );

  it("#24 S3 restarts only option B when Play animation B again is pressed", () => {
    // Arrange
    BrowserFake.prefer("en-US");
    BrowserFake.openPath("/animations");
    render(<App />);
    const [imagesOfA, imagesOfB, imagesOfC] =
      AnimationPreviewQuery.optionImages();

    // Act
    fireEvent.click(
      screen.getByRole("button", { name: "Play animation B again" }),
    );

    // Assert
    const [imagesOfAAfter, imagesOfBAfter, imagesOfCAfter] =
      AnimationPreviewQuery.optionImages();
    expect(imagesOfBAfter).toHaveLength(imagesOfB.length);
    imagesOfBAfter.forEach((image) => expect(imagesOfB).not.toContain(image));
    expect(imagesOfAAfter).toHaveLength(imagesOfA.length);
    imagesOfAAfter.forEach((image, index) =>
      expect(image).toBe(imagesOfA[index]),
    );
    expect(imagesOfCAfter).toHaveLength(imagesOfC.length);
    imagesOfCAfter.forEach((image, index) =>
      expect(image).toBe(imagesOfC[index]),
    );
  });
});

describe("#24 S4 Keep everything still when the device asks for reduced motion", () => {
  it.each(ExpectedAnimationPreview.IN_EVERY_LANGUAGE)(
    "#24 S4 tells the visitor the animations are paused when the device asks for reduced motion in $language",
    ({ browserLanguage, reducedMotionNote }) => {
      // Arrange
      BrowserFake.prefer(browserLanguage);
      BrowserFake.preferReducedMotion();
      BrowserFake.openPath("/animations");

      // Act
      render(<App />);

      // Assert
      expect(
        AnimationPreviewQuery.pageParagraphs(reducedMotionNote),
      ).toHaveLength(1);
    },
  );

  it.each(ExpectedAnimationPreview.IN_EVERY_LANGUAGE)(
    "#24 S4 shows no reduced motion note when the device does not ask for reduced motion in $language",
    ({ browserLanguage, reducedMotionNote }) => {
      // Arrange
      BrowserFake.prefer(browserLanguage);
      BrowserFake.openPath("/animations");

      // Act
      render(<App />);

      // Assert
      expect(screen.queryByText(reducedMotionNote)).toBeNull();
    },
  );
});
