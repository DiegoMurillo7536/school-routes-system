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
import { CompanySelection } from "@/routes/demo/tests/ExpectedBus.testSupport";
import {
  ExpectedCompanyStudents,
  ExpectedNoCompanyStudents,
  RejectedRoute,
  RutasDelValleStudents,
  TakenCompanyStudentDocument,
} from "@/routes/demo/tests/ExpectedCompanyStudents.testSupport";
import {
  FakeStudentData,
  TakenStudentDocument,
} from "@/routes/demo/tests/ExpectedStudent.testSupport";
import {
  type ServerAnswer,
  ServerFake,
} from "@/routes/demo/tests/ServerFake.testSupport";
import { BrowserFake } from "@/shared/tests/BrowserFake.testSupport";

/** The texts of the pages in one language. */
type CompanyTexts = typeof ExpectedCompanyStudents.SPANISH;

/** Uses the pages of the students of "Rutas del Valle" as a visitor does and reads what they show. */
class CompanyStudentsPage {
  /** Open the simulation in that language, choose the company from the list and wait for its buses. */
  static async openBuses(
    language = "es",
    expected: CompanyTexts = ExpectedCompanyStudents.SPANISH,
    answers: Record<string, ServerAnswer> = RutasDelValleStudents.ANSWERS,
  ) {
    ServerFake.answerEach(answers);
    BrowserFake.prefer(language);
    BrowserFake.openPath(CompanySelection.PATH);
    render(<App />);
    CompanyStudentsPage.press(expected.chooseExisting);
    await CompanyStudentsPage.eventually(() =>
      expect(screen.queryAllByRole("radio")).toHaveLength(5),
    );
    CompanyStudentsPage.choose(CompanySelection.COMPANY);
    CompanyStudentsPage.press(expected.useCompany);
    await CompanyStudentsPage.showsBuses(expected);
  }

  /** Open the simulation in that language and go to the students of the company. */
  static async openList(
    language = "es",
    expected: CompanyTexts = ExpectedCompanyStudents.SPANISH,
    answers: Record<string, ServerAnswer> = RutasDelValleStudents.ANSWERS,
  ) {
    await CompanyStudentsPage.openBuses(language, expected, answers);
    CompanyStudentsPage.press(expected.seeStudents);
    await CompanyStudentsPage.showsHeading(expected.listHeading);
  }

  /** Open the simulation in that language and go to the form to register a student. */
  static async openForm(
    language = "es",
    expected: CompanyTexts = ExpectedCompanyStudents.SPANISH,
  ) {
    await CompanyStudentsPage.openList(language, expected);
    CompanyStudentsPage.press(expected.registerAnother);
    await CompanyStudentsPage.showsHeading(expected.formHeading);
  }

  /** Wait until the check passes and, if it never does, fail with its assertion error instead of a page dump. */
  static async eventually(check: () => void) {
    await waitFor(check, { onTimeout: (error) => error });
  }

  /** Wait until the page has a heading with that text. */
  static async showsHeading(heading: string) {
    await CompanyStudentsPage.eventually(() =>
      expect(
        screen.queryAllByRole("heading").map(({ textContent }) => textContent),
        "the headings",
      ).toContain(heading),
    );
  }

  /** Wait until the page lists exactly the buses of the company. */
  static async showsBuses({ busesHeading }: CompanyTexts) {
    await CompanyStudentsPage.showsHeading(busesHeading);
    const plates = RutasDelValleStudents.BUSES.map(({ plate }) => plate);
    await CompanyStudentsPage.eventually(() =>
      expect(CompanyStudentsPage.itemsWith(plates)).toEqual(
        plates.map((plate) => [plate]),
      ),
    );
  }

  /** Check that there is one button with that name, failing without a page dump, and press it. */
  static press(name: string) {
    const buttons = screen.queryAllByRole("button", { name });
    expect(buttons, `the buttons "${name}"`).toHaveLength(1);
    fireEvent.click(buttons[0]);
  }

  /** Choose the radio whose label includes that text. */
  static choose(text: string) {
    fireEvent.click(
      screen.getByRole("radio", { name: (label) => label.includes(text) }),
    );
  }

  /** Choose "Colegio Mar Azul" and the bus "TRB 482". */
  static chooseRoute() {
    CompanyStudentsPage.choose(RutasDelValleStudents.MAR_AZUL.name);
    CompanyStudentsPage.choose(RutasDelValleStudents.TRB_482.plate);
  }

  /** Fill in the whole form to register "Sara Molina" in "Colegio Mar Azul" and the bus "TRB 482". */
  static fillIn({ sara }: CompanyTexts) {
    CompanyStudentsPage.chooseRoute();
    Object.entries(sara.typed).forEach(([group, values]) =>
      Object.entries(values).forEach(([label, value]) =>
        fireEvent.change(CompanyStudentsPage.field(group, label), {
          target: { value },
        }),
      ),
    );
    fireEvent.click(screen.getByRole("radio", { name: sara.chosenSchedule }));
  }

  /** Return the text field with that label in the group with that name. */
  static field(group: string, label: string) {
    return within(screen.getByRole("group", { name: group })).getByRole(
      "textbox",
      { name: label },
    );
  }

  /** Return the radio group with that name, which must be inside the group of the route. */
  static routeGroup(name: string, { routeGroup }: CompanyTexts) {
    return within(screen.getByRole("group", { name: routeGroup })).getByRole(
      "group",
      { name },
    );
  }

  /** Return the radios of the group of the route with that name, in page order. */
  static radios(name: string, expected: CompanyTexts) {
    return within(
      CompanyStudentsPage.routeGroup(name, expected),
    ).getAllByRole<HTMLInputElement>("radio");
  }

  /** Return the label of each option of the group of the route with that name, in page order. */
  static options(name: string, expected: CompanyTexts) {
    return CompanyStudentsPage.radios(name, expected).map(
      (radio) => radio.labels?.[0]?.textContent ?? "",
    );
  }

  /** Return the position of each chosen option of the group of the route with that name. */
  static chosenPositions(name: string, expected: CompanyTexts) {
    return CompanyStudentsPage.radios(name, expected).flatMap(
      (radio, position) => (radio.checked ? [position] : []),
    );
  }

  /** Return the text that describes each group of the route to a screen reader, or "" if nothing does. */
  static routeErrors(expected: CompanyTexts) {
    return [expected.schoolGroup, expected.busGroup].map((name) =>
      AccessibleDescription.of(CompanyStudentsPage.routeGroup(name, expected)),
    );
  }

  /** Check that the text fields hold what the visitor typed to register "Sara Molina". */
  static keepsTyped({ sara }: CompanyTexts) {
    expect(
      screen
        .getAllByRole<HTMLInputElement>("textbox")
        .map(({ value }) => value),
      "the typed texts",
    ).toEqual(
      Object.values(sara.typed).flatMap((values) => Object.values(values)),
    );
  }

  /** Return which of those texts each item of the list has, in page order. */
  static itemsWith(texts: string[]) {
    return within(screen.getByRole("main"))
      .queryAllByRole("listitem")
      .map((item) => texts.filter((text) => item.textContent.includes(text)));
  }

  /** Return the names of the drawings of the main part. */
  static drawingNames() {
    return within(screen.getByRole("main"))
      .queryAllByRole("img")
      .map((drawing) => drawing.getAttribute("aria-label"));
  }

  /** Return which of those texts are painted on the card of the student. */
  static paintedOnCard(texts: string[]) {
    const painted = [
      ...within(screen.getByRole("main"))
        .getByRole("img")
        .querySelectorAll("text"),
    ].map((text) => text.textContent);
    return texts.filter((text) => painted.includes(text));
  }

  /** Wait until the only alert that says something is that one. */
  static async showsAlert(alert: string) {
    await CompanyStudentsPage.eventually(() =>
      expect(
        screen
          .queryAllByRole("alert")
          .map(({ textContent }) => textContent)
          .filter((text) => text !== ""),
        "the alerts",
      ).toEqual([alert]),
    );
  }

  /** Wait for the list with "Sara Molina", just saved, before the 4 newest of the others, each one with its school and its bus. */
  static async showsSaved(expected: CompanyTexts) {
    const { listHeading, sara, saraRoute, olderRoute } = expected;
    const { FIVE_NAMES } = RutasDelValleStudents;
    await CompanyStudentsPage.showsHeading(listHeading);
    expect(screen.getByRole("status").textContent).toBe(sara.saved.status);
    expect(
      CompanyStudentsPage.itemsWith([
        sara.saved.name,
        ...sara.saved.details,
        ...FIVE_NAMES,
        saraRoute,
        olderRoute,
      ]),
    ).toEqual([
      [sara.saved.name, ...sara.saved.details, saraRoute],
      ...FIVE_NAMES.slice(0, 4).map((name) => [name, olderRoute]),
    ]);
  }

  /** Return the requests that asked the server to save something. */
  static async savingRequests() {
    const requests = await ServerFake.receivedRequests();
    return requests.filter(({ method }) => method === "POST");
  }
}

/** One way in which loading the students fails: what happens and how to make the server fake do it, and the language to check it in. */
interface StudentsFailureRow {
  situation: string;
  arrangeFailure: () => void;
  language: string;
  expected: CompanyTexts;
}

/** The ways in which loading what the pages need fails. */
class LoadingFailureExample {
  static readonly STUDENTS_ROWS: StudentsFailureRow[] = [
    {
      situation: "the server answers 503",
      /** Make the server answer that it is unavailable when asked for the students. */
      arrangeFailure: () =>
        LoadingFailureExample.makeUnavailable(RutasDelValleStudents.PATH),
      language: "es",
      expected: ExpectedCompanyStudents.SPANISH,
    },
    {
      situation: "the server cannot be reached",
      /** Make every request fail before it reaches the server. */
      arrangeFailure: () => ServerFake.loseConnection(),
      language: "en",
      expected: ExpectedCompanyStudents.ENGLISH,
    },
  ];
  static readonly OPTIONS_ROWS = [
    {
      failing: "schools",
      path: RutasDelValleStudents.SCHOOLS_PATH,
      language: "es",
      expected: ExpectedCompanyStudents.SPANISH,
    },
    {
      failing: "buses",
      path: RutasDelValleStudents.BUSES_PATH,
      language: "en",
      expected: ExpectedCompanyStudents.ENGLISH,
    },
  ];

  /** Make the server answer 503 to asking for that path, and as usual to the rest. */
  static makeUnavailable(path: string) {
    ServerFake.answerEach(
      RutasDelValleStudents.answersWith({
        [`GET ${path}`]: RutasDelValleStudents.UNAVAILABLE,
      }),
    );
  }
}

afterEach(() => {
  ServerFake.reset();
  BrowserFake.reset();
});

describe("#71 S1 Register a student in a bus of the company", () => {
  it.each(ExpectedCompanyStudents.LANGUAGE_ROWS)(
    "#71 S1 saves the student with the school and the bus and shows it first, in $name",
    async ({ language, expected }) => {
      // Arrange
      await CompanyStudentsPage.openForm(language, expected);

      // Act
      CompanyStudentsPage.fillIn(expected);
      CompanyStudentsPage.press(expected.sara.save);

      // Assert
      await CompanyStudentsPage.showsSaved(expected);
      expect(await CompanyStudentsPage.savingRequests()).toEqual([
        RutasDelValleStudents.REQUEST,
      ]);
    },
  );

  it.each(ExpectedCompanyStudents.LANGUAGE_ROWS)(
    "#71 S1 shows the chosen school and bus on the card, in $name",
    async ({ language, expected }) => {
      // Arrange
      const { noSchoolOnCard, noBusOnCard, busGroup } = expected;
      const { MAR_AZUL, TRB_482 } = RutasDelValleStudents;
      const texts = [
        busGroup,
        noSchoolOnCard,
        noBusOnCard,
        MAR_AZUL.name,
        TRB_482.plate,
      ];
      await CompanyStudentsPage.openForm(language, expected);
      expect(CompanyStudentsPage.paintedOnCard(texts)).toEqual([
        busGroup,
        noSchoolOnCard,
        noBusOnCard,
      ]);

      // Act
      CompanyStudentsPage.chooseRoute();

      // Assert
      expect(CompanyStudentsPage.paintedOnCard(texts)).toEqual([
        busGroup,
        MAR_AZUL.name,
        TRB_482.plate,
      ]);
    },
  );

  it("#71 S1 also chooses an offered school and bus with the fake data", async () => {
    // Arrange
    const expected = ExpectedCompanyStudents.SPANISH;
    const { SCHOOLS, BUSES } = RutasDelValleStudents;
    await CompanyStudentsPage.openForm();

    // Act
    CompanyStudentsPage.press(FakeStudentData.BUTTON);

    // Assert
    const schools = CompanyStudentsPage.chosenPositions(
      expected.schoolGroup,
      expected,
    );
    const buses = CompanyStudentsPage.chosenPositions(
      expected.busGroup,
      expected,
    );
    expect(schools, "the chosen schools").toHaveLength(1);
    expect(buses, "the chosen buses").toHaveLength(1);

    // Act
    CompanyStudentsPage.press(expected.sara.save);
    await CompanyStudentsPage.showsHeading(expected.listHeading);

    // Assert
    const [request] = await CompanyStudentsPage.savingRequests();
    expect(request.body).toMatchObject({
      school_id: SCHOOLS[schools[0]].id,
      bus_id: BUSES[buses[0]].id,
    });
  });
});

describe("#71 S2 See the students of the company", () => {
  it.each(ExpectedCompanyStudents.LANGUAGE_ROWS)(
    "#71 S2 lists them with their school and their bus and goes back to the buses, in $name",
    async ({ language, expected }) => {
      // Arrange
      const { seeStudents, listHeading, olderRoute, drawing } = expected;
      const { FIVE_NAMES } = RutasDelValleStudents;
      await CompanyStudentsPage.openBuses(language, expected);

      // Act
      CompanyStudentsPage.press(seeStudents);
      await CompanyStudentsPage.showsHeading(listHeading);

      // Assert
      expect(
        CompanyStudentsPage.itemsWith([...FIVE_NAMES, olderRoute]),
      ).toEqual(FIVE_NAMES.map((name) => [name, olderRoute]));
      expect(CompanyStudentsPage.drawingNames()).toEqual([drawing]);

      // Act
      CompanyStudentsPage.press(expected.seeBuses);

      // Assert
      await CompanyStudentsPage.showsBuses(expected);
    },
  );

  it("#71 S2 offers to register the first student when there are none", async () => {
    // Arrange
    const expected = ExpectedCompanyStudents.SPANISH;
    const { TEXT, REGISTER } = ExpectedNoCompanyStudents;

    // Act
    await CompanyStudentsPage.openList(
      "es",
      expected,
      RutasDelValleStudents.answersWith({
        [`GET ${RutasDelValleStudents.PATH}`]: { status: 200, body: [] },
      }),
    );

    // Assert
    expect(screen.getByRole("main").textContent).toContain(TEXT);

    // Act
    CompanyStudentsPage.press(REGISTER);

    // Assert
    await CompanyStudentsPage.showsHeading(expected.formHeading);
  });
});

describe("#71 S3 Choose only among the schools and the buses of the company", () => {
  it("#71 S3 offers exactly those that the server sends, with none chosen", async () => {
    // Arrange
    const expected = ExpectedCompanyStudents.SPANISH;
    const { schoolGroup, busGroup } = expected;
    const { SCHOOLS, BUSES } = RutasDelValleStudents;

    // Act
    await CompanyStudentsPage.openForm();

    // Assert
    expect(CompanyStudentsPage.options(schoolGroup, expected)).toEqual(
      SCHOOLS.map(({ name }) => name),
    );
    const busDetails = BUSES.map(({ plate, model }) => [plate, model]);
    expect(
      CompanyStudentsPage.options(busGroup, expected).map((label) =>
        busDetails.flat().filter((detail) => label.includes(detail)),
      ),
    ).toEqual(busDetails);
    [schoolGroup, busGroup].forEach((group) =>
      expect(
        CompanyStudentsPage.chosenPositions(group, expected),
        `the chosen options of "${group}"`,
      ).toEqual([]),
    );
  });
});

describe("#71 S4 Ask for the school and the bus", () => {
  it.each(ExpectedCompanyStudents.LANGUAGE_ROWS)(
    "#71 S4 says that both are missing, sends nothing and removes each error once it is chosen, in $name",
    async ({ language, expected }) => {
      // Arrange
      const { schoolGroup, schoolMissing, busMissing, sara } = expected;
      const { MAR_AZUL, TRB_482 } = RutasDelValleStudents;
      await CompanyStudentsPage.openForm(language, expected);

      // Act
      CompanyStudentsPage.press(sara.save);

      // Assert
      expect(CompanyStudentsPage.routeErrors(expected)).toEqual([
        schoolMissing,
        busMissing,
      ]);
      expect(
        CompanyStudentsPage.radios(schoolGroup, expected).indexOf(
          document.activeElement as HTMLInputElement,
        ),
        "the position of the focused school",
      ).toBe(0);
      expect(await CompanyStudentsPage.savingRequests()).toEqual([]);

      // Act
      CompanyStudentsPage.choose(MAR_AZUL.name);

      // Assert
      expect(CompanyStudentsPage.routeErrors(expected)).toEqual([
        "",
        busMissing,
      ]);

      // Act
      CompanyStudentsPage.choose(TRB_482.plate);

      // Assert
      expect(CompanyStudentsPage.routeErrors(expected)).toEqual(["", ""]);
    },
  );
});

describe("#71 S5 Explain that no school works with the company", () => {
  it.each(ExpectedCompanyStudents.LANGUAGE_ROWS)(
    "#71 S5 shows no form and goes back to the students, in $name",
    async ({ language, expected }) => {
      // Arrange
      await CompanyStudentsPage.openList(
        language,
        expected,
        RutasDelValleStudents.answersWith({
          [`GET ${RutasDelValleStudents.SCHOOLS_PATH}`]: {
            status: 200,
            body: [],
          },
        }),
      );

      // Act
      CompanyStudentsPage.press(expected.registerAnother);

      // Assert
      await CompanyStudentsPage.showsHeading(expected.noSchoolsHeading);
      expect(screen.getByRole("main").textContent).toContain(
        expected.noSchoolsText,
      );
      expect(screen.queryAllByRole("textbox"), "the fields").toEqual([]);

      // Act
      CompanyStudentsPage.press(expected.backToStudents);

      // Assert
      await CompanyStudentsPage.showsHeading(expected.listHeading);
    },
  );
});

describe("#71 S6 Reject a school or a bus that is no longer of the company", () => {
  it.each(RejectedRoute.ROWS)(
    "#71 S6 says so in the group of the $field, keeps what was typed and saves with another one, in $name",
    async (row) => {
      // Arrange
      const { language, expected, field, group, error } = row;
      await CompanyStudentsPage.openForm(language, expected);
      CompanyStudentsPage.fillIn(expected);
      ServerFake.answerEach(RutasDelValleStudents.answersRejecting(field));

      // Act
      CompanyStudentsPage.press(expected.sara.save);

      // Assert
      await CompanyStudentsPage.eventually(() =>
        expect(CompanyStudentsPage.routeErrors(expected)).toEqual(
          [expected.schoolGroup, expected.busGroup].map((name) =>
            name === group ? error : "",
          ),
        ),
      );
      expect(
        CompanyStudentsPage.routeGroup(group, expected).contains(
          document.activeElement,
        ),
        "whether the focus is in the group",
      ).toBe(true);
      CompanyStudentsPage.keepsTyped(expected);

      // Act
      ServerFake.answerEach(RutasDelValleStudents.ANSWERS);
      CompanyStudentsPage.choose(row.otherOption);
      CompanyStudentsPage.press(expected.sara.save);
      await CompanyStudentsPage.showsHeading(expected.listHeading);

      // Assert
      expect(await CompanyStudentsPage.savingRequests()).toEqual([
        RutasDelValleStudents.REQUEST,
        row.newRequest,
      ]);
    },
  );
});

describe("#71 S7 Reject a repeated document", () => {
  it("#71 S7 says so in its field and saves with another document, the same school and the same bus", async () => {
    // Arrange
    const expected = ExpectedCompanyStudents.SPANISH;
    const { LABEL, ERROR, NEW_REQUEST } = TakenCompanyStudentDocument;
    await CompanyStudentsPage.openForm();
    CompanyStudentsPage.fillIn(expected);
    const field = CompanyStudentsPage.field(expected.sara.studentGroup, LABEL);
    ServerFake.answerEach(
      RutasDelValleStudents.answersRejecting("student.document"),
    );

    // Act
    CompanyStudentsPage.press(expected.sara.save);

    // Assert
    await CompanyStudentsPage.eventually(() =>
      expect(AccessibleDescription.of(field)).toBe(ERROR),
    );
    expect(document.activeElement, "the focused element").toBe(field);

    // Act
    ServerFake.answerEach(RutasDelValleStudents.ANSWERS);
    fireEvent.change(field, {
      target: { value: TakenStudentDocument.NEW_DOCUMENT },
    });
    CompanyStudentsPage.press(expected.sara.save);

    // Assert
    await CompanyStudentsPage.showsSaved(expected);
    expect(await CompanyStudentsPage.savingRequests()).toEqual([
      RutasDelValleStudents.REQUEST,
      NEW_REQUEST,
    ]);
  });
});

describe("#71 S8 Try again when the service fails", () => {
  it.each(LoadingFailureExample.STUDENTS_ROWS)(
    "#71 S8 says that the students cannot be loaded and opens them once the server works, when $situation",
    async ({ arrangeFailure, language, expected }) => {
      // Arrange
      await CompanyStudentsPage.openBuses(language, expected);
      arrangeFailure();

      // Act
      CompanyStudentsPage.press(expected.seeStudents);

      // Assert
      await CompanyStudentsPage.showsAlert(expected.studentsFailed);
      await CompanyStudentsPage.showsBuses(expected);

      // Act
      ServerFake.answerEach(RutasDelValleStudents.ANSWERS);
      CompanyStudentsPage.press(expected.seeStudents);

      // Assert
      await CompanyStudentsPage.showsHeading(expected.listHeading);
    },
  );

  it.each(LoadingFailureExample.OPTIONS_ROWS)(
    "#71 S8 says that the schools and the buses cannot be loaded and shows the form once the server works, when the $failing fail",
    async ({ path, language, expected }) => {
      // Arrange
      await CompanyStudentsPage.openList(language, expected);
      LoadingFailureExample.makeUnavailable(path);

      // Act
      CompanyStudentsPage.press(expected.registerAnother);

      // Assert
      await CompanyStudentsPage.showsAlert(expected.optionsFailed);
      expect(screen.queryAllByRole("textbox"), "the fields").toEqual([]);

      // Act
      ServerFake.answerEach(RutasDelValleStudents.ANSWERS);
      CompanyStudentsPage.press(expected.retry);

      // Assert
      await CompanyStudentsPage.eventually(() =>
        expect(screen.queryAllByRole("textbox"), "the fields").toHaveLength(6),
      );
      await CompanyStudentsPage.showsHeading(expected.formHeading);
    },
  );

  it("#71 S8 keeps the form when the student cannot be saved and saves it once the server works", async () => {
    // Arrange
    const expected = ExpectedCompanyStudents.SPANISH;
    await CompanyStudentsPage.openForm();
    CompanyStudentsPage.fillIn(expected);
    ServerFake.answerEach(
      RutasDelValleStudents.answersWith({
        [`POST ${RutasDelValleStudents.PATH}`]:
          RutasDelValleStudents.UNAVAILABLE,
      }),
    );

    // Act
    CompanyStudentsPage.press(expected.sara.save);

    // Assert
    await CompanyStudentsPage.showsAlert(expected.savingFailed);
    CompanyStudentsPage.keepsTyped(expected);

    // Act
    ServerFake.answerEach(RutasDelValleStudents.ANSWERS);
    CompanyStudentsPage.press(expected.sara.save);

    // Assert
    await CompanyStudentsPage.showsSaved(expected);
    expect(await CompanyStudentsPage.savingRequests()).toEqual([
      RutasDelValleStudents.REQUEST,
      RutasDelValleStudents.REQUEST,
    ]);
  });
});
