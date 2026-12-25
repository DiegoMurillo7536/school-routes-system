import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "@/App";
import { BrowserFake } from "@/shared/tests/BrowserFake.testSupport";
import { ServerFake } from "@/routes/demo/tests/ServerFake.testSupport";

/** The link and the address of the demo, and what the route company page shows in Spanish, written out independently of the production constants. */
class ExpectedDemoPage {
  static readonly LINK = "Probar demo";
  static readonly PATH = "/demo";
  static readonly COMPANY_PATH = "/demo/company";
  static readonly HEADING = "Selecciona o registra tu empresa de rutas ficticia";
  static readonly DEFAULT_COMPANY_NAME = "Tu empresa";
  static readonly NOTICE =
    "Es una prueba: usa datos inventados, porque otros visitantes podrán verlos.";
  static readonly FIELDS = [
    "Nombre de la empresa",
    "Dirección",
    "Nombre del administrador",
    "Cargo",
  ];
  static readonly SUBMIT = "Registrar empresa";
  static readonly CONFIRMATION =
    '"Rutas del Valle" fue creada y es la empresa seleccionada para la demo.';
  static readonly REPEATED_NAME_ERROR = "Ya existe una empresa con este nombre";
  static readonly REQUIRED_ERROR = "Este campo es obligatorio";
  static readonly SAVING_ERROR =
    "No pudimos guardar la empresa. Inténtalo de nuevo.";

  /** Return the errors expected when every field has the same one, or none if it is null, by label. */
  static sameErrorOnEveryField(
    error: string | null,
  ): Record<string, string | null> {
    return Object.fromEntries(
      ExpectedDemoPage.FIELDS.map((label) => [label, error]),
    );
  }

  /** Return the accessible name of the bus painted with that company name. */
  static busName(companyName: string) {
    return `Bus escolar con el nombre "${companyName}" pintado`;
  }
}

/** What identifies the home page in Spanish and the logo that leads to it, written out independently of the production constants. */
class ExpectedHomePage {
  static readonly PATH = "/";
  static readonly HEADING = "Trayo";
  static readonly LOGO = "Logotipo de Trayo";
  static readonly WORDMARK = "Trayo";
}

/** What the whole route company page shows in English with no company name typed, in page order: the approved copy, written out independently of the production constants. */
class ExpectedEnglishDemoPage {
  static readonly COPY = {
    texts: [
      "Tray",
      "o",
      "Try demo",
      "ES",
      "EN",
      "Choose or register your fake route company",
      "This is a demo: use made-up data, because other visitors will be able to see it.",
      "Register a new one",
      "Choose an existing one",
      "Company name",
      "Address",
      "Administrator's name",
      "Role",
      "Register company",
      "Your company",
      "Trayo · Organized school transport",
    ],
    placeholders: [
      "E.g. Valley Routes",
      "E.g. 45 Oak Street",
      "E.g. Laura Gomez",
      "E.g. Coordinator",
    ],
    imageDescriptions: [
      "Trayo logo",
      'School bus with the name "Your company" painted on it',
    ],
    groupNames: ["What you want to do"],
  };
}

/** The switch between registering a company and choosing an existing one, as it reads in Spanish, written out independently of the production constants. */
class ExpectedCompanySwitch {
  static readonly NAME = "Qué quieres hacer";
  static readonly REGISTER = "Registrar una nueva";
  static readonly CHOOSE = "Elegir una existente";
  static readonly REGISTER_PRESSED = [
    { name: ExpectedCompanySwitch.REGISTER, pressed: "true" },
    { name: ExpectedCompanySwitch.CHOOSE, pressed: "false" },
  ];
  static readonly CHOOSE_PRESSED = [
    { name: ExpectedCompanySwitch.REGISTER, pressed: "false" },
    { name: ExpectedCompanySwitch.CHOOSE, pressed: "true" },
  ];
}

/** The list of existing companies as it reads in Spanish, written out independently of the production constants. */
class ExpectedCompanyList {
  static readonly NAME = "Últimas 5 empresas registradas";
  static readonly USE = "Usar esta empresa";
  static readonly CONFIRMATION =
    '"Rutas del Valle" es la empresa seleccionada para la demo.';
  static readonly NOTHING_CHOSEN_ERROR = "Elige una empresa de la lista";
}

/** What replaces the list when no company is registered yet, as it reads in Spanish, written out independently of the production constants. */
class ExpectedEmptyState {
  static readonly HEADING = "Todavía no hay empresas";
  static readonly TEXT = "Registra la primera y aparecerá aquí.";
  static readonly REGISTER = "Registrar una empresa";
  static readonly SHOWN = { heading: true, text: true, register: true };
  static readonly HIDDEN = { heading: false, text: false, register: false };
}

/** What replaces the list when the companies cannot be loaded, as it reads in Spanish, written out independently of the production constants. */
class ExpectedLoadingFailure {
  static readonly ERROR = "No pudimos cargar las empresas.";
  static readonly RETRY = "Intentar de nuevo";
  static readonly SHOWN = {
    alerts: [ExpectedLoadingFailure.ERROR],
    retry: true,
  };
  static readonly HIDDEN = { alerts: [], retry: false };
}

/** The companies the server already has, newest first as it sends them, and what the card of each one must show. */
class RegisteredCompanies {
  static readonly ANSWER = [
    {
      id: 12,
      name: "Transportes La Colina",
      address: "Carrera 7 # 80-15",
      created_at: "2026-03-14T15:20:00Z",
      administrator: { name: "Andrés Pardo", role: "Gerente" },
    },
    {
      id: 11,
      name: "Buses El Roble",
      address: "Avenida 19 # 104-62",
      created_at: "2026-03-13T14:05:00Z",
      administrator: { name: "Marta Quintero", role: "Directora" },
    },
    {
      id: 9,
      name: "Rutas del Valle",
      address: "Calle 45 # 12-30",
      created_at: "2026-03-10T21:45:00Z",
      administrator: { name: "Laura Gómez", role: "Coordinadora" },
    },
    {
      id: 8,
      name: "Escolares Andinos",
      address: "Transversal 3 # 52-08",
      created_at: "2026-02-27T16:30:00Z",
      administrator: { name: "Julián Rojas", role: "Supervisor" },
    },
    {
      id: 5,
      name: "Movilidad San José",
      address: "Diagonal 61 # 24-77",
      created_at: "2026-02-19T13:10:00Z",
      administrator: { name: "Paula Nieto", role: "Secretaria" },
    },
  ];
  static readonly DETAILS = [
    ["Transportes La Colina", "Carrera 7 # 80-15", "Andrés Pardo, Gerente"],
    ["Buses El Roble", "Avenida 19 # 104-62", "Marta Quintero, Directora"],
    ["Rutas del Valle", "Calle 45 # 12-30", "Laura Gómez, Coordinadora"],
    ["Escolares Andinos", "Transversal 3 # 52-08", "Julián Rojas, Supervisor"],
    ["Movilidad San José", "Diagonal 61 # 24-77", "Paula Nieto, Secretaria"],
  ];
  static readonly UNCHECKED_CARDS = RegisteredCompanies.DETAILS.map(
    (details) => ({ checked: false, details }),
  );

  /** Return the cards expected when only the company with that name is chosen. */
  static cardsWithOnlyChosen(companyName: string) {
    return RegisteredCompanies.DETAILS.map((details) => ({
      checked: details.includes(companyName),
      details,
    }));
  }
}

/** A visitor in Bogotá, five hours behind UTC, on the evening of December 1, when it is already December 2 in UTC; and companies whose dates come out wrong if the page uses the UTC day or counts periods of 24 hours. */
class CompaniesSeenFromBogota {
  static readonly NOW = "2026-12-02T01:30:00Z";
  static readonly TIME_ZONE = "America/Bogota";
  static readonly DATES = [
    // December 1 at 00:10 in Bogotá, but the day before the visitor's in UTC.
    { dateTime: "2026-12-01T05:10:00Z", text: "Hoy" },
    // November 30 at 23:50 in Bogotá, less than 24 hours ago.
    { dateTime: "2026-12-01T04:50:00Z", text: "Ayer" },
    // November 30 at 00:20 in Bogotá, but two days before the visitor's in UTC.
    { dateTime: "2026-11-30T05:20:00Z", text: "Ayer" },
    // November 29 at 22:00 in Bogotá, less than 48 hours ago and November 30 in UTC.
    { dateTime: "2026-11-30T03:00:00Z", text: "29 nov" },
    // October 19 at 21:00 in Bogotá, but October 20 in UTC.
    { dateTime: "2026-10-20T02:00:00Z", text: "19 oct" },
  ];
  static readonly ANSWER = RegisteredCompanies.ANSWER.map((company, index) => ({
    ...company,
    created_at: CompaniesSeenFromBogota.DATES[index].dateTime,
  }));
  static readonly DATED_CARDS = RegisteredCompanies.ANSWER.map(
    ({ name }, index) => ({
      names: [name],
      dates: [CompaniesSeenFromBogota.DATES[index]],
    }),
  );
}

/** One case of what replaces the list: the situation, how to arrange the server for it and what the visitor reads below the switch. */
interface EnglishReplacementRow {
  situation: string;
  arrangeServer: () => void;
  texts: string[];
}

/** What the task of choosing an existing company shows in English to the visitor in Bogotá, written out independently of the production constants. */
class ExpectedEnglishChoosing {
  static readonly LIST_NAME = "Last 5 registered companies";
  static readonly USE = "Use this company";
  static readonly NOTHING_CHOSEN_ERROR = "Choose a company from the list";
  static readonly CONFIRMATION =
    '"Buses El Roble" is the company selected for the demo.';
  static readonly DEFAULT_COMPANY_NAME = "Your company";
  static readonly TEXTS_ABOVE = [
    "Choose or register your fake route company",
    "This is a demo: use made-up data, because other visitors will be able to see it.",
    "Register a new one",
    "Choose an existing one",
  ];
  static readonly DATES = ["Today", "Yesterday", "Yesterday", "Nov 29", "Oct 19"];
  static readonly LIST_TEXTS = [
    ExpectedEnglishChoosing.LIST_NAME,
    ...RegisteredCompanies.DETAILS.flatMap(([name, ...others], index) => [
      name,
      ExpectedEnglishChoosing.DATES[index],
      ...others,
    ]),
    ExpectedEnglishChoosing.USE,
  ];
  static readonly REPLACEMENTS: EnglishReplacementRow[] = [
    {
      situation: "there are no companies",
      /** Make the server answer with no companies. */
      arrangeServer: () => ServerFake.answer(200, []),
      texts: [
        "There are no companies yet",
        "Register the first one and it will appear here.",
        "Register a company",
      ],
    },
    {
      situation: "the companies cannot be loaded",
      /** Make the server answer that it is unavailable. */
      arrangeServer: () => ServerFake.answer(503, {}),
      texts: ["We couldn't load the companies.", "Try again"],
    },
  ];

  /** Return the main copy expected with those texts below the switch and that company name on the bus. */
  static copy(textsBelow: string[], busCompanyName: string) {
    return {
      texts: [
        ...ExpectedEnglishChoosing.TEXTS_ABOVE,
        ...textsBelow,
        busCompanyName,
      ],
      imageDescriptions: [
        `School bus with the name "${busCompanyName}" painted on it`,
      ],
    };
  }
}

/** The company the visitor registers: what they type under each label, the request it must become and the server's answer. */
class RutasDelValle {
  static readonly TYPED = {
    "Nombre de la empresa": "Rutas del Valle",
    Dirección: "Calle 45 # 12-30",
    "Nombre del administrador": "Laura Gómez",
    Cargo: "Coordinadora",
  };
  static readonly REQUEST = {
    method: "POST",
    path: "/api/companies",
    contentType: expect.stringMatching(/^application\/json\b/),
    body: {
      name: "Rutas del Valle",
      address: "Calle 45 # 12-30",
      administrator: { name: "Laura Gómez", role: "Coordinadora" },
    },
  };
  static readonly CREATED = { id: 1, name: "Rutas del Valle" };
  static readonly ALREADY_REGISTERED = {
    detail: "A company with this name is already registered.",
  };
}

/** One case of the name on the bus: what the visitor types under each label, if anything, and the text painted. */
interface PaintedNameRow {
  situation: string;
  typed: Record<string, string>;
  painted: string;
}

/** The names that the bus shows as typed, shortened or replaced by the default one. */
class PaintedNameExample {
  static readonly ROWS: PaintedNameRow[] = [
    {
      situation: "nothing is typed yet",
      typed: {},
      painted: ExpectedDemoPage.DEFAULT_COMPANY_NAME,
    },
    {
      situation: "only spaces are typed",
      typed: { "Nombre de la empresa": "   " },
      painted: ExpectedDemoPage.DEFAULT_COMPANY_NAME,
    },
    {
      situation: "the name has exactly 24 characters",
      typed: { "Nombre de la empresa": "Rutas Escolares El Valle" },
      painted: "Rutas Escolares El Valle",
    },
    {
      situation: "the name has 25 characters",
      typed: { "Nombre de la empresa": "Rutas Escolares El Bosque" },
      painted: "Rutas Escolares El Bosq…",
    },
    {
      situation: "a longer name is cut after a space",
      typed: { "Nombre de la empresa": "Rutas Escolares Unidas del Norte" },
      painted: "Rutas Escolares Unidas…",
    },
  ];
}

/** One case of a value the form rejects: the label of its field, what is wrong with it, the value itself and the error shown. */
interface InvalidValueRow {
  field: string;
  situation: string;
  value: string;
  error: string;
}

/** The values that the form rejects, with the error each one gets. */
class InvalidValueExample {
  static readonly ROWS: InvalidValueRow[] = [
    {
      field: "Nombre de la empresa",
      situation: "left empty",
      value: "",
      error: ExpectedDemoPage.REQUIRED_ERROR,
    },
    {
      field: "Nombre de la empresa",
      situation: "of 101 characters",
      value: "a".repeat(101),
      error: "Máximo 100 caracteres",
    },
    {
      field: "Dirección",
      situation: "with only spaces",
      value: "   ",
      error: ExpectedDemoPage.REQUIRED_ERROR,
    },
    {
      field: "Dirección",
      situation: "of 201 characters",
      value: "a".repeat(201),
      error: "Máximo 200 caracteres",
    },
    {
      field: "Nombre del administrador",
      situation: "left empty",
      value: "",
      error: ExpectedDemoPage.REQUIRED_ERROR,
    },
    {
      field: "Nombre del administrador",
      situation: "of 101 characters",
      value: "a".repeat(101),
      error: "Máximo 100 caracteres",
    },
    {
      field: "Cargo",
      situation: "left empty",
      value: "",
      error: ExpectedDemoPage.REQUIRED_ERROR,
    },
    {
      field: "Cargo",
      situation: "of 101 characters",
      value: "a".repeat(101),
      error: "Máximo 100 caracteres",
    },
  ];
}

/** One case of a request that fails: what goes wrong and how to make the server fake do it. */
interface RequestFailureRow {
  situation: string;
  arrangeFailure: () => void;
}

/** The ways in which any request fails without the visitor having done anything wrong. */
class RequestFailureExample {
  static readonly ROWS: RequestFailureRow[] = [
    {
      situation: "the server answers 503",
      /** Make the server answer that it is unavailable. */
      arrangeFailure: () => ServerFake.answer(503, {}),
    },
    {
      situation: "the connection is lost",
      /** Make every request fail before it reaches the server. */
      arrangeFailure: () => ServerFake.loseConnection(),
    },
  ];
}

/** Follows the links of the site header. */
class HeaderLink {
  /** Open the given destination as a browser does after a click on a plain link, which jsdom does not do: leave the current page and start the app at the new path. */
  static follow(destination: string) {
    cleanup();
    BrowserFake.openPath(destination);
    render(<App />);
  }
}

/** Finds the link to the demo in the site header and follows it. */
class HeaderDemoLink extends HeaderLink {
  /** Return where the header's demo link leads, or null if the header has no such link. */
  static destination() {
    const link = within(screen.getByRole("banner")).queryByRole("link", {
      name: ExpectedDemoPage.LINK,
    });
    return link?.getAttribute("href") ?? null;
  }
}

/** Finds the link in the site header that holds both the logo and the product name, and follows it. */
class HeaderLogoLink extends HeaderLink {
  /** Return where the header's logo link leads, or null if no single link holds the logo image and the name. */
  static destination() {
    const link = within(screen.getByRole("banner"))
      .queryAllByRole("link")
      .find(
        (candidate) =>
          within(candidate).queryByRole("img", {
            name: ExpectedHomePage.LOGO,
          }) !== null &&
          candidate.textContent?.includes(ExpectedHomePage.WORDMARK),
      );
    return link?.getAttribute("href") ?? null;
  }
}

/** Uses the language buttons in the site header. */
class HeaderLanguage {
  /** Click the language option with that accessible name. */
  static choose(name: string) {
    fireEvent.click(
      within(screen.getByRole("banner")).getByRole("button", { name }),
    );
  }
}

/** Opens the route company page and reads what the open page shows to the visitor. */
class OpenPage {
  /** Start the app at the route company page in a browser that prefers Spanish. */
  static openCompanyPageInSpanish() {
    BrowserFake.prefer("es-CO");
    BrowserFake.openPath(ExpectedDemoPage.COMPANY_PATH);
    render(<App />);
  }

  /** Return all the copy on the page, in page order: the text written directly in each element, the placeholders, the image descriptions and the names of the groups. */
  static copy() {
    return {
      texts: [...document.body.querySelectorAll("*")]
        .map(OpenPage.ownText)
        .filter((text) => text !== ""),
      placeholders: screen
        .getAllByRole("textbox")
        .map((field) => field.getAttribute("placeholder")),
      imageDescriptions: screen
        .getAllByRole("img")
        .map((image) => image.getAttribute("aria-label")),
      groupNames: within(screen.getByRole("main"))
        .queryAllByRole("group")
        .map((group) => group.getAttribute("aria-label")),
    };
  }

  /** Return the copy that the visitor can see in the main landmark, in page order: the text written directly in each element and the image descriptions, without what is hidden. */
  static shownMainCopy() {
    const main = screen.getByRole("main");
    return {
      texts: [...main.querySelectorAll("*")]
        .filter((element) => element.closest("[hidden]") === null)
        .map(OpenPage.ownText)
        .filter((text) => text !== ""),
      imageDescriptions: within(main)
        .getAllByRole("img")
        .map((image) => image.getAttribute("aria-label")),
    };
  }

  /** Return the text written directly in an element, without the text of its children. */
  private static ownText(element: Element) {
    return [...element.childNodes]
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent)
      .join("")
      .trim();
  }

  /** Return the text of every main heading. */
  static mainHeadings() {
    return screen
      .getAllByRole("heading", { level: 1 })
      .map((heading) => heading.textContent);
  }

  /** Return the whole text announced as a status, or null if the page announces none. */
  static statusText() {
    return screen.queryByRole("status")?.textContent ?? null;
  }

  /** Return the whole text of every alert that says something, in page order. */
  static alertTexts() {
    return screen
      .queryAllByRole("alert")
      .map((alert) => alert.textContent)
      .filter((text) => text !== "");
  }
}

/** Uses the switch between registering a company and choosing an existing one. */
class CompanySwitch {
  /** Return the name and the pressed state of each button of the switch, in page order, or null if the page has no group with its name. */
  static options() {
    const group = screen.queryByRole("group", {
      name: ExpectedCompanySwitch.NAME,
    });
    return (
      group &&
      within(group)
        .getAllByRole("button")
        .map((button) => ({
          name: button.textContent,
          pressed: button.getAttribute("aria-pressed"),
        }))
    );
  }

  /** Press the button of the switch with that name. */
  static press(name: string) {
    const group = screen.getByRole("group", {
      name: ExpectedCompanySwitch.NAME,
    });
    fireEvent.click(within(group).getByRole("button", { name }));
  }
}

/** Reads what a screen reader adds to the name of an element. */
class AccessibleDescription {
  /** Return the text of the elements that aria-describedby names, or "" if there are none. */
  static of(element: HTMLElement) {
    return (element.getAttribute("aria-describedby") ?? "")
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent ?? "")
      .join(" ")
      .trim();
  }
}

/** Reads the list of existing companies and chooses one of them. */
class CompanyList {
  /** Return, for each radio of the list in page order, whether it is checked and which details of the registered companies its own label shows, whatever else the label says; or null if the page has no fieldset with the list's name. */
  static cards() {
    const group = screen.queryByRole("group", {
      name: ExpectedCompanyList.NAME,
    });
    return group instanceof HTMLFieldSetElement
      ? within(group)
          .queryAllByRole<HTMLInputElement>("radio")
          .map((radio) => ({
            checked: radio.checked,
            details: CompanyList.detailsIn(radio),
          }))
      : null;
  }

  /** Wait until the list shows the card of every registered company, in the server's order and with none chosen, and fail if it never does. */
  static async showsEveryCardUnchecked() {
    await Eventually.passes(() =>
      expect(CompanyList.cards(), "the cards of the company list").toEqual(
        RegisteredCompanies.UNCHECKED_CARDS,
      ),
    );
  }

  /** Return, for each radio on the page in page order, the names of the registered companies that its own label shows, and the text and the machine-readable value of each time element in that label. */
  static datedCards() {
    return screen.queryAllByRole<HTMLInputElement>("radio").map((radio) => {
      const details = CompanyList.detailsIn(radio);
      return {
        names: RegisteredCompanies.ANSWER.map(({ name }) => name).filter(
          (name) => details.includes(name),
        ),
        dates: [...(radio.labels ?? [])]
          .flatMap((label) => [...label.querySelectorAll("time")])
          .map((time) => ({
            dateTime: time.getAttribute("datetime"),
            text: time.textContent,
          })),
      };
    });
  }

  /** Choose the company with that name by clicking its radio. */
  static choose(companyName: string) {
    fireEvent.click(
      screen.getByRole("radio", {
        name: (label) => label.includes(companyName),
      }),
    );
  }

  /** Return the details of every company whose radio is checked, in page order. */
  static chosenDetails() {
    return screen
      .queryAllByRole<HTMLInputElement>("radio")
      .filter((radio) => radio.checked)
      .map(CompanyList.detailsIn);
  }

  /** Press the button that confirms the chosen company, which reads as in Spanish unless another name is given. */
  static confirm(buttonName = ExpectedCompanyList.USE) {
    fireEvent.click(screen.getByRole("button", { name: buttonName }));
  }

  /** Return the text that describes the whole list to a screen reader, or "" if nothing describes it. The list is named as in Spanish unless another name is given. */
  static description(listName = ExpectedCompanyList.NAME) {
    return AccessibleDescription.of(
      screen.getByRole("group", { name: listName }),
    );
  }

  /** Return the details of the company whose radio has the keyboard focus, or null if no radio has it. */
  static focusedDetails() {
    const focused = screen
      .queryAllByRole<HTMLInputElement>("radio")
      .find((radio) => radio === document.activeElement);
    return focused ? CompanyList.detailsIn(focused) : null;
  }

  /** Return the details of any registered company that the label of the radio shows. */
  private static detailsIn(radio: HTMLInputElement) {
    const text = [...(radio.labels ?? [])]
      .map((label) => label.textContent)
      .join(" ");
    return RegisteredCompanies.DETAILS.flat().filter((detail) =>
      text.includes(detail),
    );
  }
}

/** Reads and uses what the page shows instead of the list when there are no companies. */
class EmptyState {
  /** Return whether the page shows each part of the empty state: its second-level heading, its text and its button. */
  static parts() {
    return {
      heading:
        screen.queryByRole("heading", {
          level: 2,
          name: ExpectedEmptyState.HEADING,
        }) !== null,
      text: screen.queryByText(ExpectedEmptyState.TEXT) !== null,
      register:
        screen.queryByRole("button", { name: ExpectedEmptyState.REGISTER }) !==
        null,
    };
  }

  /** Press the button that leads to registering a company. */
  static register() {
    fireEvent.click(
      screen.getByRole("button", { name: ExpectedEmptyState.REGISTER }),
    );
  }
}

/** Reads and uses what the page shows instead of the list when the companies cannot be loaded. */
class LoadingFailure {
  /** Return the text of every alert on the page, and whether the page has the button to try again. */
  static parts() {
    return {
      alerts: OpenPage.alertTexts(),
      retry:
        screen.queryByRole("button", { name: ExpectedLoadingFailure.RETRY }) !==
        null,
    };
  }

  /** Press the button that asks for the companies again. */
  static retry() {
    fireEvent.click(
      screen.getByRole("button", { name: ExpectedLoadingFailure.RETRY }),
    );
  }
}

/** Uses the company form as a visitor does. */
class CompanyForm {
  /** Return the labels of the company fields that the visitor can reach now, in page order. */
  static shownFields() {
    return ExpectedDemoPage.FIELDS.filter(
      (name) => screen.queryByRole("textbox", { name }) !== null,
    );
  }

  /** Type each value in the field with that label. */
  static fillIn(valuesByLabel: Record<string, string>) {
    Object.entries(valuesByLabel).forEach(([label, value]) =>
      fireEvent.change(screen.getByLabelText(label), { target: { value } }),
    );
  }

  /** Return the value that each field with one of those labels holds now, by label. */
  static valuesOf(labels: string[]) {
    return Object.fromEntries(
      labels.map((label) => [
        label,
        screen.getByLabelText<HTMLInputElement>(label).value,
      ]),
    );
  }

  /** Return the error of each field with one of those labels, by label: the text that describes the field to a screen reader if it is marked as invalid ("" if nothing describes it), or null if it is not marked. */
  static errorsOf(labels: string[]): Record<string, string | null> {
    return Object.fromEntries(
      labels.map((label) => {
        const field = screen.getByLabelText(label);
        const isInvalid = field.getAttribute("aria-invalid") === "true";
        return [label, isInvalid ? AccessibleDescription.of(field) : null];
      }),
    );
  }

  /** Return which of those labels names the field with the keyboard focus, or null if none does. */
  static focusedLabel(labels: string[]) {
    return (
      labels.find(
        (label) => screen.getByLabelText(label) === document.activeElement,
      ) ?? null
    );
  }

  /** Press the button that registers the company. */
  static submit() {
    fireEvent.click(
      screen.getByRole("button", { name: ExpectedDemoPage.SUBMIT }),
    );
  }
}

/** Reads the bus that previews the company name. */
class PreviewBus {
  /** Check that the page has a bus announced with that company name, and return every text drawn inside it. */
  static textsPaintedFor(companyName: string) {
    const name = ExpectedDemoPage.busName(companyName);
    const bus = screen.queryByRole("img", { name });
    expect(bus, `the image named '${name}'`).not.toBeNull();
    return Array.from(
      bus?.querySelectorAll("text") ?? [],
      (text) => text.textContent,
    );
  }
}

/** Waits for what the page does after the server is involved. */
class Eventually {
  /** Retry the check until it passes; if it never does, fail with the check's own assertion error instead of a page dump. */
  static async passes(check: () => void | Promise<void>) {
    await waitFor(check, { onTimeout: (error) => error });
  }
}

afterEach(() => {
  ServerFake.reset();
  BrowserFake.reset();
});

describe("#27 S1 Open the demo page from the header", () => {
  it('#27 S1 opens the company form with the made-up data notice at "/demo" from the "Probar demo" link in the header', () => {
    // Arrange
    BrowserFake.prefer("es-CO");
    render(<App />);
    expect(HeaderDemoLink.destination()).toBe(ExpectedDemoPage.PATH);

    // Act
    HeaderDemoLink.follow(ExpectedDemoPage.PATH);

    // Assert
    expect(OpenPage.mainHeadings()).toEqual([ExpectedDemoPage.HEADING]);
    expect(screen.getByText(ExpectedDemoPage.NOTICE)).toBeTruthy();
    ExpectedDemoPage.FIELDS.forEach((name) =>
      expect(screen.getByRole("textbox", { name })).toBeTruthy(),
    );
    expect(
      screen.getByRole("button", { name: ExpectedDemoPage.SUBMIT }),
    ).toBeTruthy();
  });
});

describe("#27 S2 Register a company with its administrator", () => {
  it("#27 S2.2 sends the company to the server and replaces the form with the confirmation that it was created and selected", async () => {
    // Arrange
    ServerFake.answer(201, RutasDelValle.CREATED);
    OpenPage.openCompanyPageInSpanish();
    CompanyForm.fillIn(RutasDelValle.TYPED);

    // Act
    CompanyForm.submit();

    // Assert
    await Eventually.passes(async () =>
      expect(await ServerFake.receivedRequests()).toEqual([
        RutasDelValle.REQUEST,
      ]),
    );
    await Eventually.passes(() =>
      expect(OpenPage.statusText()).toBe(ExpectedDemoPage.CONFIRMATION),
    );
    expect(screen.queryAllByRole("textbox")).toEqual([]);
    expect(
      screen.queryByRole("button", { name: ExpectedDemoPage.SUBMIT }),
    ).toBeNull();
  });
});

describe("#27 S3 Preview the company name on the bus", () => {
  it("#27 S3.1 paints the company name on the bus as the visitor writes it, before anything is sent", async () => {
    // Arrange
    const [nameField] = ExpectedDemoPage.FIELDS;
    const firstName = "Rutas del Valle";
    const secondName = "Trans Andes";
    ServerFake.answer(201, RutasDelValle.CREATED);
    OpenPage.openCompanyPageInSpanish();

    // Act
    CompanyForm.fillIn({ [nameField]: firstName });
    const firstTexts = PreviewBus.textsPaintedFor(firstName);
    CompanyForm.fillIn({ [nameField]: secondName });
    const secondTexts = PreviewBus.textsPaintedFor(secondName);

    // Assert
    expect(firstTexts).toContain(firstName);
    expect(secondTexts).toContain(secondName);
    expect(secondTexts).not.toContain(firstName);
    expect(await ServerFake.receivedRequests()).toEqual([]);
  });

  it.each(PaintedNameExample.ROWS)(
    '#27 S3.2 paints "$painted" on the bus when $situation, and leaves the field as typed',
    ({ typed, painted }) => {
      // Arrange
      OpenPage.openCompanyPageInSpanish();

      // Act
      CompanyForm.fillIn(typed);

      // Assert
      expect(PreviewBus.textsPaintedFor(painted)).toEqual([painted]);
      expect(CompanyForm.valuesOf(Object.keys(typed))).toEqual(typed);
    },
  );
});

describe("#27 S4 Show the demo page in English", () => {
  it("#27 S4 changes every text, placeholder and image description from Spanish to English, and keeps what the visitor typed", () => {
    // Arrange
    const typedAddress = "Calle 45 # 12-30";
    OpenPage.openCompanyPageInSpanish();
    expect(OpenPage.mainHeadings()).toEqual([ExpectedDemoPage.HEADING]);
    CompanyForm.fillIn({ Dirección: typedAddress });

    // Act
    HeaderLanguage.choose("English");

    // Assert
    expect(OpenPage.copy()).toEqual(ExpectedEnglishDemoPage.COPY);
    expect(CompanyForm.valuesOf(["Address"])).toEqual({
      Address: typedAddress,
    });
  });
});

describe("#27 S5 Reject a company name that is already registered", () => {
  it("#27 S5.2 shows the repeated name error on the company name, moves the focus there and keeps everything the visitor typed", async () => {
    // Arrange
    const [nameField] = ExpectedDemoPage.FIELDS;
    ServerFake.answer(409, RutasDelValle.ALREADY_REGISTERED);
    OpenPage.openCompanyPageInSpanish();
    CompanyForm.fillIn(RutasDelValle.TYPED);

    // Act
    CompanyForm.submit();

    // Assert
    await Eventually.passes(() =>
      expect(CompanyForm.errorsOf(ExpectedDemoPage.FIELDS)).toEqual({
        ...ExpectedDemoPage.sameErrorOnEveryField(null),
        [nameField]: ExpectedDemoPage.REPEATED_NAME_ERROR,
      }),
    );
    await Eventually.passes(() =>
      expect(CompanyForm.focusedLabel(ExpectedDemoPage.FIELDS)).toBe(nameField),
    );
    expect(OpenPage.statusText() ?? "").toBe("");
    expect(CompanyForm.valuesOf(ExpectedDemoPage.FIELDS)).toEqual(
      RutasDelValle.TYPED,
    );
  });
});

describe("#27 S6 Reject invalid company data", () => {
  it.each(InvalidValueExample.ROWS)(
    '#27 S6.2 shows "$error" only on "$field" $situation, moves the focus there, sends nothing and keeps what the visitor typed',
    async ({ field, value, error }) => {
      // Arrange
      const typed = { ...RutasDelValle.TYPED, [field]: value };
      ServerFake.answer(422, {});
      OpenPage.openCompanyPageInSpanish();
      CompanyForm.fillIn(typed);

      // Act
      CompanyForm.submit();

      // Assert
      await Eventually.passes(() =>
        expect(CompanyForm.errorsOf(ExpectedDemoPage.FIELDS)).toEqual({
          ...ExpectedDemoPage.sameErrorOnEveryField(null),
          [field]: error,
        }),
      );
      await Eventually.passes(() =>
        expect(CompanyForm.focusedLabel(ExpectedDemoPage.FIELDS)).toBe(field),
      );
      expect(await ServerFake.receivedRequests()).toEqual([]);
      expect(CompanyForm.valuesOf(ExpectedDemoPage.FIELDS)).toEqual(typed);
    },
  );

  it("#27 S6.2 shows the required error on every field of an empty form, moves the focus to the first one, and removes only the error of the field that is filled in", async () => {
    // Arrange
    const [firstField] = ExpectedDemoPage.FIELDS;
    const everyFieldRequired = ExpectedDemoPage.sameErrorOnEveryField(
      ExpectedDemoPage.REQUIRED_ERROR,
    );
    ServerFake.answer(422, {});
    OpenPage.openCompanyPageInSpanish();

    // Act
    CompanyForm.submit();

    // Assert
    await Eventually.passes(() =>
      expect(CompanyForm.errorsOf(ExpectedDemoPage.FIELDS)).toEqual(
        everyFieldRequired,
      ),
    );
    await Eventually.passes(() =>
      expect(CompanyForm.focusedLabel(ExpectedDemoPage.FIELDS)).toBe(
        firstField,
      ),
    );

    // Act
    CompanyForm.fillIn({ Dirección: RutasDelValle.TYPED.Dirección });

    // Assert
    await Eventually.passes(() =>
      expect(CompanyForm.errorsOf(ExpectedDemoPage.FIELDS)).toEqual({
        ...everyFieldRequired,
        Dirección: null,
      }),
    );
  });
});

describe("#27 S7 Keep the visitor's data when saving fails", () => {
  it.each(RequestFailureExample.ROWS)(
    "#27 S7.2 tells the visitor to try again when $situation, blames no field and keeps everything the visitor typed",
    async ({ arrangeFailure }) => {
      // Arrange
      arrangeFailure();
      OpenPage.openCompanyPageInSpanish();
      CompanyForm.fillIn(RutasDelValle.TYPED);

      // Act
      CompanyForm.submit();

      // Assert
      await Eventually.passes(() =>
        expect(OpenPage.alertTexts()).toEqual([ExpectedDemoPage.SAVING_ERROR]),
      );
      expect(OpenPage.statusText() ?? "").toBe("");
      expect(CompanyForm.errorsOf(ExpectedDemoPage.FIELDS)).toEqual(
        ExpectedDemoPage.sameErrorOnEveryField(null),
      );
      expect(CompanyForm.valuesOf(ExpectedDemoPage.FIELDS)).toEqual(
        RutasDelValle.TYPED,
      );
    },
  );

  it("#27 S7.2 sends the same data when the visitor tries again without retyping, and replaces the alert with the confirmation", async () => {
    // Arrange
    ServerFake.answer(503, {});
    OpenPage.openCompanyPageInSpanish();
    CompanyForm.fillIn(RutasDelValle.TYPED);
    CompanyForm.submit();
    await Eventually.passes(() =>
      expect(OpenPage.alertTexts()).toEqual([ExpectedDemoPage.SAVING_ERROR]),
    );
    ServerFake.answer(201, RutasDelValle.CREATED);

    // Act
    CompanyForm.submit();

    // Assert
    await Eventually.passes(() =>
      expect(OpenPage.statusText()).toBe(ExpectedDemoPage.CONFIRMATION),
    );
    expect(OpenPage.alertTexts()).toEqual([]);
    expect(await ServerFake.receivedRequests()).toEqual([
      RutasDelValle.REQUEST,
      RutasDelValle.REQUEST,
    ]);
  });
});

describe("#29 S1 Go back to the home page from the demo", () => {
  it('#29 S1 opens the home page at "/" from the link in the header that holds the Trayo logo and name', () => {
    // Arrange
    OpenPage.openCompanyPageInSpanish();
    expect(OpenPage.mainHeadings()).toEqual([ExpectedDemoPage.HEADING]);
    expect(
      HeaderLogoLink.destination(),
      "where the header link with the logo and the name leads",
    ).toBe(ExpectedHomePage.PATH);

    // Act
    HeaderLogoLink.follow(ExpectedHomePage.PATH);

    // Assert
    expect(window.location.pathname).toBe(ExpectedHomePage.PATH);
    expect(OpenPage.mainHeadings()).toEqual([ExpectedHomePage.HEADING]);
  });
});

describe("#31 S1 Start with registering a company", () => {
  it('#31 S1 starts with "Registrar una nueva" pressed and the form shown, hides the form while "Elegir una existente" is pressed, and brings it back with what the visitor typed', () => {
    // Arrange
    ServerFake.answer(200, []);

    // Act
    OpenPage.openCompanyPageInSpanish();

    // Assert
    expect({
      headings: OpenPage.mainHeadings(),
      options: CompanySwitch.options(),
      fields: CompanyForm.shownFields(),
    }).toEqual({
      headings: [ExpectedDemoPage.HEADING],
      options: ExpectedCompanySwitch.REGISTER_PRESSED,
      fields: ExpectedDemoPage.FIELDS,
    });

    // Act
    CompanyForm.fillIn(RutasDelValle.TYPED);
    CompanySwitch.press(ExpectedCompanySwitch.CHOOSE);

    // Assert
    expect(CompanySwitch.options()).toEqual(
      ExpectedCompanySwitch.CHOOSE_PRESSED,
    );
    expect(CompanyForm.shownFields()).toEqual([]);
    expect(
      screen.queryByRole("button", { name: ExpectedDemoPage.SUBMIT }),
    ).toBeNull();

    // Act
    CompanySwitch.press(ExpectedCompanySwitch.REGISTER);

    // Assert
    expect(CompanySwitch.options()).toEqual(
      ExpectedCompanySwitch.REGISTER_PRESSED,
    );
    expect(CompanyForm.shownFields()).toEqual(ExpectedDemoPage.FIELDS);
    expect(CompanyForm.valuesOf(ExpectedDemoPage.FIELDS)).toEqual(
      RutasDelValle.TYPED,
    );
  });
});

describe("#31 S2 List the newest companies", () => {
  it('#31 S2.2 asks the server for the companies once "Elegir una existente" is pressed, and lists them in its order with their details and none chosen', async () => {
    // Arrange
    ServerFake.answer(200, RegisteredCompanies.ANSWER);
    OpenPage.openCompanyPageInSpanish();
    expect(await ServerFake.receivedRequests()).toEqual([]);

    // Act
    CompanySwitch.press(ExpectedCompanySwitch.CHOOSE);

    // Assert
    await CompanyList.showsEveryCardUnchecked();
    expect(
      screen.queryByRole("button", { name: ExpectedCompanyList.USE }),
      `the button '${ExpectedCompanyList.USE}'`,
    ).not.toBeNull();
    expect(await ServerFake.receivedRequests()).toEqual([
      expect.objectContaining({ method: "GET", path: "/api/companies" }),
    ]);
  });

  it('#31 S2.3 shows in each card when its company was registered, as "Hoy", "Ayer" or a short date by the calendar of the visitor\'s time zone', async () => {
    // Arrange
    BrowserFake.stopClock(
      CompaniesSeenFromBogota.NOW,
      CompaniesSeenFromBogota.TIME_ZONE,
    );
    ServerFake.answer(200, CompaniesSeenFromBogota.ANSWER);
    OpenPage.openCompanyPageInSpanish();

    // Act
    CompanySwitch.press(ExpectedCompanySwitch.CHOOSE);

    // Assert
    await Eventually.passes(() =>
      expect(CompanyList.datedCards(), "the dates of the cards").toEqual(
        CompaniesSeenFromBogota.DATED_CARDS,
      ),
    );
  });
});

describe("#31 S3 Show the chosen company on the bus", () => {
  it('#31 S3 paints "Tu empresa" on the bus until the visitor chooses a company, then the chosen one, and the typed name again on "Registrar una nueva"', async () => {
    // Arrange
    const [nameField] = ExpectedDemoPage.FIELDS;
    const typedName = "Trans Andes";
    const firstChoice = "Rutas del Valle";
    const secondChoice = "Buses El Roble";
    ServerFake.answer(200, RegisteredCompanies.ANSWER);
    OpenPage.openCompanyPageInSpanish();
    CompanyForm.fillIn({ [nameField]: typedName });

    // Act
    CompanySwitch.press(ExpectedCompanySwitch.CHOOSE);

    // Assert
    await CompanyList.showsEveryCardUnchecked();
    expect(
      PreviewBus.textsPaintedFor(ExpectedDemoPage.DEFAULT_COMPANY_NAME),
    ).toEqual([ExpectedDemoPage.DEFAULT_COMPANY_NAME]);

    // Act
    CompanyList.choose(firstChoice);

    // Assert
    expect(PreviewBus.textsPaintedFor(firstChoice)).toEqual([firstChoice]);
    expect(CompanyList.cards()).toEqual(
      RegisteredCompanies.cardsWithOnlyChosen(firstChoice),
    );

    // Act
    CompanyList.choose(secondChoice);

    // Assert
    expect(PreviewBus.textsPaintedFor(secondChoice)).toEqual([secondChoice]);
    expect(CompanyList.cards()).toEqual(
      RegisteredCompanies.cardsWithOnlyChosen(secondChoice),
    );

    // Act
    CompanySwitch.press(ExpectedCompanySwitch.REGISTER);

    // Assert
    expect(PreviewBus.textsPaintedFor(typedName)).toEqual([typedName]);
  });
});

describe("#31 S4 Use the chosen company", () => {
  it('#31 S4 replaces the switch and the list with the confirmation that the chosen company is selected, keeps its name on the bus and sends nothing else to the server', async () => {
    // Arrange
    const chosenName = "Rutas del Valle";
    ServerFake.answer(200, RegisteredCompanies.ANSWER);
    OpenPage.openCompanyPageInSpanish();
    CompanySwitch.press(ExpectedCompanySwitch.CHOOSE);
    await CompanyList.showsEveryCardUnchecked();
    CompanyList.choose(chosenName);

    // Act
    CompanyList.confirm();

    // Assert
    await Eventually.passes(() =>
      expect(OpenPage.statusText(), "the confirmation").toBe(
        ExpectedCompanyList.CONFIRMATION,
      ),
    );
    expect(CompanySwitch.options()).toBeNull();
    expect(CompanyList.cards()).toBeNull();
    expect(
      screen.queryByRole("button", { name: ExpectedCompanyList.USE }),
    ).toBeNull();
    expect(PreviewBus.textsPaintedFor(chosenName)).toEqual([chosenName]);
    expect(await ServerFake.receivedRequests()).toEqual([
      expect.objectContaining({ method: "GET", path: "/api/companies" }),
    ]);
  });
});

describe("#31 S5 Ask for a choice before continuing", () => {
  it("#31 S5 asks for a company when the visitor confirms after switching tasks cleared their choice, moves the focus to the first one, selects none, and removes the error once they choose", async () => {
    // Arrange
    const chosenName = "Rutas del Valle";
    const [firstDetails] = RegisteredCompanies.DETAILS;
    ServerFake.answer(200, RegisteredCompanies.ANSWER);
    OpenPage.openCompanyPageInSpanish();
    CompanySwitch.press(ExpectedCompanySwitch.CHOOSE);
    await CompanyList.showsEveryCardUnchecked();
    CompanyList.choose(chosenName);
    CompanySwitch.press(ExpectedCompanySwitch.REGISTER);
    CompanySwitch.press(ExpectedCompanySwitch.CHOOSE);
    await CompanyList.showsEveryCardUnchecked();
    expect(
      PreviewBus.textsPaintedFor(ExpectedDemoPage.DEFAULT_COMPANY_NAME),
    ).toEqual([ExpectedDemoPage.DEFAULT_COMPANY_NAME]);

    // Act
    CompanyList.confirm();

    // Assert
    await Eventually.passes(() =>
      expect(CompanyList.description(), "the error of the company list").toBe(
        ExpectedCompanyList.NOTHING_CHOSEN_ERROR,
      ),
    );
    await Eventually.passes(() =>
      expect(CompanyList.focusedDetails(), "the focused company").toEqual(
        firstDetails,
      ),
    );
    expect(OpenPage.statusText() ?? "").toBe("");
    expect(CompanySwitch.options()).toEqual(
      ExpectedCompanySwitch.CHOOSE_PRESSED,
    );
    expect(CompanyList.cards()).toEqual(RegisteredCompanies.UNCHECKED_CARDS);

    // Act
    CompanyList.choose(chosenName);

    // Assert
    await Eventually.passes(() =>
      expect(
        screen.queryByText(ExpectedCompanyList.NOTHING_CHOSEN_ERROR),
      ).toBeNull(),
    );
    expect(CompanyList.description()).toBe("");
    expect(CompanyList.cards()).toEqual(
      RegisteredCompanies.cardsWithOnlyChosen(chosenName),
    );
  });
});

describe("#31 S6 Offer to register the first company", () => {
  it('#31 S6 says that there are no companies instead of showing a list, and "Registrar una empresa" opens the form with the focus on its first field', async () => {
    // Arrange
    const [firstField] = ExpectedDemoPage.FIELDS;
    ServerFake.answer(200, []);
    OpenPage.openCompanyPageInSpanish();

    // Act
    CompanySwitch.press(ExpectedCompanySwitch.CHOOSE);

    // Assert
    await Eventually.passes(() =>
      expect(EmptyState.parts(), "the parts of the empty state").toEqual(
        ExpectedEmptyState.SHOWN,
      ),
    );
    expect(CompanyList.cards()).toBeNull();
    expect(
      screen.queryByRole("button", { name: ExpectedCompanyList.USE }),
    ).toBeNull();

    // Act
    EmptyState.register();

    // Assert
    expect(CompanySwitch.options()).toEqual(
      ExpectedCompanySwitch.REGISTER_PRESSED,
    );
    expect(CompanyForm.shownFields()).toEqual(ExpectedDemoPage.FIELDS);
    expect(EmptyState.parts()).toEqual(ExpectedEmptyState.HIDDEN);
    await Eventually.passes(() =>
      expect(
        CompanyForm.focusedLabel(ExpectedDemoPage.FIELDS),
        "the focused field",
      ).toBe(firstField),
    );
  });
});

describe("#31 S7 Try again when the companies cannot be loaded", () => {
  it.each(RequestFailureExample.ROWS)(
    '#31 S7.2 shows only the error and "Intentar de nuevo" when $situation, and trying again lists the companies with the focus on the first one and none chosen',
    async ({ arrangeFailure }) => {
      // Arrange
      const [firstDetails] = RegisteredCompanies.DETAILS;
      const listRequest = expect.objectContaining({
        method: "GET",
        path: "/api/companies",
      });
      arrangeFailure();
      OpenPage.openCompanyPageInSpanish();

      // Act
      CompanySwitch.press(ExpectedCompanySwitch.CHOOSE);

      // Assert
      await Eventually.passes(() =>
        expect(LoadingFailure.parts(), "the loading failure").toEqual(
          ExpectedLoadingFailure.SHOWN,
        ),
      );
      expect(CompanyList.cards()).toBeNull();
      expect(EmptyState.parts()).toEqual(ExpectedEmptyState.HIDDEN);
      expect(
        screen.queryByRole("button", { name: ExpectedCompanyList.USE }),
      ).toBeNull();
      expect(await ServerFake.receivedRequests()).toEqual([listRequest]);

      // Arrange
      ServerFake.answer(200, RegisteredCompanies.ANSWER);

      // Act
      LoadingFailure.retry();

      // Assert
      await CompanyList.showsEveryCardUnchecked();
      expect(LoadingFailure.parts()).toEqual(ExpectedLoadingFailure.HIDDEN);
      await Eventually.passes(() =>
        expect(CompanyList.focusedDetails(), "the focused company").toEqual(
          firstDetails,
        ),
      );
      expect(CompanyList.cards()).toEqual(RegisteredCompanies.UNCHECKED_CARDS);
      expect(await ServerFake.receivedRequests()).toEqual([
        listRequest,
        listRequest,
      ]);
    },
  );
});

describe("#31 S8 Choose a company in English", () => {
  it("#31 S8 changes the list and its dates from Spanish to English, keeps the choice without asking the server again, and confirms it in English", async () => {
    // Arrange
    const chosenName = "Buses El Roble";
    const [, chosenDetails] = RegisteredCompanies.DETAILS;
    BrowserFake.stopClock(
      CompaniesSeenFromBogota.NOW,
      CompaniesSeenFromBogota.TIME_ZONE,
    );
    ServerFake.answer(200, CompaniesSeenFromBogota.ANSWER);
    OpenPage.openCompanyPageInSpanish();
    CompanySwitch.press(ExpectedCompanySwitch.CHOOSE);
    await CompanyList.showsEveryCardUnchecked();
    CompanyList.choose(chosenName);

    // Act
    HeaderLanguage.choose("English");

    // Assert
    expect(OpenPage.shownMainCopy()).toEqual(
      ExpectedEnglishChoosing.copy(
        ExpectedEnglishChoosing.LIST_TEXTS,
        chosenName,
      ),
    );
    expect(CompanyList.chosenDetails()).toEqual([chosenDetails]);
    expect(await ServerFake.receivedRequests()).toEqual([
      expect.objectContaining({ method: "GET", path: "/api/companies" }),
    ]);

    // Act
    CompanyList.confirm(ExpectedEnglishChoosing.USE);

    // Assert
    await Eventually.passes(() =>
      expect(OpenPage.statusText(), "the confirmation").toBe(
        ExpectedEnglishChoosing.CONFIRMATION,
      ),
    );
  });

  it("#31 S8 asks in English for a company when the visitor confirms with none chosen, with the default name in English on the bus", async () => {
    // Arrange
    ServerFake.answer(200, RegisteredCompanies.ANSWER);
    OpenPage.openCompanyPageInSpanish();
    CompanySwitch.press(ExpectedCompanySwitch.CHOOSE);
    await CompanyList.showsEveryCardUnchecked();
    HeaderLanguage.choose("English");

    // Act
    CompanyList.confirm(ExpectedEnglishChoosing.USE);

    // Assert
    await Eventually.passes(() =>
      expect(
        CompanyList.description(ExpectedEnglishChoosing.LIST_NAME),
        "the error of the company list",
      ).toBe(ExpectedEnglishChoosing.NOTHING_CHOSEN_ERROR),
    );
    expect(OpenPage.shownMainCopy()).toMatchObject({
      texts: expect.arrayContaining([
        ExpectedEnglishChoosing.DEFAULT_COMPANY_NAME,
      ]),
      imageDescriptions: [
        'School bus with the name "Your company" painted on it',
      ],
    });
  });

  it.each(ExpectedEnglishChoosing.REPLACEMENTS)(
    "#31 S8 says in English that $situation, and offers what to do in English",
    async ({ arrangeServer, texts }) => {
      // Arrange
      arrangeServer();
      OpenPage.openCompanyPageInSpanish();
      CompanySwitch.press(ExpectedCompanySwitch.CHOOSE);

      // Act
      HeaderLanguage.choose("English");

      // Assert
      await Eventually.passes(() =>
        expect(OpenPage.shownMainCopy()).toEqual(
          ExpectedEnglishChoosing.copy(
            texts,
            ExpectedEnglishChoosing.DEFAULT_COMPANY_NAME,
          ),
        ),
      );
    },
  );
});
