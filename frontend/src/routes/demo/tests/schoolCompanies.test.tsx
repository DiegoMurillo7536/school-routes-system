import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "@/App";
import { AccessibleDescription } from "@/routes/demo/tests/AccessibleDescription.testSupport";
import {
  ExpectedSchoolDrawing,
  ExpectedSchoolPage,
} from "@/routes/demo/tests/ExpectedSchool.testSupport";
import { RegisteredSchools } from "@/routes/demo/tests/ExpectedSchoolChoice.testSupport";
import {
  ExpectedSchoolCompanies,
  SanRafaelCompanies,
} from "@/routes/demo/tests/ExpectedSchoolCompanies.testSupport";
import { ServerFake } from "@/routes/demo/tests/ServerFake.testSupport";
import { BrowserFake } from "@/shared/tests/BrowserFake.testSupport";

/** The texts of the page in one language. */
type CompaniesTexts = typeof ExpectedSchoolCompanies.SPANISH;

/** Changes the companies of "Colegio San Rafael" as a visitor does and reads what the page shows. */
class CompaniesPage {
  /** Open the list of schools in that language, choose the school and open the checklist of its companies. */
  static async openChecklist(
    language = "es",
    expected: CompaniesTexts = ExpectedSchoolCompanies.SPANISH,
  ) {
    BrowserFake.prefer(language);
    BrowserFake.openPath(ExpectedSchoolPage.PATH);
    render(<App />);
    CompaniesPage.press(expected.chooseExisting);
    await CompaniesPage.eventually(() =>
      expect(screen.queryAllByRole("radio")).toHaveLength(3),
    );
    CompaniesPage.choose(SanRafaelCompanies.SCHOOL.name);
    await CompaniesPage.change(expected);
  }

  /** Open the checklist from the card of the school and wait until it shows the companies of the school marked. */
  static async change({ change }: CompaniesTexts) {
    CompaniesPage.press(change);
    await CompaniesPage.eventually(() =>
      expect(CompaniesPage.checklist()).toEqual(SanRafaelCompanies.CHECKLIST),
    );
  }

  /** Check that there is one button with that name, failing without a page dump, and press it. */
  static press(name: string) {
    const buttons = screen.queryAllByRole("button", { name });
    expect(buttons, `the buttons "${name}"`).toHaveLength(1);
    fireEvent.click(buttons[0]);
  }

  /** Wait until the check passes and, if it never does, fail with its assertion error instead of a page dump. */
  static async eventually(check: () => void) {
    await waitFor(check, { onTimeout: (error) => error });
  }

  /** Return the radio of the school with that name. */
  static radio(schoolName: string) {
    return screen.getByRole<HTMLInputElement>("radio", {
      name: (label) => label.includes(schoolName),
    });
  }

  /** Choose the school with that name. */
  static choose(schoolName: string) {
    fireEvent.click(CompaniesPage.radio(schoolName));
  }

  /** Mark or unmark the companies with those names, in order. */
  static toggle(names: string[]) {
    names.forEach((name) =>
      fireEvent.click(
        screen.getByRole("checkbox", {
          name: (label) => label.startsWith(name),
        }),
      ),
    );
  }

  /** Return the label of each company in the checklist and whether it is marked, in page order. */
  static checklist() {
    return screen
      .queryAllByRole<HTMLInputElement>("checkbox")
      .map((checkbox) => ({
        label: checkbox.labels?.[0]?.textContent,
        marked: checkbox.checked,
      }));
  }

  /** Return the text that describes the checklist to a screen reader, or "" if nothing does. */
  static checklistError() {
    const [checkbox] = screen.getAllByRole("checkbox");
    const group = checkbox.closest("fieldset");
    return group ? AccessibleDescription.of(group) : "";
  }

  /** Check that the card of the school is back, without the checklist, with that text about its companies and a bus for each of those names in the drawing. */
  static showsCard(text: string, names: string[]) {
    expect(CompaniesPage.checklist()).toEqual([]);
    expect(screen.getByRole("main").textContent).toContain(text);
    expect(CompaniesPage.signs()).toEqual(CompaniesPage.expectedSigns(names));
  }

  /** Return the words painted on the drawing, in alphabetical order. */
  static signs() {
    return [
      ...within(screen.getByRole("main"))
        .getByRole("img")
        .querySelectorAll("text"),
    ]
      .map((text) => text.textContent)
      .sort();
  }

  /** Return the words expected on the drawing of the school with those companies. */
  static expectedSigns(names: string[]) {
    return ExpectedSchoolDrawing.of(SanRafaelCompanies.SCHOOL.name, names).signs;
  }

  /** Return the texts of the elements with that role that say something, in page order. */
  static texts(role: "alert" | "status") {
    return screen
      .queryAllByRole(role)
      .map((element) => element.textContent)
      .filter((text) => text !== "");
  }

  /** Wait until the page says that the companies were saved and check the new card. */
  static async showsSaved({ saved, newNames }: CompaniesTexts) {
    await CompaniesPage.eventually(() =>
      expect(CompaniesPage.texts("status")).toEqual([saved]),
    );
    CompaniesPage.showsCard(newNames, SanRafaelCompanies.NEW_NAMES);
  }

  /** Return the requests that asked the server to save something. */
  static async savingRequests() {
    const requests = await ServerFake.receivedRequests();
    return requests.filter(({ method }) => method !== "GET");
  }
}

/** One way in which saving the companies fails: what happens and how to make the server fake do it, and the language to check it in. */
interface SavingFailureRow {
  situation: string;
  arrangeFailure: () => void;
  language: string;
  expected: CompaniesTexts;
}

/** The ways in which saving the companies fails without the visitor having done anything wrong. */
class SavingFailureExample {
  static readonly ROWS: SavingFailureRow[] = [
    {
      situation: "the server answers 503",
      /** Make the server answer that it is unavailable. */
      arrangeFailure: () =>
        ServerFake.answerEach(SanRafaelCompanies.UNAVAILABLE_ANSWERS),
      language: "es",
      expected: ExpectedSchoolCompanies.SPANISH,
    },
    {
      situation: "the server cannot be reached",
      /** Make every request fail before it reaches the server. */
      arrangeFailure: () => ServerFake.loseConnection(),
      language: "en",
      expected: ExpectedSchoolCompanies.ENGLISH,
    },
  ];
}

afterEach(() => {
  ServerFake.reset();
  BrowserFake.reset();
});

describe("#69 S6 Change the companies of a school", () => {
  it.each(ExpectedSchoolCompanies.LANGUAGE_ROWS)(
    "#69 S6 changes the companies and shows the new ones, in $name",
    async ({ language, expected }) => {
      // Arrange
      const { change, save, seeStudents, newCount } = expected;
      const { SCHOOL, PRESSED, NEW_NAMES, REQUEST } = SanRafaelCompanies;
      ServerFake.answerEach(SanRafaelCompanies.ANSWERS);
      await CompaniesPage.openChecklist(language, expected);
      expect(screen.queryByRole("button", { name: seeStudents })).toBeNull();
      expect(screen.queryAllByRole("radio")).toHaveLength(3);

      // Act
      CompaniesPage.toggle(PRESSED);

      // Assert
      expect(CompaniesPage.signs(), "the drawing before saving").toEqual(
        CompaniesPage.expectedSigns(NEW_NAMES),
      );

      // Act
      CompaniesPage.press(save);
      await CompaniesPage.showsSaved(expected);

      // Assert
      expect(await CompaniesPage.savingRequests()).toEqual([REQUEST]);
      const card = CompaniesPage.radio(SCHOOL.name).labels?.[0];
      expect(card?.textContent).toContain(newCount);
      expect(document.activeElement?.textContent, "the focused text").toBe(
        change,
      );
    },
  );
});

describe("#69 S7 Leave the companies as they were", () => {
  it("#69 S7 sends nothing and brings back the previous companies after canceling", async () => {
    // Arrange
    const expected = ExpectedSchoolCompanies.SPANISH;
    const { PRESSED, OLD_NAMES } = SanRafaelCompanies;
    ServerFake.answerEach(SanRafaelCompanies.ANSWERS);
    await CompaniesPage.openChecklist();
    CompaniesPage.toggle(PRESSED);

    // Act
    CompaniesPage.press(expected.cancel);

    // Assert
    CompaniesPage.showsCard(expected.oldNames, OLD_NAMES);
    expect(document.activeElement?.textContent, "the focused text").toBe(
      expected.change,
    );
    expect(CompaniesPage.texts("status")).toEqual([]);
    expect(await CompaniesPage.savingRequests()).toEqual([]);

    // Act, which also checks the previous marks
    await CompaniesPage.change(expected);
  });

  it("#69 S7 discards the changes when the visitor chooses another school", async () => {
    // Arrange
    const { SCHOOL, PRESSED, OLD_NAMES } = SanRafaelCompanies;
    ServerFake.answerEach(SanRafaelCompanies.ANSWERS);
    await CompaniesPage.openChecklist();
    CompaniesPage.toggle(PRESSED);

    // Act
    CompaniesPage.choose(RegisteredSchools.CEREZOS.name);

    // Assert
    expect(CompaniesPage.checklist()).toEqual([]);

    // Act
    CompaniesPage.choose(SCHOOL.name);

    // Assert
    CompaniesPage.showsCard(
      ExpectedSchoolCompanies.SPANISH.oldNames,
      OLD_NAMES,
    );
    expect(await CompaniesPage.savingRequests()).toEqual([]);
  });
});

describe("#69 S8 Reject a school without companies", () => {
  it.each(ExpectedSchoolCompanies.LANGUAGE_ROWS)(
    "#69 S8 asks for at least one company and sends nothing, in $name",
    async ({ language, expected }) => {
      // Arrange
      const { OLD_NAMES } = SanRafaelCompanies;
      ServerFake.answerEach(SanRafaelCompanies.ANSWERS);
      await CompaniesPage.openChecklist(language, expected);
      CompaniesPage.toggle(OLD_NAMES);

      // Act
      CompaniesPage.press(expected.save);

      // Assert
      expect(CompaniesPage.checklistError()).toBe(expected.noCompanyError);
      expect(document.activeElement, "the focused element").toBe(
        screen.getAllByRole("checkbox")[0],
      );
      expect(await CompaniesPage.savingRequests()).toEqual([]);

      // Act
      CompaniesPage.toggle([OLD_NAMES[0]]);

      // Assert
      expect(CompaniesPage.checklistError()).toBe("");
    },
  );
});

describe("#69 S9 Keep the marks when the service fails", () => {
  it.each(SavingFailureExample.ROWS)(
    "#69 S9 asks to try again, keeps the marks and saves them once the server works, when $situation",
    async ({ arrangeFailure, language, expected }) => {
      // Arrange
      const { PRESSED, NEW_NAMES, REQUEST } = SanRafaelCompanies;
      ServerFake.answerEach(SanRafaelCompanies.ANSWERS);
      await CompaniesPage.openChecklist(language, expected);
      CompaniesPage.toggle(PRESSED);
      arrangeFailure();

      // Act
      CompaniesPage.press(expected.save);

      // Assert
      await CompaniesPage.eventually(() =>
        expect(CompaniesPage.texts("alert")).toEqual([expected.savingError]),
      );
      expect(CompaniesPage.checklist()).toEqual(
        SanRafaelCompanies.checklistWithMarked(NEW_NAMES),
      );

      // Act
      ServerFake.answerEach(SanRafaelCompanies.ANSWERS);
      CompaniesPage.press(expected.save);
      await CompaniesPage.showsSaved(expected);

      // Assert
      expect(CompaniesPage.texts("alert")).toEqual([]);
      expect(await CompaniesPage.savingRequests()).toEqual([REQUEST, REQUEST]);
    },
  );

  it("#69 S9 sends one request at a time", async () => {
    // Arrange
    const expected = ExpectedSchoolCompanies.SPANISH;
    const { SCHOOL, PRESSED, NEW_NAMES, REQUEST } = SanRafaelCompanies;
    ServerFake.answerEach(SanRafaelCompanies.ANSWERS);
    await CompaniesPage.openChecklist();
    CompaniesPage.toggle(PRESSED);

    // Act
    // Nothing is awaited until the last press, so the answer cannot arrive before.
    CompaniesPage.press(expected.save);
    CompaniesPage.press(expected.save);
    CompaniesPage.press(expected.cancel);
    CompaniesPage.choose(RegisteredSchools.CEREZOS.name);

    // Assert
    expect(CompaniesPage.radio(SCHOOL.name).checked).toBe(true);
    expect(CompaniesPage.checklist()).toEqual(
      SanRafaelCompanies.checklistWithMarked(NEW_NAMES),
    );

    // Act
    await CompaniesPage.showsSaved(expected);

    // Assert
    expect(await CompaniesPage.savingRequests()).toEqual([REQUEST]);
  });
});
