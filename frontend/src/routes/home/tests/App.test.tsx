import { act, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../../../App";
import { BrowserFake } from "../../../shared/tests/BrowserFake.testSupport";

/** Replaces global fetch with spies that answer as each scenario needs. */
class FetchStub {
  /** Replace global fetch with a spy that runs the given implementation. */
  private static install(
    implementation: (input: RequestInfo | URL) => Promise<Response>,
  ) {
    const fetchStub = vi.fn(implementation);
    vi.stubGlobal("fetch", fetchStub);
    return fetchStub;
  }

  /** Stub fetch to answer with the given status and JSON body. */
  static healthResponse(status: number, body: unknown) {
    /** Answer with the given status and JSON body. */
    const answer = async () =>
      new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json" },
      });
    return FetchStub.install(answer);
  }

  /** Stub fetch to answer as it does when the API and the database are connected. */
  static connectedApi() {
    return FetchStub.healthResponse(200, { api: "ok", database: "ok" });
  }

  /** Stub fetch to reject as it does when the API cannot be reached. */
  static unreachableApi() {
    /** Reject with the error fetch raises for an unreachable server. */
    const reject = async () => {
      throw new TypeError("Failed to fetch");
    };
    return FetchStub.install(reject);
  }
}

/** Lets work started by the page, such as pending promises, finish before asserting. */
class PendingWork {
  /** Wait for queued promises and timers to run so any late update has been rendered. */
  static async settle() {
    await act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));
  }
}

/** Finds the parts of the process section on the rendered page. */
class ProcessSectionQuery {
  /** Wait for the process section and return the list of steps inside it. */
  static async findStepList() {
    const heading = await screen.findByRole("heading", {
      level: 2,
      name: "¿Cómo funciona nuestro proceso?",
    });
    const section = heading.closest("section");
    if (!section) {
      throw new Error("The process heading is not inside a section");
    }
    return within(section).getByRole("list");
  }
}

/** Reads the topics that the assistant section lists on the rendered page. */
class AssistantTopicsQuery {
  /** Return each listed topic with its quoted example question, in page order. */
  static listedTopics() {
    return screen
      .queryAllByRole("list", { name: "Puedes preguntarle por" })
      .flatMap((list) => within(list).getAllByRole("listitem"))
      .map((item) => ({
        topic: within(item).getByRole("heading").textContent,
        question: within(item).getByText(/^“.+”$/).textContent,
      }));
  }
}

/** Reads the kinds of people that the assistant section lists on the rendered page. */
class AssistantAudienceQuery {
  /** Return each listed kind of person with what they can ask about and the name of their illustration, in page order. */
  static listedPeople() {
    return screen
      .queryAllByRole("list", { name: "¿Quién puede usarlo?" })
      .flatMap((list) => within(list).getAllByRole("listitem"))
      .map((item) => ({
        person: within(item).getByRole("heading").textContent,
        scope: within(item).getByText(/^Sobre .+\.$/).textContent,
        illustration: within(item).getByRole("img").getAttribute("aria-label"),
      }));
  }
}

/** Finds a section of the rendered page by its heading and tells where it sits. */
class PageSectionQuery {
  /** Wait for the level-2 heading with the given text and return the section that contains it. */
  static async findSection(heading: string) {
    const sectionHeading = await screen.findByRole("heading", {
      level: 2,
      name: heading,
    });
    const section = sectionHeading.closest("section");
    if (!section) {
      throw new Error(`The heading "${heading}" is not inside a section`);
    }
    return section;
  }

  /** Return whether the first node comes before the second one in document order. */
  static comesBefore(first: Node, second: Node) {
    return Boolean(
      first.compareDocumentPosition(second) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    );
  }

  /** Return whether the element comes before the page footer in document order. */
  static isBeforeFooter(element: HTMLElement) {
    return this.comesBefore(element, screen.getByRole("contentinfo"));
  }
}

/** Finds the attendance section on the rendered page and reads its parts. */
class AttendanceSectionQuery extends PageSectionQuery {
  /** Return each way to record attendance listed in the section, with its title, sentence and the name of its illustration, in page order. */
  static listedWays(section: HTMLElement) {
    return within(section)
      .queryAllByRole("list")
      .flatMap((list) => within(list).getAllByRole("listitem"))
      .map((item) => ({
        title: within(item).getByRole("heading", { level: 3 }).textContent,
        sentence: within(item).getByRole("paragraph").textContent,
        illustration: within(item).getByRole("img").getAttribute("aria-label"),
      }));
  }

  /** Return whether the element comes after the list of ways in the section, in document order. */
  static isAfterWays(section: HTMLElement, element: HTMLElement) {
    return this.comesBefore(within(section).getByRole("list"), element);
  }

  /** Return every button and link inside the section, which a visitor could click. */
  static clickableElements(section: HTMLElement) {
    return [
      ...within(section).queryAllByRole("button"),
      ...within(section).queryAllByRole("link"),
    ];
  }
}

/** Finds the contact section on the rendered page and reads the ways it offers to make contact. */
class ContactSectionQuery extends PageSectionQuery {
  /** Return the text written directly in an element, without the text of its children. */
  private static ownText(element: Element) {
    return [...element.childNodes]
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent)
      .join("")
      .trim();
  }

  /** Return the visible texts inside a link, one per element, in page order. */
  private static visibleTexts(link: HTMLElement) {
    return [link, ...link.querySelectorAll("*")]
      .map((element) => this.ownText(element))
      .filter((text) => text !== "");
  }

  /** Return each link in the section with its name, its line, where it goes and the tab it opens in, in page order. */
  static listedWays(section: HTMLElement) {
    return within(section)
      .queryAllByRole("link")
      .map((link) => {
        const [name, line, ...otherTexts] = this.visibleTexts(link);
        return {
          name,
          line,
          otherTexts,
          href: link.getAttribute("href"),
          target: link.getAttribute("target"),
        };
      });
  }

  /** Return every form inside the section, found by its role or by its element. */
  static forms(section: HTMLElement) {
    return [
      ...within(section).queryAllByRole("form"),
      ...section.querySelectorAll("form"),
    ];
  }
}

beforeEach(() => {
  BrowserFake.prefer("es-CO");
});

afterEach(() => {
  BrowserFake.reset();
  vi.unstubAllGlobals();
});

describe("S1 Introduce the system with an illustrated hero", () => {
  it("S1 shows the system name as the main heading, its description and an illustration of the bus stop", async () => {
    // Arrange
    FetchStub.connectedApi();

    // Act
    render(<App />);

    // Assert
    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: "Trayo",
      }),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Un sistema para organizar las rutas escolares y mantener informadas a las familias.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByRole("img", {
        name: "Una monitora de ruta y un niño esperan en el paradero mientras llega el bus escolar",
      }),
    ).toBeTruthy();
  });
});

describe("S2 Introduce the process section", () => {
  it('S2 shows a section titled "¿Cómo funciona nuestro proceso?" with its introduction', async () => {
    // Arrange
    FetchStub.connectedApi();

    // Act
    render(<App />);

    // Assert
    expect(
      await screen.findByRole("heading", {
        level: 2,
        name: "¿Cómo funciona nuestro proceso?",
      }),
    ).toBeTruthy();
    expect(
      screen.getByText(
        "Así acompañamos a cada estudiante, desde el colegio hasta la puerta de su casa.",
      ),
    ).toBeTruthy();
  });
});

describe("S3 Show the five process steps in order", () => {
  it.each([
    {
      number: 1,
      label: "Paso 1",
      text: "Las personas encargadas de las rutas se registran en el sistema",
      illustration: "Un grupo de tutores se registra en el sistema",
    },
    {
      number: 2,
      label: "Paso 2",
      text: "Los monitores recogen a los niños del colegio",
      illustration: "Una monitora recoge a dos niños a la salida del colegio",
    },
    {
      number: 3,
      label: "Paso 3",
      text: "El tutor llena la asistencia",
      illustration: "Un tutor marca la asistencia en una lista",
    },
    {
      number: 4,
      label: "Paso 4",
      text: "Se te manda una notificación a tu teléfono como padre",
      illustration:
        "Un padre recibe en su teléfono una notificación del bus escolar",
    },
    {
      number: 5,
      label: "Paso 5 · El tesoro",
      text: "Tu hijo llegará a casa y se te enviará una notificación cuando llegue",
      illustration: "Un niño llega a casa y su madre lo recibe",
    },
  ])(
    'S3 shows step $number labelled "$label" with its text and an illustration described as "$illustration"',
    async ({ number, label, text, illustration }) => {
      // Arrange
      FetchStub.connectedApi();

      // Act
      render(<App />);

      // Assert
      const stepList = await ProcessSectionQuery.findStepList();
      const steps = within(stepList).getAllByRole("listitem");
      expect(steps).toHaveLength(5);
      const step = steps[number - 1];
      expect(within(step).getByText(label)).toBeTruthy();
      expect(within(step).getByRole("heading", { name: text })).toBeTruthy();
      expect(
        within(step).getByRole("img", { name: illustration }),
      ).toBeTruthy();
    },
  );
});

describe("S4 Highlight the last step as the destination", () => {
  it("S4 highlights step 5 as the destination and leaves steps 1 to 4 unhighlighted", async () => {
    // Arrange
    FetchStub.connectedApi();

    // Act
    render(<App />);

    // Assert
    const stepList = await ProcessSectionQuery.findStepList();
    const steps = within(stepList).getAllByRole("listitem");
    expect(steps).toHaveLength(5);
    expect(steps[4].getAttribute("data-highlight")).toBe("destination");
    for (const step of steps.slice(0, 4)) {
      expect(step.hasAttribute("data-highlight")).toBe(false);
    }
  });
});

describe("S5 Do not show a status on the steps", () => {
  it('S5 shows no "Planificada", "En progreso" or "Disponible" status on any step', async () => {
    // Arrange
    FetchStub.connectedApi();
    const statusWords = [/Planificada/, /En progreso/, /Disponible/];

    // Act
    render(<App />);

    // Assert
    const stepList = await ProcessSectionQuery.findStepList();
    const steps = within(stepList).getAllByRole("listitem");
    expect(steps).toHaveLength(5);
    for (const step of steps) {
      for (const statusWord of statusWords) {
        expect(within(step).queryByText(statusWord)).toBeNull();
      }
    }
  });
});

describe("S6 Do not show the system status message", () => {
  it("S6 does not show a message about the API or database connection when both are connected", async () => {
    // Arrange
    FetchStub.connectedApi();
    const statusMessages = [
      /All systems connected/i,
      /Database unavailable/i,
      /API unreachable/i,
    ];

    // Act
    render(<App />);
    await screen.findByRole("heading", {
      level: 1,
      name: "Trayo",
    });
    await PendingWork.settle();

    // Assert
    for (const statusMessage of statusMessages) {
      expect(screen.queryByText(statusMessage)).toBeNull();
    }
  });
});

describe("S7 Show the overview when the API cannot be reached", () => {
  it('S7 shows the "Trayo" heading and the 5 process steps when the API cannot be reached', async () => {
    // Arrange
    FetchStub.unreachableApi();
    const stepTexts = [
      "Las personas encargadas de las rutas se registran en el sistema",
      "Los monitores recogen a los niños del colegio",
      "El tutor llena la asistencia",
      "Se te manda una notificación a tu teléfono como padre",
      "Tu hijo llegará a casa y se te enviará una notificación cuando llegue",
    ];

    // Act
    render(<App />);
    await PendingWork.settle();

    // Assert
    expect(
      screen.getByRole("heading", { level: 1, name: "Trayo" }),
    ).toBeTruthy();
    const stepList = await ProcessSectionQuery.findStepList();
    const steps = within(stepList).getAllByRole("listitem");
    expect(steps).toHaveLength(5);
    steps.forEach((step, index) => {
      expect(
        within(step).getByRole("heading", { name: stepTexts[index] }),
      ).toBeTruthy();
    });
  });
});

describe("#10 S1 Show the name Trayo on the index page", () => {
  it('#10 S1 shows "Trayo" in the main heading, the header and the footer, and "School Route System" nowhere', async () => {
    // Arrange
    FetchStub.connectedApi();

    // Act
    render(<App />);

    // Assert
    expect((await screen.findByRole("heading", { level: 1 })).textContent).toBe(
      "Trayo",
    );
    expect(screen.getByRole("banner").textContent).toContain("Trayo");
    expect(screen.getByRole("contentinfo").textContent).toContain(
      "Trayo · Transporte escolar organizado",
    );
    expect(document.body.textContent).not.toContain("School Route System");
  });
});

describe("#10 S2 Show the logo in the header", () => {
  it('#10 S2 shows exactly one image named "Logotipo de Trayo" in the header', async () => {
    // Arrange
    FetchStub.connectedApi();

    // Act
    render(<App />);

    // Assert
    const header = await screen.findByRole("banner");
    expect(
      within(header).queryAllByRole("img", { name: "Logotipo de Trayo" }),
    ).toHaveLength(1);
  });
});

describe("#12 S1 Introduce the assistant", () => {
  it("#12 S1 shows the assistant section after the process section, with its introduction and an illustration", async () => {
    // Arrange
    FetchStub.connectedApi();

    // Act
    render(<App />);

    // Assert
    const sectionHeadings = await screen.findAllByRole("heading", { level: 2 });
    expect(
      sectionHeadings.slice(0, 2).map((heading) => heading.textContent),
    ).toEqual([
      "¿Cómo funciona nuestro proceso?",
      "Pregúntale a tu asistente de rutas",
    ]);
    expect(
      screen.getByText(
        "Nuestro asistente con inteligencia artificial responde tus preguntas sobre la ruta, en tus propias palabras.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByRole("img", {
        name: "Un asistente robot sonriente responde las preguntas de un padre, una monitora y un administrador de rutas",
      }),
    ).toBeTruthy();
  });
});

describe("#12 S2 Show what the assistant can answer", () => {
  it('#12 S2 lists exactly three topics under "Puedes preguntarle por", in order, each with its example question', async () => {
    // Arrange
    FetchStub.connectedApi();

    // Act
    render(<App />);
    await PendingWork.settle();

    // Assert
    expect(AssistantTopicsQuery.listedTopics()).toEqual([
      {
        topic: "La ruta y sus paradas",
        question: "“¿A qué hora pasa la ruta por mi casa?”",
      },
      {
        topic: "Asistencia y llegada",
        question: "“¿Mi hijo ya llegó a casa?”",
      },
      {
        topic: "Quién está a cargo",
        question: "“¿Quién es la monitora de la ruta de hoy?”",
      },
    ]);
  });
});

describe("#12 S3 Show who can use the assistant", () => {
  it('#12 S3 lists exactly three kinds of people under the "¿Quién puede usarlo?" heading, in order, each with its text and illustration', async () => {
    // Arrange
    FetchStub.connectedApi();

    // Act
    render(<App />);
    await PendingWork.settle();

    // Assert
    expect(AssistantAudienceQuery.listedPeople()).toEqual([
      {
        person: "Padres y acudientes",
        scope: "Sobre la ruta de sus hijos.",
        illustration: "Un padre",
      },
      {
        person: "Administradores de rutas",
        scope: "Sobre las rutas que gestionan.",
        illustration: "Un administrador de rutas",
      },
      {
        person: "Monitores y tutores",
        scope: "Sobre la ruta en la que trabajan.",
        illustration: "Una monitora",
      },
    ]);
    expect(
      screen.getByRole("heading", { level: 3, name: "¿Quién puede usarlo?" }),
    ).toBeTruthy();
  });
});

describe("#20 S1 Introduce the attendance section", () => {
  it.each([
    {
      language: "Spanish",
      browserLanguage: "es-CO",
      sectionHeadings: [
        "¿Cómo funciona nuestro proceso?",
        "Pregúntale a tu asistente de rutas",
        "La asistencia, sin papeles perdidos",
      ],
      intro:
        "Los administradores y los monitores registran quién subió y quién bajó de la ruta, de la forma que les quede más fácil.",
    },
    {
      language: "English",
      browserLanguage: "en-US",
      sectionHeadings: [
        "How does our process work?",
        "Ask your route assistant",
        "Attendance, with no lost papers",
      ],
      intro:
        "Administrators and monitors record who got on and off the bus, in whichever way is easiest for them.",
    },
  ])(
    "#20 S1 shows the attendance heading and intro in $language after the assistant section and before the footer",
    async ({ browserLanguage, sectionHeadings, intro }) => {
      // Arrange
      BrowserFake.prefer(browserLanguage);
      FetchStub.connectedApi();

      // Act
      render(<App />);

      // Assert
      const headings = await screen.findAllByRole("heading", { level: 2 });
      expect(
        headings.slice(0, 3).map((heading) => heading.textContent),
      ).toEqual(sectionHeadings);
      const section = await AttendanceSectionQuery.findSection(
        sectionHeadings[2],
      );
      expect(within(section).getByText(intro)).toBeTruthy();
      expect(AttendanceSectionQuery.isBeforeFooter(section)).toBe(true);
    },
  );
});

describe("#20 S2 Show the two ways to record attendance", () => {
  it.each([
    {
      language: "Spanish",
      browserLanguage: "es-CO",
      heading: "La asistencia, sin papeles perdidos",
      ways: [
        {
          title: "Desde la web",
          sentence:
            "El monitor abre la lista de su ruta y marca a cada niño al recogerlo y al dejarlo en su parada.",
          illustration:
            "Un teléfono muestra la lista de la ruta con cada estudiante marcado como presente o ausente",
        },
        {
          title: "Con una foto de la lista",
          sentence:
            "¿La llenaste en papel? Tómale una foto y el sistema crea la asistencia por ti.",
          illustration:
            "Un teléfono toma una foto de una lista de asistencia en papel",
        },
      ],
    },
    {
      language: "English",
      browserLanguage: "en-US",
      heading: "Attendance, with no lost papers",
      ways: [
        {
          title: "On the web",
          sentence:
            "The monitor opens the route's list and checks off each child at pickup and at their stop.",
          illustration:
            "A phone shows the route's list, with each student marked present or absent",
        },
        {
          title: "With a photo of the list",
          sentence:
            "Filled it in on paper? Take a photo and the system creates the attendance for you.",
          illustration: "A phone takes a photo of a paper attendance list",
        },
      ],
    },
  ])(
    '#20 S2 shows "on the web" and then "with a photo of the list" in $language, each with its title, sentence and illustration',
    async ({ browserLanguage, heading, ways }) => {
      // Arrange
      BrowserFake.prefer(browserLanguage);
      FetchStub.connectedApi();

      // Act
      render(<App />);
      const section = await AttendanceSectionQuery.findSection(heading);

      // Assert
      expect(AttendanceSectionQuery.listedWays(section)).toEqual(ways);
    },
  );
});

describe("#20 S3 Present the export to Excel", () => {
  it.each([
    {
      language: "Spanish",
      browserLanguage: "es-CO",
      heading: "La asistencia, sin papeles perdidos",
      exportTitle: "Expórtala a Excel",
      exportSentence:
        "Descarga la asistencia de la ruta para enviársela al colegio cuando la necesite.",
    },
    {
      language: "English",
      browserLanguage: "en-US",
      heading: "Attendance, with no lost papers",
      exportTitle: "Export it to Excel",
      exportSentence:
        "Download the route's attendance to send it to the school whenever it asks.",
    },
  ])(
    "#20 S3 shows the export title and sentence in $language below the two ways, with no button or link in the section",
    async ({ browserLanguage, heading, exportTitle, exportSentence }) => {
      // Arrange
      BrowserFake.prefer(browserLanguage);
      FetchStub.connectedApi();

      // Act
      render(<App />);
      const section = await AttendanceSectionQuery.findSection(heading);

      // Assert
      const title = within(section).getByRole("heading", {
        level: 3,
        name: exportTitle,
      });
      const sentence = within(section).getByText(exportSentence);
      expect(AttendanceSectionQuery.isAfterWays(section, title)).toBe(true);
      expect(AttendanceSectionQuery.isAfterWays(section, sentence)).toBe(true);
      expect(AttendanceSectionQuery.clickableElements(section)).toEqual([]);
    },
  );
});

describe("#22 S1 Introduce the contact section", () => {
  it.each([
    {
      language: "Spanish",
      browserLanguage: "es-CO",
      lastSectionHeadings: [
        "La asistencia, sin papeles perdidos",
        "La última parada: hablemos",
      ],
      intro:
        "Soy Diego Murillo, quien construyó Trayo. Escoge por dónde quieres contactarme.",
      illustration:
        "Un letrero de paradero dice Última parada junto a un camino que lleva a tres paradas: correo, LinkedIn y portafolio",
    },
    {
      language: "English",
      browserLanguage: "en-US",
      lastSectionHeadings: [
        "Attendance, with no lost papers",
        "Last stop: let's talk",
      ],
      intro:
        "I'm Diego Murillo, and I built Trayo. Choose how you'd like to reach me.",
      illustration:
        "A bus stop sign reads Last stop beside a road that leads to three stops: email, LinkedIn and portfolio",
    },
  ])(
    "#22 S1 shows the contact heading, intro and illustration in $language after the attendance section and before the footer",
    async ({ browserLanguage, lastSectionHeadings, intro, illustration }) => {
      // Arrange
      BrowserFake.prefer(browserLanguage);
      FetchStub.connectedApi();

      // Act
      render(<App />);

      // Assert
      const headings = await screen.findAllByRole("heading", { level: 2 });
      expect(headings.slice(-2).map((heading) => heading.textContent)).toEqual(
        lastSectionHeadings,
      );
      const section = await PageSectionQuery.findSection(
        lastSectionHeadings[1],
      );
      expect(within(section).getByText(intro)).toBeTruthy();
      expect(
        within(section).getByRole("img", { name: illustration }),
      ).toBeTruthy();
      expect(PageSectionQuery.isBeforeFooter(section)).toBe(true);
    },
  );
});

describe("#22 S2 Offer three ways to make contact", () => {
  it.each([
    {
      language: "Spanish",
      browserLanguage: "es-CO",
      heading: "La última parada: hablemos",
      ways: [
        {
          name: "Correo",
          line: "Escríbeme un mensaje",
          otherTexts: [],
          href: "mailto:trabajo.dams@gmail.com",
          target: null,
        },
        {
          name: "LinkedIn",
          line: "Mi experiencia profesional",
          otherTexts: [],
          href: "https://www.linkedin.com/in/diego-murillo-backend/",
          target: null,
        },
        {
          name: "Portafolio",
          line: "Otros proyectos que he hecho",
          otherTexts: [],
          href: "https://diegomurillo7536.github.io/DiegoMurillo7536/",
          target: null,
        },
      ],
    },
    {
      language: "English",
      browserLanguage: "en-US",
      heading: "Last stop: let's talk",
      ways: [
        {
          name: "Email",
          line: "Send me a message",
          otherTexts: [],
          href: "mailto:trabajo.dams@gmail.com",
          target: null,
        },
        {
          name: "LinkedIn",
          line: "My professional experience",
          otherTexts: [],
          href: "https://www.linkedin.com/in/diego-murillo-backend/",
          target: null,
        },
        {
          name: "Portfolio",
          line: "Other projects I've built",
          otherTexts: [],
          href: "https://diegomurillo7536.github.io/DiegoMurillo7536/",
          target: null,
        },
      ],
    },
  ])(
    "#22 S2 shows the email, LinkedIn and portfolio links in $language, in order, each with its name and line, opening in the same tab, with no visible email address and no form",
    async ({ browserLanguage, heading, ways }) => {
      // Arrange
      BrowserFake.prefer(browserLanguage);
      FetchStub.connectedApi();

      // Act
      render(<App />);
      const section = await ContactSectionQuery.findSection(heading);

      // Assert
      expect(ContactSectionQuery.listedWays(section)).toEqual(ways);
      expect(section.textContent).not.toContain("trabajo.dams@gmail.com");
      expect(ContactSectionQuery.forms(section)).toEqual([]);
    },
  );
});
