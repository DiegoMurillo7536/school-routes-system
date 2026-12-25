import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "@/App";
import Bus from "@/shared/drawings/Bus";
import { BrowserFake } from "@/shared/tests/BrowserFake.testSupport";

/** What the page to choose what to simulate shows in Spanish, written out independently of the production constants. */
class ExpectedChoicePage {
  static readonly LINK = "Probar demo";
  static readonly BUS_SIGN = "Tu empresa";
  static readonly SHOWN = {
    path: "/demo",
    title: "¿Hacia dónde va tu ruta?",
    choices: ["Soy un colegio", "Soy una empresa de rutas"],
    texts: [
      "Prueba Trayo como un colegio o como una empresa de rutas.",
      "Creo mi colegio y marco las empresas de rutas que trabajan con él.",
      "Registro mi empresa o uso una que ya existe.",
    ],
    drawings: [
      "Una calle con un colegio a la izquierda, un bus escolar a la derecha y un letrero en medio que señala a los dos",
    ],
    signs: ["Colegio", "Empresa", "Tu colegio", ExpectedChoicePage.BUS_SIGN],
    formFields: 0,
  };
}

/** How the school's choice says in Spanish that its simulation is not ready, written out independently of the production constants. */
class ExpectedSchoolAnnouncement {
  static readonly CHOICE = "Soy un colegio";
  static readonly TEXT = "Próximamente";
  static readonly SHOWN = { inChoice: 1, inPage: 1, links: 0, buttons: 0 };
}

/** What identifies the route company page in Spanish, the choice and the link that lead to it, and the link to change the simulation, written out independently of the production constants. */
class ExpectedCompanyPage {
  static readonly CHOICE = "Soy una empresa de rutas";
  static readonly LINK = "Ir a la empresa";
  static readonly CHANGE_LINK = "Cambiar de simulación";
  static readonly PATH = "/demo/company";
  static readonly SWITCH_NAME = "Qué quieres hacer";
  static readonly SHOWN = {
    path: ExpectedCompanyPage.PATH,
    title: "Selecciona o registra tu empresa de rutas ficticia",
    tasks: ["Registrar una nueva", "Elegir una existente"],
    fields: [
      "Nombre de la empresa",
      "Dirección",
      "Nombre del administrador",
      "Cargo",
    ],
    submit: true,
  };
}

/** Every text of the page to choose what to simulate in each language, in reading order and with the signs in alphabetical order, written out independently of the production constants. */
class ExpectedChoiceTexts {
  static readonly SPANISH = {
    title: ExpectedChoicePage.SHOWN.title,
    texts: [
      ExpectedChoicePage.SHOWN.title,
      ExpectedChoicePage.SHOWN.texts[0],
      ExpectedSchoolAnnouncement.CHOICE,
      ExpectedChoicePage.SHOWN.texts[1],
      ExpectedSchoolAnnouncement.TEXT,
      ExpectedCompanyPage.CHOICE,
      ExpectedChoicePage.SHOWN.texts[2],
      ExpectedCompanyPage.LINK,
    ],
    drawings: ExpectedChoicePage.SHOWN.drawings,
    signs: ExpectedChoicePage.SHOWN.signs,
  };
  static readonly ENGLISH = {
    title: "Where is your route headed?",
    texts: [
      "Where is your route headed?",
      "Try Trayo as a school or as a route company.",
      "I'm a school",
      "I create my school and mark the route companies that work with it.",
      "Coming soon",
      "I'm a route company",
      "I register my company or use one that already exists.",
      "Go to the company",
    ],
    drawings: [
      "A street with a school on the left, a school bus on the right and a signpost between them that points to both",
    ],
    signs: ["Company", "School", "Your company", "Your school"],
  };
}

/** Opens the pages of the simulation and reads what they show. */
class SimulationPage {
  /** Open the site at that address, as a visitor who types it does, in a browser that prefers that language, or Spanish when none is given. */
  static openAt(path: string, language = "es") {
    BrowserFake.prefer(language);
    BrowserFake.openPath(path);
    render(<App />);
  }

  /** Click the demo link in the site header and let the page change finish. */
  static async followDemoLink() {
    await SimulationPage.followLink(
      screen.getByRole("banner"),
      ExpectedChoicePage.LINK,
    );
  }

  /** Click the link in the route company's choice and say whether the site left the click to the browser. */
  static followCompanyLink() {
    return SimulationPage.followLink(
      SimulationPage.choice(ExpectedCompanyPage.CHOICE),
      ExpectedCompanyPage.LINK,
    );
  }

  /** Click the link to change the simulation in the main part and say whether the site left the click to the browser. */
  static followChangeLink() {
    return SimulationPage.followLink(
      screen.getByRole("main"),
      ExpectedCompanyPage.CHANGE_LINK,
    );
  }

  /** Click the link with that name inside that part of the page, let the page change finish and say whether the site left the click to the browser, which then loads the address. */
  private static async followLink(part: HTMLElement, name: string) {
    const isLeftToBrowser = fireEvent.click(
      within(part).getByRole("link", { name }),
    );
    await SimulationPage.settle();
    return isLeftToBrowser;
  }

  /** Let any page change that is still pending finish. */
  private static async settle() {
    await act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));
  }

  /** Return the address, the title, the choices, the expected texts that are there, the names of the drawings, the words painted on them in alphabetical order and how many form fields there are. */
  static choicePage() {
    const main = screen.getByRole("main");
    return {
      path: window.location.pathname,
      title: screen.getByRole("heading", { level: 1 }).textContent,
      choices: within(main)
        .queryAllByRole("heading", { level: 2 })
        .map((heading) => heading.textContent),
      texts: ExpectedChoicePage.SHOWN.texts.filter((text) =>
        within(main).queryByText(text),
      ),
      ...SimulationPage.drawingTexts(main),
      formFields: within(main).queryAllByRole("textbox").length,
    };
  }

  /** Return the title, every text outside the drawings in reading order, the names of the drawings and the words painted on them in alphabetical order. */
  static choiceTexts() {
    const main = screen.getByRole("main");
    return {
      title: screen.getByRole("heading", { level: 1 }).textContent,
      texts: [...main.querySelectorAll("*")]
        .filter((element) => !element.closest("svg"))
        .flatMap((element) => [...element.childNodes])
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => node.textContent),
      ...SimulationPage.drawingTexts(main),
    };
  }

  /** Return the names of the drawings in that part of the page and the words painted on them in alphabetical order. */
  private static drawingTexts(part: HTMLElement) {
    return {
      drawings: within(part)
        .queryAllByRole("img")
        .map((image) => image.getAttribute("aria-label")),
      signs: [...part.querySelectorAll("svg text")]
        .map((text) => text.textContent)
        .sort(),
    };
  }

  /** Return the part of the page that belongs to the choice with that title: the largest one around its heading without the heading of another choice. */
  static choice(title: string) {
    let part = screen.getByRole("heading", { level: 2, name: title });
    while (
      part.parentElement &&
      within(part.parentElement).getAllByRole("heading").length === 1
    ) {
      part = part.parentElement;
    }
    return part;
  }

  /** Return how many times the announcement is in the school's choice and in the whole page, and how many links and buttons that choice has. */
  static schoolAnnouncement() {
    const { CHOICE, TEXT } = ExpectedSchoolAnnouncement;
    const choice = within(SimulationPage.choice(CHOICE));
    return {
      inChoice: choice.queryAllByText(TEXT).length,
      inPage: within(screen.getByRole("main")).queryAllByText(TEXT).length,
      links: choice.queryAllByRole("link").length,
      buttons: choice.queryAllByRole("button").length,
    };
  }

  /** Return the address, the title, the buttons of the switch, the labels of the form's fields and whether its button is there. What is missing or hidden is left out. */
  static companyPage() {
    const taskSwitch = screen.queryByRole("group", {
      name: ExpectedCompanyPage.SWITCH_NAME,
    });
    return {
      path: window.location.pathname,
      title: screen.getByRole("heading", { level: 1 }).textContent,
      tasks: taskSwitch
        ? within(taskSwitch)
            .getAllByRole("button")
            .map((button) => button.textContent)
        : [],
      fields: ExpectedCompanyPage.SHOWN.fields.filter((name) =>
        screen.queryByRole("textbox", { name }),
      ),
      submit:
        screen.queryByRole("button", { name: "Registrar empresa" }) !== null,
    };
  }
}

/** Reads the shapes of a bus, to tell whether it is the one that the whole site shares. */
class BusShapes {
  /** Return every shape of the bus with that sign inside the element, as it is written. */
  static in(container: HTMLElement, sign: string) {
    const bus = within(container).getByText(sign).closest("g");
    return [
      ...(bus?.querySelectorAll("path, rect, circle, ellipse") ?? []),
    ].map((shape) => shape.outerHTML);
  }

  /** Draw the shared bus on its own with that sign and return its shapes. */
  static ofSharedBus(sign: string) {
    const { container } = render(
      <svg>
        <Bus x={0} y={0} scale={1} sign={sign} signFontSize={40} />
      </svg>,
    );
    return BusShapes.in(container, sign);
  }
}

afterEach(() => {
  BrowserFake.reset();
});

describe("#48 S1 Choose what to simulate", () => {
  it('#48 S1 opens "/demo" from the home page, with the school and the route company to choose and one drawing of both with a signpost', async () => {
    // Arrange
    SimulationPage.openAt("/");

    // Act
    await SimulationPage.followDemoLink();

    // Assert
    expect(SimulationPage.choicePage()).toEqual(ExpectedChoicePage.SHOWN);
    expect(
      BusShapes.in(screen.getByRole("main"), ExpectedChoicePage.BUS_SIGN),
      "the shapes of the bus, against those of the shared one",
    ).toEqual(BusShapes.ofSharedBus(ExpectedChoicePage.BUS_SIGN));
  });
});

describe("#48 S2 Try the demo as a route company", () => {
  it('#48 S2 opens the route company page from "Ir a la empresa" in its choice, without loading the site again', async () => {
    // Arrange
    SimulationPage.openAt(ExpectedChoicePage.SHOWN.path);
    const header = screen.getByRole("banner");

    // Act
    const isLoadedAgain = await SimulationPage.followCompanyLink();

    // Assert
    expect(isLoadedAgain, "the browser loads the company page").toBe(false);
    expect(SimulationPage.companyPage()).toEqual(ExpectedCompanyPage.SHOWN);
    expect(screen.getByRole("banner")).toBe(header);
  });
});

describe("#48 S3 Open the route company page from its address", () => {
  it('#48 S3 shows the title, the switch and the form of the route company at "/demo/company", without choosing first', () => {
    SimulationPage.openAt(ExpectedCompanyPage.PATH);

    const shown = SimulationPage.companyPage();

    expect(shown).toEqual(ExpectedCompanyPage.SHOWN);
  });
});

describe("#48 S4 Change the simulation", () => {
  it('#48 S4 goes back to choose between a school and a route company from "Cambiar de simulación", without loading the site again', async () => {
    // Arrange
    SimulationPage.openAt(ExpectedCompanyPage.PATH);
    const header = screen.getByRole("banner");

    // Act
    const isLoadedAgain = await SimulationPage.followChangeLink();

    // Assert
    expect(isLoadedAgain, "the browser loads the choice page").toBe(false);
    expect(SimulationPage.choicePage()).toEqual(ExpectedChoicePage.SHOWN);
    expect(screen.getByRole("banner")).toBe(header);
  });
});

describe("#48 S5 Announce the school simulation", () => {
  it('#48 S5 says "Próximamente" only in the choice of the school, which has no link or button to open it', () => {
    // Arrange
    SimulationPage.openAt(ExpectedChoicePage.SHOWN.path);

    // Act
    const shown = SimulationPage.schoolAnnouncement();

    // Assert
    expect(shown).toEqual(ExpectedSchoolAnnouncement.SHOWN);
  });
});

describe("#48 S6 Read the choice in each language", () => {
  it.each([
    { name: "Spanish", language: "es", expected: ExpectedChoiceTexts.SPANISH },
    { name: "English", language: "en", expected: ExpectedChoiceTexts.ENGLISH },
  ])(
    '#48 S6 shows the title "$expected.title" and every other text in $name to a visitor whose browser prefers it',
    ({ language, expected }) => {
      // Arrange
      SimulationPage.openAt(ExpectedChoicePage.SHOWN.path, language);

      // Act
      const shown = SimulationPage.choiceTexts();

      // Assert
      expect(shown).toEqual(expected);
    },
  );
});
