import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "./App";
import { BrowserFake } from "./BrowserFake.testSupport";

/** What the page shows in each language: its lang, the state of the language buttons, what a screen reader announces for them and the approved copy in page order, written out independently of the production constants. */
class ExpectedPage {
  static readonly SPANISH = {
    lang: "es",
    pressedStates: [
      ["ES", "true"],
      ["EN", "false"],
    ],
    switcherName: "Idioma",
    announcedOptions: [
      { name: "Español", lang: "es", pressed: "true" },
      { name: "English", lang: "en", pressed: "false" },
    ],
    texts: [
      "Tray",
      "o",
      "Trayo",
      "Un sistema para organizar las rutas escolares y mantener informadas a las familias.",
      "ESCOLAR",
      "¿Cómo funciona nuestro proceso?",
      "Así acompañamos a cada estudiante, desde el colegio hasta la puerta de su casa.",
      "1",
      "Paso 1",
      "Las personas encargadas de las rutas se registran en el sistema",
      "2",
      "Paso 2",
      "Los monitores recogen a los niños del colegio",
      "3",
      "Paso 3",
      "El tutor llena la asistencia",
      "4",
      "Paso 4",
      "Se te manda una notificación a tu teléfono como padre",
      "Paso 5 · El tesoro",
      "Tu hijo llegará a casa y se te enviará una notificación cuando llegue",
      "Pregúntale a tu asistente de rutas",
      "Nuestro asistente con inteligencia artificial responde tus preguntas sobre la ruta, en tus propias palabras.",
      "?",
      "Puedes preguntarle por",
      "La ruta y sus paradas",
      "“¿A qué hora pasa la ruta por mi casa?”",
      "Asistencia y llegada",
      "“¿Mi hijo ya llegó a casa?”",
      "Quién está a cargo",
      "“¿Quién es la monitora de la ruta de hoy?”",
      "¿Quién puede usarlo?",
      "Padres y acudientes",
      "Sobre la ruta de sus hijos.",
      "Administradores de rutas",
      "Sobre las rutas que gestionan.",
      "Monitores y tutores",
      "Sobre la ruta en la que trabajan.",
      "La asistencia, sin papeles perdidos",
      "Los administradores y los monitores registran quién subió y quién bajó de la ruta, de la forma que les quede más fácil.",
      "Desde la web",
      "El monitor abre la lista de su ruta y marca a cada niño al recogerlo y al dejarlo en su parada.",
      "Con una foto de la lista",
      "¿La llenaste en papel? Tómale una foto y el sistema crea la asistencia por ti.",
      "Expórtala a Excel",
      "Descarga la asistencia de la ruta para enviársela al colegio cuando la necesite.",
      "ÚLTIMA",
      "PARADA",
      "La última parada: hablemos",
      "Soy Diego Murillo, quien construyó Trayo. Escoge por dónde quieres contactarme.",
      "Correo",
      "Escríbeme un mensaje",
      "LinkedIn",
      "Mi experiencia profesional",
      "Portafolio",
      "Otros proyectos que he hecho",
      "Trayo · Transporte escolar organizado",
      "Ver animaciones de prueba",
    ],
    imageDescriptions: [
      "Logotipo de Trayo",
      "Una monitora de ruta y un niño esperan en el paradero mientras llega el bus escolar",
      "Un grupo de tutores se registra en el sistema",
      "Una monitora recoge a dos niños a la salida del colegio",
      "Un tutor marca la asistencia en una lista",
      "Un padre recibe en su teléfono una notificación del bus escolar",
      "Un niño llega a casa y su madre lo recibe",
      "Un asistente robot sonriente responde las preguntas de un padre, una monitora y un administrador de rutas",
      "Un padre",
      "Un administrador de rutas",
      "Una monitora",
      "Un teléfono muestra la lista de la ruta con cada estudiante marcado como presente o ausente",
      "Un teléfono toma una foto de una lista de asistencia en papel",
      "Un letrero de paradero dice Última parada junto a un camino que lleva a tres paradas: correo, LinkedIn y portafolio",
    ],
  };

  static readonly ENGLISH = {
    lang: "en",
    pressedStates: [
      ["ES", "false"],
      ["EN", "true"],
    ],
    switcherName: "Language",
    announcedOptions: [
      { name: "Español", lang: "es", pressed: "false" },
      { name: "English", lang: "en", pressed: "true" },
    ],
    texts: [
      "Tray",
      "o",
      "Trayo",
      "A system to organize school routes and keep families informed.",
      "SCHOOL",
      "How does our process work?",
      "This is how we accompany each student, from school to their front door.",
      "1",
      "Step 1",
      "The people in charge of the routes sign up in the system",
      "2",
      "Step 2",
      "The monitors pick up the children from school",
      "3",
      "Step 3",
      "The tutor takes attendance",
      "4",
      "Step 4",
      "As a parent, you get a notification on your phone",
      "Step 5 · The treasure",
      "Your child gets home, and you get a notification when they arrive",
      "Ask your route assistant",
      "Our AI assistant answers your questions about the route, asked in your own words.",
      "?",
      "You can ask about",
      "The route and its stops",
      "“What time does the bus come by my house?”",
      "Attendance and arrival",
      "“Is my child home yet?”",
      "Who is in charge",
      "“Who is the monitor on today's route?”",
      "Who can use it?",
      "Parents and guardians",
      "About their children's route.",
      "Route administrators",
      "About the routes they manage.",
      "Monitors and tutors",
      "About the route they work on.",
      "Attendance, with no lost papers",
      "Administrators and monitors record who got on and off the bus, in whichever way is easiest for them.",
      "On the web",
      "The monitor opens the route's list and checks off each child at pickup and at their stop.",
      "With a photo of the list",
      "Filled it in on paper? Take a photo and the system creates the attendance for you.",
      "Export it to Excel",
      "Download the route's attendance to send it to the school whenever it asks.",
      "LAST",
      "STOP",
      "Last stop: let's talk",
      "I'm Diego Murillo, and I built Trayo. Choose how you'd like to reach me.",
      "Email",
      "Send me a message",
      "LinkedIn",
      "My professional experience",
      "Portfolio",
      "Other projects I've built",
      "Trayo · Organized school transport",
      "See test animations",
    ],
    imageDescriptions: [
      "Trayo logo",
      "A route monitor and a child wait at the bus stop as the school bus arrives",
      "A group of tutors signs up in the system",
      "A monitor picks up two children as they leave school",
      "A tutor marks attendance on a list",
      "A father gets a notification from the school bus on his phone",
      "A child gets home and is welcomed by his mother",
      "A smiling robot assistant answers questions from a father, a monitor and a route administrator",
      "A father",
      "A route administrator",
      "A monitor",
      "A phone shows the route's list, with each student marked present or absent",
      "A phone takes a photo of a paper attendance list",
      "A bus stop sign reads Last stop beside a road that leads to three stops: email, LinkedIn and portfolio",
    ],
  };
}

/** Finds and uses the language buttons in the header by their visible text. */
class LanguageSwitcher {
  /** Return the buttons in the header, in page order. */
  private static buttons() {
    return within(screen.getByRole("banner")).queryAllByRole("button");
  }

  /** Return the visible text of a button. */
  private static visibleText(button: HTMLElement) {
    return button.textContent?.trim();
  }

  /** Check that the header offers the option, then click it. */
  static choose(option: string) {
    const buttons = LanguageSwitcher.buttons();
    expect(
      buttons.map(LanguageSwitcher.visibleText),
      "visible texts of the header buttons",
    ).toContain(option);
    fireEvent.click(
      buttons.find(
        (button) => LanguageSwitcher.visibleText(button) === option,
      )!,
    );
  }

  /** Return each option's visible text with its aria-pressed value, in page order. */
  static pressedStates() {
    return LanguageSwitcher.buttons().map((button) => [
      LanguageSwitcher.visibleText(button),
      button.getAttribute("aria-pressed"),
    ]);
  }
}

/** Finds, checks and uses the language options as a screen reader or a keyboard does: by accessible name, inside their named group. */
class AccessibleLanguageSwitcher {
  private static readonly OPTION_NAMES = ["Español", "English"];

  /** Return the buttons inside the header groups with that accessible name, in page order; optionally only those with the given accessible name. */
  private static options(groupName: string, name?: string) {
    return within(screen.getByRole("banner"))
      .queryAllByRole("group", { name: groupName })
      .flatMap((group) => within(group).queryAllByRole("button", { name }));
  }

  /** Return the accessible name, declared language and aria-pressed value of each option in the group, in page order. */
  private static announcedOptions(groupName: string) {
    return AccessibleLanguageSwitcher.options(groupName).map((option) => ({
      name: AccessibleLanguageSwitcher.OPTION_NAMES.find((name) =>
        AccessibleLanguageSwitcher.options(groupName, name).includes(option),
      ),
      lang: option.getAttribute("lang"),
      pressed: option.getAttribute("aria-pressed"),
    }));
  }

  /** Check the name of the group and the name, language and selection of each of its options against the expected page. */
  static expectToAnnounce(page: typeof ExpectedPage.SPANISH) {
    expect(
      AccessibleLanguageSwitcher.announcedOptions(page.switcherName),
      `options announced in the header group named "${page.switcherName}"`,
    ).toEqual(page.announcedOptions);
  }

  /** Check that the option is an enabled native button in the tab order, move the focus to it and return it. */
  static focus(groupName: string, name: string) {
    const [option] = AccessibleLanguageSwitcher.options(groupName, name);
    expect(option).toBeInstanceOf(HTMLButtonElement);
    expect(option.matches(":disabled"), `"${name}" is disabled`).toBe(false);
    expect(option.tabIndex, `tab index of "${name}"`).toBe(0);
    option.focus();
    expect(document.activeElement, "focused element").toBe(option);
    return option;
  }
}

/** Reads all the copy that the rendered page shows or describes. */
class PageCopy {
  /** Return the text written directly in an element, without the text of its children. */
  private static ownText(element: Element) {
    return [...element.childNodes]
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent)
      .join("")
      .trim();
  }

  /** Return the own text of every element outside the language buttons, in page order. */
  static texts() {
    return [...document.body.querySelectorAll("*")]
      .filter((element) => !element.closest("button"))
      .map(PageCopy.ownText)
      .filter((text) => text !== "");
  }

  /** Return the description of every image, in page order. */
  static imageDescriptions() {
    return screen
      .getAllByRole("img")
      .map((image) => image.getAttribute("aria-label"));
  }
}

/** Checks the whole rendered page against the expected one. */
class ShownPage {
  /** Check every text, every image description, the marked language option and the declared language. */
  static expectToBe(page: typeof ExpectedPage.SPANISH) {
    expect(PageCopy.texts()).toEqual(page.texts);
    expect(PageCopy.imageDescriptions()).toEqual(page.imageDescriptions);
    expect(LanguageSwitcher.pressedStates()).toEqual(page.pressedStates);
    expect(document.documentElement.lang).toBe(page.lang);
  }
}

/** Simulates a visit to the page that has already ended. */
class LastVisit {
  /** Open the page, choose the option and leave, so the next render starts from a page with no declared language. */
  static choosing(option: string) {
    const { unmount } = render(<App />);
    LanguageSwitcher.choose(option);
    unmount();
    document.documentElement.removeAttribute("lang");
  }
}

/** Collects the errors the page leaves unhandled. React reports those thrown by event handlers to the window instead of throwing them from the click. */
class UnhandledErrors {
  private static reported: string[] = [];

  /** Keep the reported error, and stop it from also being printed. */
  private static readonly collect = (event: ErrorEvent) => {
    event.preventDefault();
    UnhandledErrors.reported.push(String(event.error));
  };

  /** Start collecting, with no errors yet. */
  static watch() {
    UnhandledErrors.reported = [];
    window.addEventListener("error", UnhandledErrors.collect);
  }

  /** Stop collecting, so the test runner handles the errors of other tests again. */
  static stop() {
    window.removeEventListener("error", UnhandledErrors.collect);
  }

  /** Check that the page left no error unhandled since watch was called. */
  static expectNone() {
    expect(UnhandledErrors.reported, "unhandled page errors").toEqual([]);
  }
}

afterEach(() => {
  UnhandledErrors.stop();
  BrowserFake.reset();
  document.documentElement.removeAttribute("lang");
});

describe("#14 S1 Change the language of the whole page", () => {
  it.each([
    {
      current: "Spanish",
      currentOption: "ES",
      option: "EN",
      chosen: "English",
      page: ExpectedPage.ENGLISH,
    },
    {
      current: "English",
      currentOption: "EN",
      option: "ES",
      chosen: "Spanish",
      page: ExpectedPage.SPANISH,
    },
  ])(
    "#14 S1 changes every text and image description from $current to $chosen when choosing $option",
    ({ currentOption, option, page }) => {
      // Arrange
      render(<App />);
      LanguageSwitcher.choose(currentOption);

      // Act
      LanguageSwitcher.choose(option);

      // Assert
      ShownPage.expectToBe(page);
    },
  );
});

describe("#14 S2 Open the first visit in the browser's language", () => {
  it.each([
    {
      browserLanguage: "en-US",
      shown: "English",
      page: ExpectedPage.ENGLISH,
    },
    {
      browserLanguage: "en-GB",
      shown: "English",
      page: ExpectedPage.ENGLISH,
    },
    {
      browserLanguage: "es-CO",
      shown: "Spanish",
      page: ExpectedPage.SPANISH,
    },
    {
      browserLanguage: "fr-FR",
      shown: "Spanish",
      page: ExpectedPage.SPANISH,
    },
  ])(
    "#14 S2 opens the first visit in $shown when the browser prefers $browserLanguage",
    ({ browserLanguage, page }) => {
      // Arrange
      BrowserFake.prefer(browserLanguage);

      // Act
      render(<App />);

      // Assert
      ShownPage.expectToBe(page);
    },
  );
});

describe("#14 S3 Remember the chosen language", () => {
  it.each([
    {
      browserLanguage: "es-CO",
      option: "EN",
      chosen: "English",
      page: ExpectedPage.ENGLISH,
    },
    {
      browserLanguage: "en-US",
      option: "ES",
      chosen: "Spanish",
      page: ExpectedPage.SPANISH,
    },
  ])(
    "#14 S3 opens the next visit in $chosen after choosing $option in a browser that prefers $browserLanguage",
    ({ browserLanguage, option, page }) => {
      // Arrange
      BrowserFake.prefer(browserLanguage);
      LastVisit.choosing(option);

      // Act
      render(<App />);

      // Assert
      ShownPage.expectToBe(page);
    },
  );
});

describe("#14 S4 Change the language with a keyboard and a screen reader", () => {
  it("#14 S4 Change the language with a keyboard and a screen reader", () => {
    // Arrange
    const { switcherName } = ExpectedPage.SPANISH;
    BrowserFake.prefer("es-CO");
    render(<App />);
    AccessibleLanguageSwitcher.expectToAnnounce(ExpectedPage.SPANISH);
    AccessibleLanguageSwitcher.focus(switcherName, "Español");
    const english = AccessibleLanguageSwitcher.focus(switcherName, "English");

    // Act: jsdom does not turn Enter or Space into clicks. Browsers do it for
    // the focused native button checked above, so a click stands in for the key.
    fireEvent.click(english);

    // Assert
    ShownPage.expectToBe(ExpectedPage.ENGLISH);
    AccessibleLanguageSwitcher.expectToAnnounce(ExpectedPage.ENGLISH);
  });
});

describe("#14 S5 Change the language when the choice cannot be saved", () => {
  it.each([
    {
      reason: "the storage is blocked",
      refuseToSave: BrowserFake.blockStorage,
    },
    {
      reason: "the storage is full",
      refuseToSave: BrowserFake.fillStorage,
    },
  ])(
    "#14 S5 Change the language when the choice cannot be saved because $reason",
    ({ refuseToSave }) => {
      // Arrange
      BrowserFake.prefer("es-CO");
      refuseToSave();
      UnhandledErrors.watch();
      render(<App />);
      ShownPage.expectToBe(ExpectedPage.SPANISH);

      // Act
      LanguageSwitcher.choose("EN");

      // Assert
      UnhandledErrors.expectNone();
      ShownPage.expectToBe(ExpectedPage.ENGLISH);
    },
  );
});
