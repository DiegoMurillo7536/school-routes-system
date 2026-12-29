import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "@/App";
import { AccessibleDescription } from "@/routes/demo/tests/AccessibleDescription.testSupport";
import { RutaFeliz } from "@/routes/demo/tests/CompanyRegistrations.testSupport";
import {
  ColegioMarAzul,
  EstimatedText,
  ExpectedBusNames,
  ExpectedCompanyAddition,
  ExpectedNoBuses,
  ExpectedSchoolCreation,
  ExpectedSchoolDrawing,
  ExpectedSchoolPage,
  InvalidSchoolName,
  LongNamedCompany,
} from "@/routes/demo/tests/ExpectedSchool.testSupport";
import { ExpectedChoicePage } from "@/routes/demo/tests/ExpectedSimulation.testSupport";
import {
  CompaniesWithBuses,
  RegisteredCompanies,
} from "@/routes/demo/tests/RegisteredCompanies.testSupport";
import { ServerFake } from "@/routes/demo/tests/ServerFake.testSupport";
import { BrowserFake } from "@/shared/tests/BrowserFake.testSupport";

/** Opens the school simulation, uses it as a visitor does and reads what it shows. */
class SchoolPage {
  /** Open the site at that address in a browser that prefers that language. */
  static openAt(path: string, language: string) {
    BrowserFake.prefer(language);
    BrowserFake.openPath(path);
    render(<App />);
  }

  /** Click the link with that name in the main part and let the page change finish. */
  static async followLink(name: string) {
    fireEvent.click(
      within(screen.getByRole("main")).getByRole("link", { name }),
    );
    await SchoolPage.settle();
  }

  /** Let the page change or the loading in progress finish. */
  static async settle() {
    await act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));
  }

  /** Return the address, the title and how many text fields have that label. */
  static shown(nameField: string) {
    return {
      path: window.location.pathname,
      title: screen.getByRole("heading", { level: 1 }).textContent,
      nameFields: screen.queryAllByRole("textbox", { name: nameField }).length,
    };
  }

  /** Type that text in the field with that label. */
  static type(label: string, text: string) {
    fireEvent.change(screen.getByRole("textbox", { name: label }), {
      target: { value: text },
    });
  }

  /** Open the simulation, name the school and wait for the cards of the second step. The page reads as in Spanish unless another language and its texts are given. */
  static async openCompaniesStep(
    language = "es",
    expected = ExpectedSchoolCreation.SPANISH,
  ) {
    SchoolPage.goToCompaniesStep(language, expected);
    await SchoolPage.checklist();
  }

  /** Open the simulation in that language, name the school and go to the second step, without waiting for its cards. */
  static goToCompaniesStep(
    language: string,
    { nameField, next }: { nameField: string; next: string },
  ) {
    SchoolPage.openAt(ExpectedSchoolPage.PATH, language);
    SchoolPage.type(nameField, ColegioMarAzul.NAME);
    SchoolPage.press(next);
  }

  /** Press the button with that name. */
  static press(name: string) {
    fireEvent.click(screen.getByRole("button", { name }));
  }

  /** Return the names of the buttons of the main part that the visitor can use now, in alphabetical order. */
  static buttons() {
    return within(screen.getByRole("main"))
      .queryAllByRole("button")
      .map((button) => button.textContent)
      .sort();
  }

  /** Wait for the checklist and return the label of each of its checkboxes and whether it is marked, in page order. */
  static async checklist() {
    const checkboxes =
      await screen.findAllByRole<HTMLInputElement>("checkbox");
    return checkboxes.map((checkbox) => ({
      label: checkbox.labels?.[0]?.textContent,
      marked: checkbox.checked,
    }));
  }

  /** Return everything the checklist says, with its question. */
  static checklistText() {
    return within(screen.getByRole("main")).getByRole("group").textContent;
  }

  /** Return the text that describes the whole checklist to a screen reader, or "" if nothing describes it. */
  static checklistDescription() {
    return AccessibleDescription.of(
      within(screen.getByRole("main")).getByRole("group"),
    );
  }

  /** Return what the visitor finds in the step they are on: each text field they can reach with that label, with the text that describes it to a screen reader if it is marked as invalid (or null if it is not) and whether it has the keyboard focus, and how many companies they can mark. */
  static currentStep(nameField: string) {
    return {
      nameFields: screen
        .queryAllByRole("textbox", { name: nameField })
        .map((field) => ({
          error:
            field.getAttribute("aria-invalid") === "true"
              ? AccessibleDescription.of(field)
              : null,
          focused: field === document.activeElement,
        })),
      companies: screen.queryAllByRole("checkbox").length,
    };
  }

  /** Return the text written in the field with that label. */
  static valueOf(label: string) {
    return screen.getByRole<HTMLInputElement>("textbox", { name: label }).value;
  }

  /** Return the label of the checkbox that has the keyboard focus, or undefined if none has it. */
  static focusedCompany() {
    return screen
      .queryAllByRole<HTMLInputElement>("checkbox")
      .find((checkbox) => checkbox === document.activeElement)?.labels?.[0]
      ?.textContent;
  }

  /** Fill in the company form with the data of "Ruta Feliz". */
  static fillInRutaFeliz() {
    Object.entries(RutaFeliz.TYPED).forEach(([label, text]) =>
      SchoolPage.type(label, text),
    );
  }

  /** Return what the company form holds, by the label of each field. */
  static companyFormValues() {
    return Object.fromEntries(
      Object.keys(RutaFeliz.TYPED).map((label) => [
        label,
        SchoolPage.valueOf(label),
      ]),
    );
  }

  /** Fill in the company form with the data of "Ruta Feliz", send it and wait until the form closes. */
  static async registerRutaFeliz() {
    SchoolPage.fillInRutaFeliz();
    await SchoolPage.submitCompany();
  }

  /** Send the company form as it is and wait until it closes. */
  static async submitCompany() {
    const { OPEN, SUBMIT } = ExpectedCompanyAddition;
    SchoolPage.press(SUBMIT);
    await screen.findByRole("button", { name: OPEN });
  }

  /** Mark the company with that name in the checklist, or unmark it if it was marked. */
  static mark(companyName: string) {
    fireEvent.click(
      screen.getByRole("checkbox", {
        name: (label) => label.includes(companyName),
      }),
    );
  }

  /** Wait for the confirmation and return its text and how many parts of the form are still on the page. */
  static async confirmation(saveButton: string) {
    const status = await screen.findByRole("status");
    return {
      text: status.textContent,
      formParts: [
        ...screen.queryAllByRole("textbox"),
        ...screen.queryAllByRole("checkbox"),
        ...screen.queryAllByRole("button", { name: saveButton }),
      ].length,
    };
  }

  /** Return the names of the drawings in the main part and the words painted on them in alphabetical order. */
  static drawing() {
    const main = screen.getByRole("main");
    return {
      drawings: within(main)
        .queryAllByRole("img")
        .map((image) => image.getAttribute("aria-label")),
      signs: [...main.querySelectorAll("svg text")]
        .map((text) => text.textContent)
        .sort(),
    };
  }

  /** Return the words painted on the buses, from the first bus drawn to the last, without the sign of the school with that name. */
  static busSigns(schoolName: string) {
    return [...screen.getByRole("main").querySelectorAll("svg text")]
      .map((text) => text.textContent)
      .filter((sign) => sign !== schoolName);
  }

  /** Return the words painted on each bus and whether their estimated width fits inside its sign, which is the widest rectangle of the bus. Without a font size or a sign, they do not fit. */
  static busSignFits(schoolName: string) {
    return [...screen.getByRole("main").querySelectorAll("svg text")]
      .filter(({ textContent }) => textContent !== schoolName)
      .map((sign) => {
        const text = sign.textContent;
        const fontSize = Number(sign.getAttribute("font-size") ?? NaN);
        const rectangles = sign.parentElement?.querySelectorAll("rect") ?? [];
        const signWidth = Math.max(
          ...[...rectangles].map((rect) => Number(rect.getAttribute("width"))),
        );
        return { text, fits: EstimatedText.width(text, fontSize) <= signWidth };
      });
  }

  /** Return the text of every alert the visitor can reach that says something, in page order. */
  static alertTexts() {
    return screen
      .queryAllByRole("alert")
      .map((alert) => alert.textContent)
      .filter((text) => text !== "");
  }

  /** Return every request that asked the server to save something. */
  static async savingRequests() {
    const requests = await ServerFake.receivedRequests();
    return requests.filter(({ method }) => method !== "GET");
  }
}

afterEach(() => {
  ServerFake.reset();
  BrowserFake.reset();
});

describe("#52 S1 Open the school simulation", () => {
  it.each([
    { name: "Spanish", language: "es", expected: ExpectedSchoolPage.SPANISH },
    { name: "English", language: "en", expected: ExpectedSchoolPage.ENGLISH },
  ])(
    '#52 S1 asks for the "$expected.nameField" in $name after following "$expected.link" in the choice page',
    async ({ language, expected }) => {
      // Arrange
      SchoolPage.openAt(ExpectedChoicePage.SHOWN.path, language);

      // Act
      await SchoolPage.followLink(expected.link);

      // Assert
      expect(SchoolPage.shown(expected.nameField)).toEqual({
        path: ExpectedSchoolPage.PATH,
        title: expected.title,
        nameFields: 1,
      });
    },
  );
});

describe("#52 S2.2 Create a school with its companies on the page", () => {
  it.each(ExpectedSchoolCreation.LANGUAGE_ROWS)(
    "#52 S2.2 saves the school with the 2 companies marked among the newest 5 and says in $name that it was created",
    async ({ language, expected }) => {
      // Arrange
      ServerFake.answerEach(ColegioMarAzul.ANSWERS);
      SchoolPage.openAt(ExpectedSchoolPage.PATH, language);

      // Act
      SchoolPage.type(expected.nameField, ColegioMarAzul.NAME);
      SchoolPage.press(expected.next);
      const offered = await SchoolPage.checklist();
      ColegioMarAzul.COMPANIES.forEach(SchoolPage.mark);
      SchoolPage.press(expected.save);
      const confirmation = await SchoolPage.confirmation(expected.save);

      // Assert
      expect(offered, "the companies of the checklist").toEqual(
        RegisteredCompanies.ANSWER.map(({ name }) =>
          expect.objectContaining({ label: expect.stringContaining(name) }),
        ),
      );
      expect(await SchoolPage.savingRequests()).toEqual([
        ColegioMarAzul.REQUEST,
      ]);
      expect(confirmation).toEqual({
        text: expected.confirmation,
        formParts: 0,
      });
    },
  );
});

describe("#52 S3 See the school in the drawing", () => {
  it('#52 S3 shows "Tu colegio" and no buses while the school has no name and no companies', async () => {
    // Arrange
    ServerFake.answerEach(ColegioMarAzul.ANSWERS);

    // Act
    SchoolPage.openAt(ExpectedSchoolPage.PATH, "es");
    await SchoolPage.settle();

    // Assert
    expect(SchoolPage.drawing()).toEqual(
      ExpectedSchoolDrawing.of(ExpectedSchoolDrawing.DEFAULT_NAME, []),
    );
  });

  it.each(ExpectedSchoolDrawing.MARKING_ROWS)(
    "#52 S3 shows the name of the school and $marked.length buses when the visitor $situation",
    async ({ pressed, marked }) => {
      // Arrange
      ServerFake.answerEach(ColegioMarAzul.ANSWERS);
      await SchoolPage.openCompaniesStep();

      // Act
      pressed.forEach(SchoolPage.mark);

      // Assert
      expect(SchoolPage.drawing()).toEqual(
        ExpectedSchoolDrawing.of(ColegioMarAzul.NAME, marked),
      );
    },
  );
});

describe("#52 S4 Register a company that is not in the list", () => {
  it('#52 S4 adds "Ruta Feliz" first in the checklist and marked, keeps the 5 companies marked before and saves the school with the 6', async () => {
    // Arrange
    const newestNames = RegisteredCompanies.ANSWER.map(({ name }) => name);
    const { save } = ExpectedSchoolCreation.SPANISH;
    ServerFake.answerEach(ExpectedCompanyAddition.ANSWERS);
    await SchoolPage.openCompaniesStep();
    newestNames.forEach(SchoolPage.mark);

    // Act
    SchoolPage.press(ExpectedCompanyAddition.OPEN);
    await SchoolPage.registerRutaFeliz();
    const checklist = await SchoolPage.checklist();
    const drawing = SchoolPage.drawing();
    SchoolPage.press(save);
    await SchoolPage.confirmation(save);

    // Assert
    expect(checklist, "the checklist").toEqual([
      RutaFeliz.MARKED_CARD,
      ...ExpectedCompanyAddition.cardsWithMarked(newestNames),
    ]);
    expect(drawing).toEqual(
      ExpectedSchoolDrawing.of(ColegioMarAzul.NAME, newestNames),
    );
    expect(await SchoolPage.savingRequests()).toEqual([
      RutaFeliz.REQUEST,
      ExpectedCompanyAddition.SCHOOL_REQUEST,
    ]);
  });

  it('#52 S4 shows only the buttons of the company form while it is open and leaves the checklist as it was after "Cancelar"', async () => {
    // Arrange
    ServerFake.answerEach(ExpectedCompanyAddition.ANSWERS);
    await SchoolPage.openCompaniesStep();
    ColegioMarAzul.COMPANIES.forEach(SchoolPage.mark);

    // Act
    SchoolPage.press(ExpectedCompanyAddition.OPEN);
    const buttonsWhileOpen = SchoolPage.buttons();
    SchoolPage.press(ExpectedCompanyAddition.CANCEL);

    // Assert
    expect(buttonsWhileOpen).toEqual(
      ExpectedCompanyAddition.BUTTONS_WHILE_OPEN,
    );
    expect(SchoolPage.buttons()).toEqual(
      ExpectedCompanyAddition.BUTTONS_WHILE_CLOSED,
    );
    expect(await SchoolPage.checklist()).toEqual(
      ExpectedCompanyAddition.cardsWithMarked(ColegioMarAzul.COMPANIES),
    );
  });
});

describe("#52 S5.2 Reject a school without companies on the page", () => {
  it.each(ExpectedSchoolCreation.LANGUAGE_ROWS)(
    "#52 S5.2 asks in $name for at least one company, moves the focus to the first one and sends nothing, and removes the error once one is marked",
    async ({ language, expected }) => {
      // Arrange
      const [firstCard] = ExpectedCompanyAddition.cardsWithMarked([]);
      const [companyName] = ColegioMarAzul.COMPANIES;
      ServerFake.answerEach({
        ...ColegioMarAzul.ANSWERS,
        "POST /api/schools": { status: 422, body: {} },
      });
      await SchoolPage.openCompaniesStep(language, expected);

      // Act
      SchoolPage.press(expected.save);
      await SchoolPage.settle();

      // Assert
      expect({
        error: SchoolPage.checklistDescription(),
        focusedCompany: SchoolPage.focusedCompany(),
        savingRequests: await SchoolPage.savingRequests(),
      }).toEqual({
        error: expected.noCompanyError,
        focusedCompany: firstCard.label,
        savingRequests: [],
      });

      // Act
      SchoolPage.mark(companyName);

      // Assert
      expect(SchoolPage.checklistDescription()).toBe("");
      expect(screen.queryByText(expected.noCompanyError)).toBeNull();
    },
  );
});

describe("#52 S6.2 Reject a school without a name on the page", () => {
  it.each(InvalidSchoolName.ROWS)(
    '#52 S6.2 stays in the first step, shows "$error" on a name $situation and moves the focus there',
    async ({ value, error }) => {
      // Arrange
      const { nameField, next } = ExpectedSchoolCreation.SPANISH;
      ServerFake.answerEach(ColegioMarAzul.ANSWERS);
      SchoolPage.openAt(ExpectedSchoolPage.PATH, "es");
      SchoolPage.type(nameField, value);

      // Act
      SchoolPage.press(next);
      await SchoolPage.settle();

      // Assert
      expect(SchoolPage.currentStep(nameField)).toEqual({
        nameFields: [{ error, focused: true }],
        companies: 0,
      });
    },
  );
});

describe("#52 S7.2 Reject a repeated school name on the page", () => {
  it.each(ExpectedSchoolCreation.LANGUAGE_ROWS)(
    "#52 S7.2 goes back to the first step with the error in $name on the repeated name, which gets the focus, and keeps the marked companies",
    async ({ language, expected }) => {
      // Arrange
      const { nameField, next, save, nameTakenError } = expected;
      ServerFake.answerEach({
        ...ColegioMarAzul.ANSWERS,
        "POST /api/schools": ColegioMarAzul.ALREADY_REGISTERED,
      });
      await SchoolPage.openCompaniesStep(language, expected);
      ColegioMarAzul.COMPANIES.forEach(SchoolPage.mark);

      // Act
      SchoolPage.press(save);
      await SchoolPage.settle();

      // Assert
      expect(SchoolPage.currentStep(nameField)).toEqual({
        nameFields: [{ error: nameTakenError, focused: true }],
        companies: 0,
      });
      expect(SchoolPage.valueOf(nameField)).toBe(ColegioMarAzul.NAME);

      // Act
      SchoolPage.type(nameField, ColegioMarAzul.OTHER_NAME);
      SchoolPage.press(next);

      // Assert
      expect(await SchoolPage.checklist()).toEqual(
        ExpectedCompanyAddition.cardsWithMarked(ColegioMarAzul.COMPANIES),
      );
    },
  );
});

describe("#52 S8.2 Keep the data when the school cannot be saved", () => {
  it.each(ExpectedSchoolCreation.LANGUAGE_ROWS)(
    "#52 S8.2 asks in $name to try again, keeps the marked companies and the name, and creates the school once the server works",
    async ({ language, expected }) => {
      // Arrange
      const { nameField, next, back, save, savingError } = expected;
      ServerFake.answerEach({
        ...ColegioMarAzul.ANSWERS,
        "POST /api/schools": ColegioMarAzul.UNAVAILABLE,
      });
      await SchoolPage.openCompaniesStep(language, expected);
      ColegioMarAzul.COMPANIES.forEach(SchoolPage.mark);

      // Act
      SchoolPage.press(save);
      await SchoolPage.settle();

      // Assert
      expect(SchoolPage.alertTexts()).toEqual([savingError]);
      expect(await SchoolPage.checklist()).toEqual(
        ExpectedCompanyAddition.cardsWithMarked(ColegioMarAzul.COMPANIES),
      );

      // Act
      SchoolPage.press(back);

      // Assert
      expect(SchoolPage.valueOf(nameField)).toBe(ColegioMarAzul.NAME);

      // Act
      ServerFake.answerEach(ColegioMarAzul.ANSWERS);
      SchoolPage.press(next);
      SchoolPage.press(save);
      const confirmation = await SchoolPage.confirmation(save);

      // Assert
      expect(confirmation.text).toBe(expected.confirmation);
      expect(SchoolPage.alertTexts()).toEqual([]);
    },
  );

  it('#52 S8.2 sends only one request when the visitor presses "Guardar colegio" twice before the server answers', async () => {
    // Arrange
    const { save } = ExpectedSchoolCreation.SPANISH;
    ServerFake.answerEach(ColegioMarAzul.ANSWERS);
    await SchoolPage.openCompaniesStep();
    ColegioMarAzul.COMPANIES.forEach(SchoolPage.mark);

    // Act
    SchoolPage.press(save);
    SchoolPage.press(save);
    await SchoolPage.settle();

    // Assert
    expect(await SchoolPage.savingRequests()).toEqual([ColegioMarAzul.REQUEST]);
  });
});

describe("#55 S1 See the name of each marked company on its bus", () => {
  it("#55 S1 shows a bus with the name of each marked company, in the order they were marked", async () => {
    // Arrange
    ServerFake.answerEach(ColegioMarAzul.ANSWERS);
    await SchoolPage.openCompaniesStep();

    // Act
    ExpectedBusNames.FIRST_MARKED.forEach(SchoolPage.mark);

    // Assert
    expect(SchoolPage.busSigns(ColegioMarAzul.NAME)).toEqual(
      ExpectedBusNames.FIRST_MARKED,
    );

    // Act
    ExpectedBusNames.MARKED_LATER.forEach(SchoolPage.mark);

    // Assert
    expect(SchoolPage.busSigns(ColegioMarAzul.NAME)).toEqual(
      ExpectedBusNames.ALL_MARKED,
    );
  });
});

describe("#55 S2 Remove the bus of an unmarked company", () => {
  it("#55 S2 removes only the bus of the company that the visitor unmarks", async () => {
    // Arrange
    const [unmarked, stillMarked] = ExpectedBusNames.FIRST_MARKED;
    ServerFake.answerEach(ColegioMarAzul.ANSWERS);
    await SchoolPage.openCompaniesStep();
    ExpectedBusNames.FIRST_MARKED.forEach(SchoolPage.mark);

    // Assert
    expect(SchoolPage.busSigns(ColegioMarAzul.NAME)).toEqual(
      ExpectedBusNames.FIRST_MARKED,
    );

    // Act
    SchoolPage.mark(unmarked);

    // Assert
    expect(SchoolPage.busSigns(ColegioMarAzul.NAME)).toEqual([stillMarked]);
  });
});

describe("#55 S3 See the name of a company registered there", () => {
  it("#55 S3 shows a bus with the name of the company that the visitor registers", async () => {
    // Arrange
    ServerFake.answerEach(ExpectedCompanyAddition.ANSWERS);
    await SchoolPage.openCompaniesStep();

    // Act
    SchoolPage.press(ExpectedCompanyAddition.OPEN);
    await SchoolPage.registerRutaFeliz();

    // Assert
    expect(SchoolPage.busSigns(ColegioMarAzul.NAME)).toEqual([RutaFeliz.NAME]);
  });
});

describe("#55 S4 Shorten a long company name", () => {
  it("#55 S4 shortens a long company name and shrinks its text to fit inside the sign", async () => {
    // Arrange
    ServerFake.answerEach(LongNamedCompany.ANSWERS);
    await SchoolPage.openCompaniesStep();

    // Act
    SchoolPage.mark(LongNamedCompany.NAME);

    // Assert
    expect(SchoolPage.busSignFits(ColegioMarAzul.NAME)).toEqual([
      LongNamedCompany.PAINTED,
    ]);
  });
});

describe("#55 S5 Keep the names once the school is created", () => {
  it("#55 S5 keeps the bus of each company once the school is created", async () => {
    // Arrange
    const { save } = ExpectedSchoolCreation.SPANISH;
    ServerFake.answerEach(ColegioMarAzul.ANSWERS);
    await SchoolPage.openCompaniesStep();
    ColegioMarAzul.COMPANIES.forEach(SchoolPage.mark);

    // Act
    SchoolPage.press(save);
    await SchoolPage.confirmation(save);

    // Assert
    expect(SchoolPage.busSigns(ColegioMarAzul.NAME)).toEqual(
      ColegioMarAzul.COMPANIES,
    );
  });
});

describe("#55 S6 Show 5 buses at most", () => {
  it("#55 S6 keeps the buses of the first 5 companies marked when a sixth is registered", async () => {
    // Arrange
    const oldestNames = RegisteredCompanies.ANSWER.map(({ name }) => name).reverse();
    ServerFake.answerEach(ExpectedCompanyAddition.ANSWERS);
    await SchoolPage.openCompaniesStep();
    oldestNames.forEach(SchoolPage.mark);

    // Act
    SchoolPage.press(ExpectedCompanyAddition.OPEN);
    await SchoolPage.registerRutaFeliz();

    // Assert
    expect(await SchoolPage.checklist()).toContainEqual(RutaFeliz.MARKED_CARD);
    expect(SchoolPage.busSigns(ColegioMarAzul.NAME)).toEqual(oldestNames);
  });
});

describe("#62 S1.2 See only the companies with buses", () => {
  it("#62 S1.2 shows only the companies with buses", async () => {
    // Arrange
    ServerFake.answerEach(CompaniesWithBuses.ANSWERS);

    // Act
    await SchoolPage.openCompaniesStep();

    // Assert
    expect(await SchoolPage.checklist()).toEqual(
      CompaniesWithBuses.SCHOOL_CARDS,
    );
  });
});

describe("#62 S3.3 Ask for a bus for the company registered from the school", () => {
  it("#62 S3.3 keeps the data when the company and its bus cannot be saved, and registers them on the next try", async () => {
    // Arrange
    const unmarkedCards = ExpectedCompanyAddition.cardsWithMarked([]);
    ServerFake.answerEach({
      ...ExpectedCompanyAddition.ANSWERS,
      "POST /api/companies": ColegioMarAzul.UNAVAILABLE,
    });
    await SchoolPage.openCompaniesStep();
    SchoolPage.press(ExpectedCompanyAddition.OPEN);
    SchoolPage.fillInRutaFeliz();

    // Act
    SchoolPage.press(ExpectedCompanyAddition.SUBMIT);
    await SchoolPage.settle();

    // Assert
    expect(SchoolPage.alertTexts()).toEqual([
      ExpectedCompanyAddition.SAVING_ERROR,
    ]);
    expect(SchoolPage.companyFormValues()).toEqual(RutaFeliz.TYPED);
    expect(await SchoolPage.checklist()).toEqual(unmarkedCards);

    // Act
    ServerFake.answerEach(ExpectedCompanyAddition.ANSWERS);
    await SchoolPage.submitCompany();

    // Assert
    expect(await SchoolPage.checklist()).toEqual([
      RutaFeliz.MARKED_CARD,
      ...unmarkedCards,
    ]);
    expect(SchoolPage.alertTexts()).toEqual([]);
    expect(await SchoolPage.savingRequests()).toEqual([
      RutaFeliz.REQUEST,
      RutaFeliz.REQUEST,
    ]);
  });
});

describe("#62 S6 Be told that no company has buses", () => {
  it.each(ExpectedNoBuses.ROWS)(
    "#62 S6 says that no company has buses and offers to register one, in $name",
    async ({ language, creation, message, buttons }) => {
      // Arrange
      ServerFake.answerEach(ExpectedNoBuses.ANSWERS);

      // Act
      SchoolPage.goToCompaniesStep(language, creation);
      await SchoolPage.settle();

      // Assert
      expect(screen.queryAllByRole("checkbox")).toEqual([]);
      expect(SchoolPage.buttons()).toEqual([...buttons].sort());
      expect(SchoolPage.checklistText()).toContain(message);
    },
  );
});
