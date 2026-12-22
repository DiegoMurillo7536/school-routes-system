import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "./App";
import { BrowserFake } from "./BrowserFake.testSupport";
import { ServerFake } from "./ServerFake.testSupport";

/** What the demo page shows in Spanish, written out independently of the production constants. */
class ExpectedDemoPage {
  static readonly LINK = "Probar demo";
  static readonly PATH = "/demo";
  static readonly HEADING = "Registra tu empresa de rutas ficticia";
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

  /** Return the accessible name of the bus painted with that company name. */
  static busName(companyName: string) {
    return `Bus escolar con el nombre "${companyName}" pintado`;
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
      painted: "Tu empresa",
    },
    {
      situation: "only spaces are typed",
      typed: { "Nombre de la empresa": "   " },
      painted: "Tu empresa",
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

/** Finds the link to the demo in the site header and follows it. */
class HeaderDemoLink {
  /** Return where the header's demo link leads, or null if the header has no such link. */
  static destination() {
    const link = within(screen.getByRole("banner")).queryByRole("link", {
      name: ExpectedDemoPage.LINK,
    });
    return link?.getAttribute("href") ?? null;
  }

  /** Open the given destination as a browser does after a click on a plain link, which jsdom does not do: leave the current page and start the app at the new path. */
  static follow(destination: string) {
    cleanup();
    BrowserFake.openPath(destination);
    render(<App />);
  }
}

/** Reads what the open page shows to the visitor. */
class OpenPage {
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
}

/** Uses the company form as a visitor does. */
class CompanyForm {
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
    BrowserFake.prefer("es-CO");
    BrowserFake.openPath(ExpectedDemoPage.PATH);
    ServerFake.answer(201, RutasDelValle.CREATED);
    render(<App />);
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
    BrowserFake.prefer("es-CO");
    BrowserFake.openPath(ExpectedDemoPage.PATH);
    ServerFake.answer(201, RutasDelValle.CREATED);
    render(<App />);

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
      BrowserFake.prefer("es-CO");
      BrowserFake.openPath(ExpectedDemoPage.PATH);
      render(<App />);

      // Act
      CompanyForm.fillIn(typed);

      // Assert
      expect(PreviewBus.textsPaintedFor(painted)).toEqual([painted]);
      expect(CompanyForm.valuesOf(Object.keys(typed))).toEqual(typed);
    },
  );
});
