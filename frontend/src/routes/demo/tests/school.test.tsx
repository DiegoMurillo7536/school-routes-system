import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "@/App";
import {
  ColegioMarAzul,
  ExpectedSchoolCreation,
  ExpectedSchoolDrawing,
  ExpectedSchoolPage,
} from "@/routes/demo/tests/ExpectedSchool.testSupport";
import { ExpectedChoicePage } from "@/routes/demo/tests/ExpectedSimulation.testSupport";
import { RegisteredCompanies } from "@/routes/demo/tests/RegisteredCompanies.testSupport";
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

  /** Type the name of the school in the field with that label. */
  static typeName(nameField: string, name: string) {
    fireEvent.change(screen.getByRole("textbox", { name: nameField }), {
      target: { value: name },
    });
  }

  /** Press the button with that name. */
  static press(name: string) {
    fireEvent.click(screen.getByRole("button", { name }));
  }

  /** Wait for the checklist and return the label of each of its checkboxes, in page order. */
  static async checklistLabels() {
    const checkboxes =
      await screen.findAllByRole<HTMLInputElement>("checkbox");
    return checkboxes.map((checkbox) => checkbox.labels?.[0]?.textContent);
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
  it.each([
    {
      name: "Spanish",
      language: "es",
      expected: ExpectedSchoolCreation.SPANISH,
    },
    {
      name: "English",
      language: "en",
      expected: ExpectedSchoolCreation.ENGLISH,
    },
  ])(
    "#52 S2.2 saves the school with the 2 companies marked among the newest 5 and says in $name that it was created",
    async ({ language, expected }) => {
      // Arrange
      ServerFake.answerEach(ColegioMarAzul.ANSWERS);
      SchoolPage.openAt(ExpectedSchoolPage.PATH, language);

      // Act
      SchoolPage.typeName(expected.nameField, ColegioMarAzul.NAME);
      SchoolPage.press(expected.next);
      const offered = await SchoolPage.checklistLabels();
      ColegioMarAzul.COMPANIES.forEach(SchoolPage.mark);
      SchoolPage.press(expected.save);
      const confirmation = await SchoolPage.confirmation(expected.save);

      // Assert
      expect(offered, "the companies of the checklist").toEqual(
        RegisteredCompanies.ANSWER.map(({ name }) =>
          expect.stringContaining(name),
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
      ExpectedSchoolDrawing.of(ExpectedSchoolDrawing.DEFAULT_NAME, 0),
    );
  });

  it.each(ExpectedSchoolDrawing.MARKING_ROWS)(
    "#52 S3 shows the name of the school and $buses buses when the visitor $situation",
    async ({ pressed, buses }) => {
      // Arrange
      const { nameField, next } = ExpectedSchoolCreation.SPANISH;
      ServerFake.answerEach(ColegioMarAzul.ANSWERS);
      SchoolPage.openAt(ExpectedSchoolPage.PATH, "es");
      SchoolPage.typeName(nameField, ColegioMarAzul.NAME);
      SchoolPage.press(next);
      await SchoolPage.checklistLabels();

      // Act
      pressed.forEach(SchoolPage.mark);

      // Assert
      expect(SchoolPage.drawing()).toEqual(
        ExpectedSchoolDrawing.of(ColegioMarAzul.NAME, buses),
      );
    },
  );
});
