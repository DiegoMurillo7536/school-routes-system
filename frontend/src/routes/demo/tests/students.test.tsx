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
import { ExpectedFieldErrors } from "@/routes/demo/tests/ExpectedFieldErrors.testSupport";
import {
  ColegioMarAzul,
  ExpectedSchoolPage,
} from "@/routes/demo/tests/ExpectedSchool.testSupport";
import {
  type EnteredStudent,
  ExpectedMoreStudents,
  ExpectedNoStudents,
  ExpectedStudentDrawing,
  ExpectedStudentRegistration,
  FailedStudentSaving,
  FakeStudentData,
  RejectedStudentValue,
  SaraMolina,
  type StudentRegistrationExample,
  TakenStudentDocument,
} from "@/routes/demo/tests/ExpectedStudent.testSupport";
import { ServerFake } from "@/routes/demo/tests/ServerFake.testSupport";
import { BrowserFake } from "@/shared/tests/BrowserFake.testSupport";

/** Saves "Colegio Mar Azul" as a visitor does, uses the pages of its students and reads what they show. */
class StudentPage {
  /** Open the school simulation in that language, save the school with its companies and wait for the student form. */
  static async open(
    language: string,
    { school }: StudentRegistrationExample,
  ) {
    BrowserFake.prefer(language);
    BrowserFake.openPath(ExpectedSchoolPage.PATH);
    render(<App />);
    StudentPage.type(screen.getByRole("main"), {
      [school.nameField]: ColegioMarAzul.NAME,
    });
    StudentPage.press(school.next);
    await screen.findAllByRole("checkbox");
    ColegioMarAzul.COMPANIES.forEach((company) =>
      fireEvent.click(
        screen.getByRole("checkbox", {
          name: (label) => label.includes(company),
        }),
      ),
    );
    StudentPage.press(school.save);
    await StudentPage.showsHeading(school.studentHeading);
  }

  /** Wait until the main heading is that one and, if it never is, fail with the assertion error instead of a page dump. */
  static async showsHeading(heading: string) {
    await waitFor(
      () =>
        expect(
          screen.getByRole("heading", { level: 1 }).textContent,
          "the main heading",
        ).toBe(heading),
      { onTimeout: (error) => error },
    );
  }

  /** Press the button with that name. */
  static press(name: string) {
    fireEvent.click(screen.getByRole("button", { name }));
  }

  /** Check that there is one button with that name, failing without a page dump, and press it. */
  static pressOnly(name: string) {
    expect(
      screen.queryAllByRole("button", { name }),
      `the buttons "${name}"`,
    ).toHaveLength(1);
    StudentPage.press(name);
  }

  /** Ask for fake data and return the student that the form then holds. */
  static fillWithFakeData(): EnteredStudent {
    StudentPage.pressOnly(FakeStudentData.BUTTON);
    const [name, document, course, parentName, phone, parentDocument] =
      StudentPage.fieldValues();
    const schedule = StudentPage.schedules(
      ExpectedStudentRegistration.SPANISH,
    ).find(({ chosen }) => chosen)?.name;
    return {
      name,
      document,
      course,
      parentName,
      phone,
      parentDocument,
      schedule,
    };
  }

  /** Type each value in the field with that label inside that part of the page. */
  static type(part: HTMLElement, valuesByLabel: Record<string, string>) {
    Object.entries(valuesByLabel).forEach(([label, value]) =>
      fireEvent.change(within(part).getByRole("textbox", { name: label }), {
        target: { value },
      }),
    );
  }

  /** Return the group of fields with that name. */
  static group(name: string) {
    return screen.getByRole("group", { name });
  }

  /** Return the schedules inside the group of the student, with whether each one is chosen, in page order. */
  static schedules({ studentGroup, scheduleGroup }: StudentRegistrationExample) {
    const schedule = within(StudentPage.group(studentGroup)).getByRole(
      "group",
      { name: scheduleGroup },
    );
    return within(schedule)
      .getAllByRole<HTMLInputElement>("radio")
      .map((radio) => ({
        name: radio.labels?.[0]?.textContent,
        chosen: radio.checked,
      }));
  }

  /** Fill in the student and the parent, each in its group, and choose the schedule. */
  static fillIn(student: StudentRegistrationExample) {
    StudentPage.fillInTexts(student);
    StudentPage.choose(student.chosenSchedule);
  }

  /** Fill in the texts of the student and the parent, each in its group. */
  static fillInTexts({ typed }: StudentRegistrationExample) {
    Object.entries(typed).forEach(([group, values]) =>
      StudentPage.type(StudentPage.group(group), values),
    );
  }

  /** Choose the schedule with that name. */
  static choose(schedule: string) {
    fireEvent.click(screen.getByRole("radio", { name: schedule }));
  }

  /** Fill in the form and save the student, which gets that id from the server, and wait for the page with the students. */
  static async register(student: StudentRegistrationExample, id: number) {
    ServerFake.answerEach(SaraMolina.answersWith(id));
    StudentPage.fillIn(student);
    StudentPage.press(student.save);
    await StudentPage.showsHeading(student.saved.heading);
  }

  /** Open the form again from the page with the students. */
  static async openAnother() {
    StudentPage.pressOnly(ExpectedMoreStudents.ANOTHER);
    await StudentPage.showsHeading(
      ExpectedStudentRegistration.SPANISH.school.studentHeading,
    );
  }

  /** Return the text that each text field holds, in page order. */
  static fieldValues() {
    return screen
      .getAllByRole<HTMLInputElement>("textbox")
      .map(({ value }) => value);
  }

  /** Return the text that describes the group of schedules, or "" if nothing does, and the schedule with the keyboard focus, or null if none has it. */
  static scheduleError({ scheduleGroup }: StudentRegistrationExample) {
    const group = StudentPage.group(scheduleGroup);
    const focused = within(group)
      .getAllByRole<HTMLInputElement>("radio")
      .find((radio) => radio === document.activeElement);
    return {
      error: AccessibleDescription.of(group),
      focused: focused?.labels?.[0]?.textContent ?? null,
    };
  }

  /** Return each text field marked as invalid, by its group and its label, with the text that describes it and whether it has the keyboard focus. */
  static errors({ typed }: StudentRegistrationExample) {
    return Object.keys(typed).flatMap((group) =>
      within(StudentPage.group(group))
        .getAllByRole<HTMLInputElement>("textbox")
        .filter((field) => field.getAttribute("aria-invalid") === "true")
        .map((field) => ({
          group,
          label: field.labels?.[0]?.textContent,
          error: AccessibleDescription.of(field),
          focused: field === document.activeElement,
        })),
    );
  }

  /** Return the colors of the child on the card beside the form, from back to front. */
  static cardLook() {
    return StudentPage.portraitColors(
      within(screen.getByRole("main")).getByRole("img"),
    );
  }

  /** Return the colors of the child beside that name in the list, from back to front. */
  static listLook(name: string) {
    const items = screen.getAllByRole("listitem");
    const item = items.find(
      (listItem) => within(listItem).queryByRole("heading", { name }) !== null,
    );
    return StudentPage.portraitColors(item);
  }

  /** Return the colors of the portrait inside that element, which is an SVG of its own, and check that there is one with several colors. */
  private static portraitColors(element?: HTMLElement) {
    const pieces =
      element?.querySelectorAll(":scope svg [fill], :scope svg [stroke]") ?? [];
    const colors = [...pieces].map((piece) => ({
      fill: piece.getAttribute("fill"),
      stroke: piece.getAttribute("stroke"),
    }));
    expect(
      new Set(colors.map(({ fill }) => fill)).size,
      "the colors of a portrait",
    ).toBeGreaterThan(3);
    return colors;
  }

  /** Return the requests that asked the server to save a student. */
  static async savingRequests() {
    const requests = await ServerFake.receivedRequests();
    return requests.filter(({ path }) => path === SaraMolina.PATH);
  }

  /** Return the headings of each student in the list and which of those details it has, in page order. */
  static students(details: string[]) {
    return within(screen.getByRole("main"))
      .getAllByRole("listitem")
      .map((item) => ({
        headings: within(item)
          .getAllByRole("heading")
          .map((heading) => heading.textContent),
        details: details.filter((detail) => item.textContent.includes(detail)),
      }));
  }

  /** Return the headings below the title, the text of every status message that says something and how many students are listed. */
  static listPage() {
    const main = within(screen.getByRole("main"));
    return {
      headings: main
        .queryAllByRole("heading", { level: 2 })
        .map((heading) => heading.textContent),
      messages: screen
        .queryAllByRole("status")
        .map((status) => status.textContent)
        .filter((text) => text !== ""),
      listed: main.queryAllByRole("listitem").length,
    };
  }

  /** Return the text of every alert that says something, in page order. */
  static alertTexts() {
    return screen
      .queryAllByRole("alert")
      .map((alert) => alert.textContent)
      .filter((text) => text !== "");
  }

  /** Press the button that saves the student and wait until the page has only that alert with text. */
  static async failToSave(save: string, alert: string) {
    StudentPage.press(save);
    await waitFor(() => expect(StudentPage.alertTexts()).toEqual([alert]), {
      onTimeout: (error) => error,
    });
  }

  /** Check that the form holds what the visitor entered to register that student. */
  static keepsValuesOf(student: StudentRegistrationExample) {
    const { typed, schedules, chosenSchedule } = student;
    expect(StudentPage.fieldValues()).toEqual(
      Object.values(typed).flatMap((values) => Object.values(values)),
    );
    expect(StudentPage.schedules(student)).toEqual(
      schedules.map((name) => ({ name, chosen: name === chosenSchedule })),
    );
  }

  /** Return each drawing of the main part that has a name, with the texts painted on it in alphabetical order. */
  static drawings() {
    return within(screen.getByRole("main"))
      .queryAllByRole("img")
      .map((drawing) => ({
        name: drawing.getAttribute("aria-label"),
        texts: [...drawing.querySelectorAll("text")]
          .map((text) => text.textContent)
          .sort(),
      }));
  }
}

/** One way in which saving a student fails without the visitor having done anything wrong: what happens, how to make the server fake do it, and the language to check it in with its alert. */
interface SavingFailureRow {
  situation: string;
  arrangeFailure: () => void;
  language: string;
  expected: StudentRegistrationExample;
  alert: string;
}

/** The ways in which saving a student fails without the visitor having done anything wrong. */
class SavingFailureExample {
  static readonly ROWS: SavingFailureRow[] = [
    {
      situation: "the server answers 503",
      /** Make the server answer that it is unavailable. */
      arrangeFailure: () => ServerFake.answerEach(FailedStudentSaving.ANSWERS),
      language: "es",
      expected: ExpectedStudentRegistration.SPANISH,
      alert: FailedStudentSaving.SPANISH_ALERT,
    },
    {
      situation: "the server cannot be reached",
      /** Make every request fail before it reaches the server. */
      arrangeFailure: () => ServerFake.loseConnection(),
      language: "en",
      expected: ExpectedStudentRegistration.ENGLISH,
      alert: FailedStudentSaving.ENGLISH_ALERT,
    },
  ];
}

afterEach(() => {
  ServerFake.reset();
  BrowserFake.reset();
});

describe("#64 S1.3 Register the first student on the page", () => {
  it.each(ExpectedStudentRegistration.LANGUAGE_ROWS)(
    "#64 S1.3 opens the student form once the school is saved, saves the student and shows it, in $name",
    async ({ language, expected }) => {
      // Arrange
      const { school, notice, schedules, save, saved } = expected;
      ServerFake.answerEach(SaraMolina.ANSWERS);

      // Act
      await StudentPage.open(language, expected);

      // Assert
      expect(document.activeElement?.textContent, "the focused text").toBe(
        school.studentHeading,
      );
      expect(screen.queryByText(notice), "the notice").not.toBeNull();
      expect(StudentPage.schedules(expected)).toEqual(
        schedules.map((name) => ({ name, chosen: false })),
      );

      // Act
      StudentPage.fillIn(expected);
      StudentPage.press(save);
      await StudentPage.showsHeading(saved.heading);

      // Assert
      expect(await StudentPage.savingRequests()).toEqual([SaraMolina.REQUEST]);
      expect(screen.getByRole("status").textContent).toBe(saved.status);
      expect(screen.queryByText(notice), "the notice").toBeNull();
      expect(StudentPage.students(saved.details)).toEqual([
        { headings: [saved.name], details: saved.details },
      ]);
      const pageText = document.body.textContent;
      expect(
        SaraMolina.PRIVATE_VALUES.filter((value) => pageText.includes(value)),
        "the private values on the page",
      ).toEqual([]);
    },
  );
});

describe("#64 S1.4 See the student in the drawings", () => {
  it("#64 S1.4 shows on the card what the visitor types", async () => {
    // Arrange
    const expected = ExpectedStudentRegistration.SPANISH;
    ServerFake.answerEach(SaraMolina.ANSWERS);
    await StudentPage.open("es", expected);

    // Assert
    expect(StudentPage.drawings()).toEqual([ExpectedStudentDrawing.EMPTY_CARD]);

    // Act
    StudentPage.fillIn(expected);

    // Assert
    // The whole card, so it cannot also show the documents or the phone.
    expect(StudentPage.drawings()).toEqual([ExpectedStudentDrawing.SARA_CARD]);
  });

  it("#64 S1.4 draws the registered students in front of the school", async () => {
    // Arrange
    const expected = ExpectedStudentRegistration.SPANISH;
    ServerFake.answerEach(SaraMolina.ANSWERS);
    await StudentPage.open("es", expected);

    // Act
    StudentPage.fillIn(expected);
    StudentPage.press(expected.save);
    await StudentPage.showsHeading(expected.saved.heading);

    // Assert
    expect(StudentPage.drawings()).toEqual([
      ExpectedStudentDrawing.SCHOOL_WITH_SARA,
    ]);
  });
});

describe("#64 S2.2 Register another student on the page", () => {
  it("#64 S2.2 shows the new student before the others", async () => {
    // Arrange
    const sara = ExpectedStudentRegistration.SPANISH;
    const mateo = ExpectedMoreStudents.MATEO;
    const [saraId, mateoId] = ExpectedMoreStudents.SPACED_IDS;
    ServerFake.answerEach(ColegioMarAzul.ANSWERS);
    await StudentPage.open("es", sara);
    await StudentPage.register(sara, saraId);

    // Act
    await StudentPage.openAnother();

    // Assert
    expect(document.activeElement?.textContent, "the focused text").toBe(
      sara.school.studentHeading,
    );
    expect(StudentPage.fieldValues()).toEqual(["", "", "", "", "", ""]);
    expect(StudentPage.schedules(sara)).toEqual(
      sara.schedules.map((name) => ({ name, chosen: false })),
    );

    // Act
    await StudentPage.register(mateo, mateoId);

    // Assert
    expect(screen.getByRole("status").textContent).toBe(mateo.saved.status);
    // Of the details of Mateo, Sara only has the parent.
    expect(StudentPage.students(mateo.saved.details)).toEqual([
      { headings: [mateo.saved.name], details: mateo.saved.details },
      { headings: [sara.saved.name], details: ["Acudiente: Lucía Molina"] },
    ]);
    expect(StudentPage.drawings().map(({ name }) => name)).toEqual([
      ExpectedMoreStudents.SIBLINGS_DRAWING,
    ]);
  });

  it("#64 S2.2 shows only the newest 5", async () => {
    // Arrange
    const [first, ...others] = ExpectedMoreStudents.SIX_NAMES.map(
      (name, index) => ExpectedMoreStudents.student(name, `991234500${index}`),
    );
    ServerFake.answerEach(ColegioMarAzul.ANSWERS);
    await StudentPage.open("es", first);

    // Act
    await StudentPage.register(first, 1);
    for (const [index, student] of others.entries()) {
      await StudentPage.openAnother();
      await StudentPage.register(student, index + 2);
    }

    // Assert
    expect(
      StudentPage.students([]).flatMap(({ headings }) => headings),
    ).toEqual(ExpectedMoreStudents.NEWEST_5_NAMES);
    expect(StudentPage.drawings().map(({ name }) => name)).toEqual([
      ExpectedMoreStudents.NEWEST_5_DRAWING,
    ]);
  });

  it("#64 S2.2 draws the same child on the card and in the list", async () => {
    // Arrange
    const sara = ExpectedStudentRegistration.SPANISH;
    const mateo = ExpectedMoreStudents.MATEO;
    const [saraId, mateoId] = ExpectedMoreStudents.SPACED_IDS;
    ServerFake.answerEach(ColegioMarAzul.ANSWERS);
    await StudentPage.open("es", sara);
    const saraLook = StudentPage.cardLook();

    // Act
    await StudentPage.register(sara, saraId);

    // Assert
    expect(StudentPage.listLook(sara.saved.name)).toEqual(saraLook);

    // Act
    await StudentPage.openAnother();
    const mateoLook = StudentPage.cardLook();
    await StudentPage.register(mateo, mateoId);

    // Assert
    expect(StudentPage.listLook(mateo.saved.name)).toEqual(mateoLook);
    expect(StudentPage.listLook(sara.saved.name)).toEqual(saraLook);
  });
});

describe("#64 S3.2 Reject a repeated student document on the page", () => {
  it.each(TakenStudentDocument.LANGUAGE_ROWS)(
    "#64 S3.2 says that the document is already registered and keeps what was typed, in $name",
    async ({ language, expected, label, error }) => {
      // Arrange
      const { studentGroup } = expected;
      ServerFake.answerEach(TakenStudentDocument.ANSWERS);
      await StudentPage.open(language, expected);
      StudentPage.fillIn(expected);

      // Act
      StudentPage.press(expected.save);

      // Assert
      await waitFor(
        () =>
          expect(StudentPage.errors(expected)).toEqual([
            { group: studentGroup, label, error, focused: true },
          ]),
        { onTimeout: (failure) => failure },
      );
      StudentPage.keepsValuesOf(expected);

      // Act
      StudentPage.type(StudentPage.group(studentGroup), {
        [label]: TakenStudentDocument.NEW_DOCUMENT,
      });

      // Assert
      expect(StudentPage.errors(expected)).toEqual([]);

      // Act
      ServerFake.answerEach(SaraMolina.ANSWERS);
      StudentPage.press(expected.save);
      await StudentPage.showsHeading(expected.saved.heading);

      // Assert
      expect(StudentPage.students(expected.saved.details)).toEqual([
        { headings: [expected.saved.name], details: expected.saved.details },
      ]);
      expect(await StudentPage.savingRequests()).toEqual([
        SaraMolina.REQUEST,
        TakenStudentDocument.NEW_REQUEST,
      ]);
    },
  );
});

describe("#64 S4.2 Reject a missing field on the page", () => {
  it.each(RejectedStudentValue.EMPTY_FORM_ROWS)(
    "#64 S4.2 asks for each missing field and sends nothing, in $name",
    async ({ language, expected, required, noSchedule }) => {
      // Arrange
      ServerFake.answerEach(SaraMolina.ANSWERS);
      await StudentPage.open(language, expected);
      const [firstField] = screen.getAllByRole("textbox");
      fireEvent.change(firstField, { target: { value: "   " } });

      // Act
      StudentPage.press(expected.save);

      // Assert
      expect(StudentPage.errors(expected)).toEqual(
        RejectedStudentValue.onEveryField(expected, () => required),
      );
      expect(StudentPage.scheduleError(expected)).toEqual({
        error: noSchedule,
        focused: null,
      });
      expect(await StudentPage.savingRequests()).toEqual([]);

      // Act
      StudentPage.fillIn(expected);

      // Assert
      expect(StudentPage.errors(expected)).toEqual([]);
      expect(StudentPage.scheduleError(expected).error).toBe("");

      // Act
      StudentPage.press(expected.save);
      await StudentPage.showsHeading(expected.saved.heading);

      // Assert
      expect(await StudentPage.savingRequests()).toEqual([SaraMolina.REQUEST]);
    },
  );

  it("#64 S4.2 asks only for the schedule when the rest is filled in", async () => {
    // Arrange
    const expected = ExpectedStudentRegistration.SPANISH;
    const [firstSchedule] = expected.schedules;
    ServerFake.answerEach(SaraMolina.ANSWERS);
    await StudentPage.open("es", expected);
    StudentPage.fillInTexts(expected);

    // Act
    StudentPage.press(expected.save);

    // Assert
    expect(StudentPage.scheduleError(expected)).toEqual({
      error: RejectedStudentValue.NO_SCHEDULE,
      focused: firstSchedule,
    });
    expect(StudentPage.errors(expected)).toEqual([]);
    expect(await StudentPage.savingRequests()).toEqual([]);

    // Act
    StudentPage.choose(expected.chosenSchedule);

    // Assert
    expect(StudentPage.scheduleError(expected).error).toBe("");
  });

  it("#64 S4.2 rejects a text over its limit", async () => {
    // Arrange
    const tooLong = RejectedStudentValue.TOO_LONG;
    ServerFake.answerEach(SaraMolina.ANSWERS);
    await StudentPage.open("es", tooLong);
    StudentPage.fillIn(tooLong);

    // Act
    StudentPage.press(tooLong.save);

    // Assert
    expect(StudentPage.errors(tooLong)).toEqual(
      RejectedStudentValue.onEveryField(tooLong, (label) =>
        label === "Nombre completo"
          ? ExpectedFieldErrors.OVER_100_CHARACTERS
          : ExpectedFieldErrors.OVER_20_CHARACTERS,
      ),
    );
    expect(await StudentPage.savingRequests()).toEqual([]);
  });
});

describe("#64 S5 Fill the form with fake data", () => {
  it("#64 S5 fills the whole form with a different student each time and saves nothing", async () => {
    // Arrange
    const expected = ExpectedStudentRegistration.SPANISH;
    const [typedName] = Object.values(expected.typed[expected.studentGroup]);
    ServerFake.answerEach(SaraMolina.ANSWERS);
    await StudentPage.open("es", expected);
    const [nameField] = screen.getAllByRole("textbox");
    fireEvent.change(nameField, { target: { value: typedName } });
    StudentPage.press(expected.save);
    expect(StudentPage.errors(expected)).toHaveLength(5);

    // Act
    const first = StudentPage.fillWithFakeData();

    // Assert
    expect(first).toEqual(FakeStudentData.VALID);
    expect(first.name).not.toContain(expected.saved.name);
    expect(StudentPage.errors(expected)).toEqual([]);
    expect(StudentPage.scheduleError(expected).error).toBe("");
    expect(StudentPage.drawings()).toEqual([FakeStudentData.cardOf(first)]);

    // Act
    const second = StudentPage.fillWithFakeData();

    // Assert
    expect(second.document, "the student's document").not.toBe(first.document);
    expect(second.parentDocument, "the parent's document").not.toBe(
      first.parentDocument,
    );
    expect(await StudentPage.savingRequests()).toEqual([]);

    // Act
    StudentPage.press(expected.save);
    await StudentPage.showsHeading(expected.saved.heading);

    // Assert
    expect(await StudentPage.savingRequests()).toEqual([
      FakeStudentData.requestOf(second),
    ]);
  });

  it("#64 S5 every fake student follows the rules and the schedules vary", async () => {
    // Arrange
    ServerFake.answerEach(SaraMolina.ANSWERS);
    await StudentPage.open("es", ExpectedStudentRegistration.SPANISH);

    // Act
    const students = Array.from({ length: FakeStudentData.MANY }, () =>
      StudentPage.fillWithFakeData(),
    );

    // Assert
    students.forEach((student) => {
      expect(student).toEqual(FakeStudentData.VALID);
      expect(student.parentDocument, "the documents of one student").not.toBe(
        student.document,
      );
    });
    const schedules = new Set(students.map(({ schedule }) => schedule));
    expect(schedules.size, "how many schedules appear").toBeGreaterThan(1);
  });
});

describe("#64 S6 Leave the students for later", () => {
  it.each(ExpectedNoStudents.LANGUAGE_ROWS)(
    "#64 S6 says that the school has no students and offers to register one, in $name",
    async ({ language, expected, noStudents }) => {
      // Arrange
      const { school, schedules, saved } = expected;
      ServerFake.answerEach(SaraMolina.ANSWERS);
      await StudentPage.open(language, expected);
      const [nameField] = screen.getAllByRole("textbox");
      fireEvent.change(nameField, { target: { value: saved.name } });

      // Act
      StudentPage.pressOnly(noStudents.later);
      await StudentPage.showsHeading(saved.heading);

      // Assert
      expect(document.activeElement?.textContent, "the focused text").toBe(
        saved.heading,
      );
      expect(StudentPage.listPage()).toEqual({
        headings: [noStudents.text],
        messages: [],
        listed: 0,
      });
      expect(StudentPage.drawings()).toEqual([
        { name: noStudents.drawing, texts: [ColegioMarAzul.NAME] },
      ]);
      expect(await StudentPage.savingRequests()).toEqual([]);

      // Act
      StudentPage.pressOnly(noStudents.register);
      await StudentPage.showsHeading(school.studentHeading);

      // Assert
      expect(StudentPage.fieldValues()).toEqual(["", "", "", "", "", ""]);
      expect(StudentPage.schedules(expected)).toEqual(
        schedules.map((name) => ({ name, chosen: false })),
      );
    },
  );

  it("#64 S6 keeps the registered students and says nothing about the last saved one after leaving another for later", async () => {
    // Arrange
    const sara = ExpectedStudentRegistration.SPANISH;
    ServerFake.answerEach(SaraMolina.ANSWERS);
    await StudentPage.open("es", sara);
    await StudentPage.register(sara, 1);
    await StudentPage.openAnother();

    // Act
    StudentPage.pressOnly(ExpectedNoStudents.SPANISH.later);
    await StudentPage.showsHeading(sara.saved.heading);

    // Assert
    expect(StudentPage.listPage()).toEqual({
      headings: [sara.saved.name],
      messages: [],
      listed: 1,
    });
  });
});

describe("#64 S7.2 Keep the data when the service fails on the page", () => {
  it.each(SavingFailureExample.ROWS)(
    "#64 S7.2 asks to try again, keeps what was typed and saves it once the server works, when $situation",
    async ({ arrangeFailure, language, expected, alert }) => {
      // Arrange
      const { save, saved } = expected;
      ServerFake.answerEach(SaraMolina.ANSWERS);
      await StudentPage.open(language, expected);
      StudentPage.fillIn(expected);
      arrangeFailure();

      // Act
      await StudentPage.failToSave(save, alert);

      // Assert
      StudentPage.keepsValuesOf(expected);
      expect(StudentPage.errors(expected)).toEqual([]);

      // Act
      ServerFake.answerEach(SaraMolina.ANSWERS);
      StudentPage.press(save);
      await StudentPage.showsHeading(saved.heading);

      // Assert
      expect(await StudentPage.savingRequests()).toEqual([
        SaraMolina.REQUEST,
        SaraMolina.REQUEST,
      ]);
      expect(StudentPage.students(saved.details)).toEqual([
        { headings: [saved.name], details: saved.details },
      ]);
    },
  );

  it("#64 S7.2 removes the alert when the form is filled with fake data or saved with a field missing", async () => {
    // Arrange
    const expected = ExpectedStudentRegistration.SPANISH;
    const { SPANISH_ALERT } = FailedStudentSaving;
    ServerFake.answerEach(FailedStudentSaving.ANSWERS);
    await StudentPage.open("es", expected);
    StudentPage.fillIn(expected);
    await StudentPage.failToSave(expected.save, SPANISH_ALERT);

    // Act
    StudentPage.fillWithFakeData();

    // Assert
    expect(StudentPage.alertTexts()).toEqual([]);

    // Arrange
    await StudentPage.failToSave(expected.save, SPANISH_ALERT);
    const [nameField] = screen.getAllByRole("textbox");
    fireEvent.change(nameField, { target: { value: "" } });

    // Act
    StudentPage.press(expected.save);

    // Assert
    expect(StudentPage.errors(expected)).toHaveLength(1);
    expect(StudentPage.alertTexts()).toEqual([]);
  });

  it("#64 S7.2 sends one request at a time", async () => {
    // Arrange
    const expected = ExpectedStudentRegistration.SPANISH;
    const { school, save, saved } = expected;
    ServerFake.answerEach(SaraMolina.ANSWERS);
    await StudentPage.open("es", expected);
    StudentPage.fillIn(expected);

    // Act
    // Nothing is awaited until the last press, so the answer cannot arrive before.
    StudentPage.press(save);
    StudentPage.press(save);
    StudentPage.press(FakeStudentData.BUTTON);
    StudentPage.keepsValuesOf(expected);
    StudentPage.press(ExpectedNoStudents.SPANISH.later);

    // Assert
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      school.studentHeading,
    );

    // Act
    await StudentPage.showsHeading(saved.heading);

    // Assert
    expect(await StudentPage.savingRequests()).toEqual([SaraMolina.REQUEST]);
    expect(StudentPage.students(saved.details)).toEqual([
      { headings: [saved.name], details: saved.details },
    ]);
  });
});
