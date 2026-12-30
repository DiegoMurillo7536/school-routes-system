import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "@/App";
import {
  ColegioMarAzul,
  ExpectedSchoolDrawing,
  ExpectedSchoolPage,
} from "@/routes/demo/tests/ExpectedSchool.testSupport";
import {
  ExpectedSchoolChoice,
  RegisteredSchools,
} from "@/routes/demo/tests/ExpectedSchoolChoice.testSupport";
import {
  ExpectedMoreStudents,
  ExpectedNoStudents,
  ExpectedStudentRegistration,
} from "@/routes/demo/tests/ExpectedStudent.testSupport";
import { ServerFake } from "@/routes/demo/tests/ServerFake.testSupport";
import { BrowserFake } from "@/shared/tests/BrowserFake.testSupport";

/** The texts of the page in one language. */
type ChoiceTexts = typeof ExpectedSchoolChoice.SPANISH;

/** Opens the school simulation, chooses an existing school as a visitor does and reads what the page shows. */
class ChoicePage {
  /** Open the simulation in that language. */
  static open(language = "es") {
    BrowserFake.prefer(language);
    BrowserFake.openPath(ExpectedSchoolPage.PATH);
    render(<App />);
  }

  /** Open the simulation in that language and its list of schools, and wait for the cards. */
  static async openList(
    language = "es",
    expected: ChoiceTexts = ExpectedSchoolChoice.SPANISH,
  ) {
    ChoicePage.open(language);
    ChoicePage.press(expected.chooseExisting);
    await ChoicePage.showsCards(expected);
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

  /** Wait until the main heading is that one. */
  static async showsHeading(heading: string) {
    await ChoicePage.eventually(() =>
      expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
        heading,
      ),
    );
  }

  /** Wait until the list has the cards of the schools, in order, with none chosen. */
  static async showsCards({ list, cards }: ChoiceTexts) {
    await ChoicePage.eventually(() =>
      expect(ChoicePage.cards(list, cards)).toEqual(
        cards.map((details) => ({ chosen: false, details })),
      ),
    );
  }

  /** Return whether each card of the list is chosen and which of the details expected in it are there. */
  static cards(list: string, cards: string[][]) {
    const [group] = screen.queryAllByRole("group", { name: list });
    const radios = group
      ? within(group).queryAllByRole<HTMLInputElement>("radio")
      : [];
    return radios.map((radio, index) => ({
      chosen: radio.checked,
      details: (cards[index] ?? []).filter((detail) =>
        radio.labels?.[0]?.textContent.includes(detail),
      ),
    }));
  }

  /** Choose the school with that name. */
  static choose(schoolName: string) {
    fireEvent.click(
      screen.getByRole("radio", { name: (label) => label.includes(schoolName) }),
    );
  }

  /** Return the buttons of the switch that are pressed, or null if there is no switch. */
  static pressedTasks({ switchName }: ChoiceTexts) {
    const group = screen.queryByRole("group", { name: switchName });
    return (
      group &&
      within(group)
        .getAllByRole("button", { pressed: true })
        .map((button) => button.textContent)
    );
  }

  /** Return the names of the drawings and the words painted on them, in alphabetical order. */
  static drawing() {
    const drawings = within(screen.getByRole("main")).queryAllByRole("img");
    return {
      drawings: drawings.map((drawing) => drawing.getAttribute("aria-label")),
      signs: drawings
        .flatMap((drawing) => [...drawing.querySelectorAll("text")])
        .map((text) => text.textContent)
        .sort(),
    };
  }

  /** Return the text of the main part. */
  static text() {
    return screen.getByRole("main").textContent;
  }

  /** Return the texts of the elements with that role that say something, in page order. */
  static texts(role: "alert" | "status") {
    return screen
      .queryAllByRole(role)
      .map((element) => element.textContent)
      .filter((text) => text !== "");
  }

  /** Return the names of the students listed, in page order. */
  static studentNames() {
    return within(screen.getByRole("main"))
      .queryAllByRole("listitem")
      .map((item) => within(item).getByRole("heading").textContent);
  }

  /** Fill in the student form with "Sara Molina" and save her. */
  static registerSara() {
    const { typed, chosenSchedule, save } = ExpectedStudentRegistration.SPANISH;
    const values = Object.values(typed).flatMap((group) => Object.values(group));
    screen
      .getAllByRole("textbox")
      .forEach((field, index) =>
        fireEvent.change(field, { target: { value: values[index] } }),
      );
    fireEvent.click(screen.getByRole("radio", { name: chosenSchedule }));
    ChoicePage.press(save);
  }

  /** Return the requests with that method and path that the server received. */
  static async requests(method: string, path: string) {
    const requests = await ServerFake.receivedRequests();
    return requests.filter(
      (request) => request.method === method && request.path === path,
    );
  }
}

afterEach(() => {
  ServerFake.reset();
  BrowserFake.reset();
});

describe("#68 S1 See the existing schools", () => {
  it.each(ExpectedSchoolChoice.LANGUAGE_ROWS)(
    "#68 S1 lists the schools with their date and counts once the visitor opens the list, in $name",
    async ({ language, expected }) => {
      // Arrange
      const { nameField, createNew, chooseExisting } = expected;
      const { PATH } = RegisteredSchools;
      ServerFake.answerEach(RegisteredSchools.ANSWERS);

      // Act
      ChoicePage.open(language);

      // Assert
      expect(ChoicePage.pressedTasks(expected)).toEqual([createNew]);
      expect(await ChoicePage.requests("GET", PATH)).toEqual([]);

      // Act
      ChoicePage.press(chooseExisting);
      await ChoicePage.showsCards(expected);

      // Assert
      expect(ChoicePage.pressedTasks(expected)).toEqual([chooseExisting]);
      expect(await ChoicePage.requests("GET", PATH)).toHaveLength(1);
      expect(screen.queryByRole("textbox", { name: nameField })).toBeNull();
      expect(
        within(screen.getByRole("main")).queryAllByRole("listitem"),
        "the numbered steps",
      ).toEqual([]);
    },
  );

  it("#68 S1 keeps the name typed for a new school when the visitor opens the list and comes back", async () => {
    // Arrange
    const { nameField, createNew } = ExpectedSchoolChoice.SPANISH;
    ServerFake.answerEach(RegisteredSchools.ANSWERS);
    ChoicePage.open();
    fireEvent.change(screen.getByRole("textbox", { name: nameField }), {
      target: { value: ColegioMarAzul.NAME },
    });

    // Act
    ChoicePage.press(ExpectedSchoolChoice.SPANISH.chooseExisting);
    await ChoicePage.showsCards(ExpectedSchoolChoice.SPANISH);
    ChoicePage.press(createNew);

    // Assert
    expect(
      screen.getByRole<HTMLInputElement>("textbox", { name: nameField }).value,
    ).toBe(ColegioMarAzul.NAME);
  });
});

describe("#68 S2 Choose a school", () => {
  it.each(ExpectedSchoolChoice.LANGUAGE_ROWS)(
    "#68 S2 shows only the companies of the chosen school, in $name",
    async ({ language, expected }) => {
      // Arrange
      const { CEREZOS, SAN_RAFAEL } = RegisteredSchools;
      ServerFake.answerEach(RegisteredSchools.ANSWERS);
      await ChoicePage.openList(language, expected);
      expect(ChoicePage.text()).not.toContain(expected.threeCompanies);

      // Act
      ChoicePage.choose(CEREZOS.name);

      // Assert
      expect(ChoicePage.text()).toContain(expected.threeCompanies);

      // Act
      ChoicePage.choose(SAN_RAFAEL.name);

      // Assert
      expect(ChoicePage.text()).toContain(expected.twoCompanies);
      expect(ChoicePage.text()).not.toContain(expected.threeCompanies);
    },
  );

  it("#68 S2 draws the sign of the chosen school and a bus of each company", async () => {
    // Arrange
    const { CEREZOS, SAN_RAFAEL } = RegisteredSchools;
    ServerFake.answerEach(RegisteredSchools.ANSWERS);
    await ChoicePage.openList();

    // Assert
    expect(ChoicePage.drawing()).toEqual(
      ExpectedSchoolDrawing.of(ExpectedSchoolDrawing.DEFAULT_NAME, []),
    );

    for (const { name, companies } of [CEREZOS, SAN_RAFAEL]) {
      // Act
      ChoicePage.choose(name);

      // Assert
      expect(ChoicePage.drawing()).toEqual(
        ExpectedSchoolDrawing.of(
          name,
          companies.map((company) => company.name),
        ),
      );
    }
  });
});

describe("#68 S3 See the students of the chosen school", () => {
  it("#68 S3 shows the students of the chosen school and registers another one, who is listed first", async () => {
    // Arrange
    const { seeStudents, studentsHeading } = ExpectedSchoolChoice.SPANISH;
    const { CEREZOS, STUDENT_NAMES, STUDENTS_PATH } = RegisteredSchools;
    const { saved } = ExpectedStudentRegistration.SPANISH;
    ServerFake.answerEach(RegisteredSchools.ANSWERS);
    await ChoicePage.openList();
    ChoicePage.choose(CEREZOS.name);

    // Act
    ChoicePage.press(seeStudents);
    await ChoicePage.showsHeading(studentsHeading);

    // Assert
    expect(document.activeElement?.textContent, "the focused text").toBe(
      studentsHeading,
    );
    expect(ChoicePage.studentNames()).toEqual(STUDENT_NAMES);
    expect(ChoicePage.text()).toContain("Curso: 2.º A · Jornada: Tarde");
    expect(ChoicePage.text()).toContain("Acudiente: Paula Nieto");
    expect(ChoicePage.texts("status")).toEqual([]);

    // Act
    ChoicePage.press(ExpectedMoreStudents.ANOTHER);
    await ChoicePage.showsHeading(ExpectedSchoolChoice.REGISTRATION_HEADING);
    ChoicePage.registerSara();
    await ChoicePage.showsHeading(studentsHeading);

    // Assert
    expect(ChoicePage.studentNames()).toEqual([
      saved.name,
      ...STUDENT_NAMES.slice(0, 4),
    ]);
    expect(ChoicePage.texts("status")).toEqual([saved.status]);
    expect(await ChoicePage.requests("POST", STUDENTS_PATH)).toEqual([
      RegisteredSchools.SARA_REQUEST,
    ]);
  });

  it("#68 S3 says that the chosen school has no students and offers to register one", async () => {
    // Arrange
    ServerFake.answerEach(RegisteredSchools.ANSWERS);
    await ChoicePage.openList();
    ChoicePage.choose(RegisteredSchools.ACACIAS.name);

    // Act
    ChoicePage.press(ExpectedSchoolChoice.SPANISH.seeStudents);
    await ChoicePage.showsHeading(ExpectedSchoolChoice.EMPTY_HEADING);

    // Assert
    expect(ChoicePage.studentNames()).toEqual([]);
    expect(
      screen.getByRole("heading", { level: 2 }).textContent,
    ).toBe(ExpectedSchoolChoice.EMPTY_TEXT);
    expect(
      screen.queryAllByRole("button", {
        name: ExpectedNoStudents.SPANISH.register,
      }),
    ).toHaveLength(1);
  });
});

describe("#68 S4 Be told that there are no schools", () => {
  it.each(ExpectedSchoolChoice.LANGUAGE_ROWS)(
    "#68 S4 says that there are no schools and offers to create one, in $name",
    async ({ language, expected }) => {
      // Arrange
      ServerFake.answerEach({
        [`GET ${RegisteredSchools.PATH}`]: { status: 200, body: [] },
      });
      ChoicePage.open(language);

      // Act
      ChoicePage.press(expected.chooseExisting);

      // Assert
      await ChoicePage.eventually(() =>
        expect(
          screen.queryAllByRole("heading", { name: expected.noSchools }),
        ).toHaveLength(1),
      );
      expect(screen.queryAllByRole("radio")).toEqual([]);

      // Act
      ChoicePage.press(expected.createSchool);

      // Assert
      expect(ChoicePage.pressedTasks(expected)).toEqual([expected.createNew]);
      expect(document.activeElement, "the focused element").toBe(
        screen.getByRole("textbox", { name: expected.nameField }),
      );
    },
  );
});

describe("#68 S5 Try again when the service fails", () => {
  it.each(ExpectedSchoolChoice.LANGUAGE_ROWS)(
    "#68 S5 says that the schools could not be loaded and loads them on the next try, in $name",
    async ({ language, expected }) => {
      // Arrange
      ServerFake.loseConnection();
      ChoicePage.open(language);

      // Act
      ChoicePage.press(expected.chooseExisting);

      // Assert
      await ChoicePage.eventually(() =>
        expect(ChoicePage.texts("alert")).toEqual([expected.loadingError]),
      );

      // Act
      ServerFake.answerEach(RegisteredSchools.ANSWERS);
      ChoicePage.press(expected.retry);

      // Assert
      await ChoicePage.showsCards(expected);
      expect(ChoicePage.texts("alert")).toEqual([]);
    },
  );

  it.each(ExpectedSchoolChoice.LANGUAGE_ROWS)(
    "#68 S5 says that the students could not be loaded and shows them on the next try, in $name",
    async ({ language, expected }) => {
      // Arrange
      const { CEREZOS, STUDENT_NAMES, STUDENTS_PATH } = RegisteredSchools;
      ServerFake.answerEach({
        ...RegisteredSchools.ANSWERS,
        [`GET ${STUDENTS_PATH}`]: RegisteredSchools.UNAVAILABLE,
      });
      await ChoicePage.openList(language, expected);
      ChoicePage.choose(CEREZOS.name);

      // Act
      ChoicePage.press(expected.seeStudents);

      // Assert
      await ChoicePage.eventually(() =>
        expect(ChoicePage.texts("alert")).toEqual([expected.studentsError]),
      );
      expect(ChoicePage.text()).toContain(expected.threeCompanies);

      // Act
      ServerFake.answerEach(RegisteredSchools.ANSWERS);
      ChoicePage.press(expected.seeStudents);
      await ChoicePage.showsHeading(expected.studentsHeading);

      // Assert
      expect(ChoicePage.studentNames()).toEqual(STUDENT_NAMES);
    },
  );
});
