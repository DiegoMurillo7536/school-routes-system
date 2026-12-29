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
import { RutasDelValle } from "@/routes/demo/tests/CompanyRegistrations.testSupport";
import {
  AnotherBus,
  type BusStepExample,
  BusTry215,
  CompanySelection,
  EnglishBusRegistration,
  type EnteredBusStep,
  ExistingBuses,
  ExpectedBusDrawing,
  ExpectedBusesFailure,
  ExpectedBusPage,
  ExpectedNoBuses,
  FailedBusSaving,
  FakeBusData,
  RejectedBusValue,
  type RejectedBusValueRow,
  SpanishBusRegistration,
  TakenBusValue,
  type TakenBusValueRow,
} from "@/routes/demo/tests/ExpectedBus.testSupport";
import { ExpectedFieldErrors } from "@/routes/demo/tests/ExpectedFieldErrors.testSupport";
import {
  type ServerAnswer,
  ServerFake,
} from "@/routes/demo/tests/ServerFake.testSupport";
import { BrowserFake } from "@/shared/tests/BrowserFake.testSupport";

/** One way to select the company: what the visitor does and how to do it on the open page. */
interface CompanySelectionRow {
  selects: string;
  select: () => void | Promise<void>;
}

/** Opens the route company simulation and selects "Rutas del Valle" as a visitor does. */
class CompanyPage {
  static readonly SELECTION_ROWS: CompanySelectionRow[] = [
    {
      selects: "registers",
      /** Register the company with the form. */
      select: () => CompanyPage.register(),
    },
    {
      selects: "chooses from the list",
      /** Choose the company in the list. */
      select: () => CompanyPage.chooseFromList(),
    },
  ];

  /** Open the page in a browser that prefers Spanish. */
  static open() {
    BrowserFake.prefer("es-CO");
    BrowserFake.openPath(CompanySelection.PATH);
    render(<App />);
  }

  /** Fill in the company form and send it. */
  static register() {
    Object.entries(RutasDelValle.TYPED).forEach(([label, value]) =>
      fireEvent.change(screen.getByRole("textbox", { name: label }), {
        target: { value },
      }),
    );
    CompanyPage.press(CompanySelection.REGISTER_COMPANY);
  }

  /** Switch to the list, wait for it, choose the company, change the server if the test needs it, and confirm the company. */
  static async chooseFromList(changeServer?: () => void) {
    CompanyPage.press(CompanySelection.CHOOSE);
    fireEvent.click(
      await screen.findByRole("radio", {
        name: (label) => label.includes(CompanySelection.COMPANY),
      }),
    );
    changeServer?.();
    CompanyPage.press(CompanySelection.USE_COMPANY);
  }

  /** Return which parts of the company selection are still on the page: the labels of the form's fields, the switch and the list. */
  static remainingParts() {
    return {
      fields: Object.keys(RutasDelValle.TYPED).filter(
        (name) => screen.queryByRole("textbox", { name }) !== null,
      ),
      switchShown:
        screen.queryByRole("group", { name: CompanySelection.SWITCH }) !== null,
      listShown:
        screen.queryByRole("group", { name: CompanySelection.LIST }) !== null,
    };
  }

  /** Press the button with that name. */
  private static press(name: string) {
    fireEvent.click(screen.getByRole("button", { name }));
  }
}

/** Uses the page where the visitor registers a bus and reads what it shows. */
class BusPage {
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

  /** Open the simulation with the server ready to save the bus, choose the company from the list and wait for the first step. */
  static async open() {
    ServerFake.answerEach(BusTry215.ANSWERS);
    CompanyPage.open();
    await CompanyPage.chooseFromList();
    await BusPage.showsHeading(
      ExpectedBusPage.heading(CompanySelection.COMPANY),
    );
  }

  /** Check that the page shows that step alone, fill it in and press the button that finishes it. */
  static complete(step: BusStepExample) {
    expect(BusPage.currentStep()).toEqual(step.shown);
    BusPage.fillIn(step);
    BusPage.press(step.finish);
  }

  /** Type the values of that step and choose its color, if it has one, without finishing the step. */
  static fillIn({ typed, color }: BusStepExample) {
    BusPage.type(typed);
    if (color !== undefined) {
      fireEvent.click(screen.getByRole("radio", { name: color }));
    }
  }

  /** Type each value in the field that the visitor can reach with that label. */
  static type(valuesByLabel: Record<string, string>) {
    Object.entries(valuesByLabel).forEach(([label, value]) =>
      fireEvent.change(screen.getByRole("textbox", { name: label }), {
        target: { value },
      }),
    );
  }

  /** Press the button with that name. */
  static press(name: string) {
    fireEvent.click(screen.getByRole("button", { name }));
  }

  /** Return whether the visitor can press a button with that name. */
  static hasButton(name: string) {
    return screen.queryByRole("button", { name }) !== null;
  }

  /** Return what the fields of the current step hold: the text of each one by its label, and the checked color, or undefined if the step has none. */
  static values(): EnteredBusStep {
    const fields = screen.queryAllByRole<HTMLInputElement>("textbox");
    const checked = screen
      .queryAllByRole<HTMLInputElement>("radio")
      .find((radio) => radio.checked);
    return {
      typed: Object.fromEntries(
        fields.map((field) => [field.labels?.[0]?.textContent, field.value]),
      ),
      color: checked?.labels?.[0]?.textContent,
    };
  }

  /** Return the error of each text field of the current step, by label, and the label of the one with the keyboard focus, or null if none has it. An error is the text that describes a field marked as invalid, or null if it is not marked. */
  static errors() {
    const fields = screen.queryAllByRole<HTMLInputElement>("textbox");
    const focused = fields.find((field) => field === document.activeElement);
    return {
      byLabel: Object.fromEntries(
        fields.map((field) => [
          field.labels?.[0]?.textContent,
          field.getAttribute("aria-invalid") === "true"
            ? AccessibleDescription.of(field)
            : null,
        ]),
      ),
      focused: focused?.labels?.[0]?.textContent ?? null,
    };
  }

  /** Complete the steps before the one of that row, then finish it with the rejected value and everything else filled in. */
  static async finishWithRejectedValue(row: RejectedBusValueRow) {
    const { previous, example, label, value } = row;
    await BusPage.open();
    previous.forEach((step) => BusPage.complete(step));
    BusPage.fillIn({ ...example, typed: { ...example.typed, [label]: value } });
    BusPage.press(example.finish);
  }

  /** Return the errors expected in that step, by label, when only those fields have one. */
  static expectedErrors(
    { shown }: BusStepExample,
    errorsByLabel: Record<string, string> = {},
  ): Record<string, string | null> {
    return {
      ...Object.fromEntries(shown.fields.map((label) => [label, null])),
      ...errorsByLabel,
    };
  }

  /** Check that the page shows that step with what the visitor entered in it. */
  static keepsValuesOf({ shown, typed, color }: BusStepExample) {
    expect(BusPage.currentStep().steps).toEqual(shown.steps);
    expect(BusPage.values()).toEqual({ typed, color });
  }

  /** Open the simulation, prepare the server for the save, fill in the three steps and save the bus. */
  static async saveWhile(arrangeServer: () => void) {
    await BusPage.open();
    arrangeServer();
    SpanishBusRegistration.STEPS.forEach((step) => BusPage.complete(step));
  }

  /** Go back from the step at that position to the first one and return, checking that each step before it keeps what the visitor entered. */
  static keepsStepsBefore(stepIndex: number) {
    const stepsBefore = SpanishBusRegistration.STEPS.slice(0, stepIndex);
    [...stepsBefore].reverse().forEach((step) => {
      BusPage.press(SpanishBusRegistration.BACK);
      BusPage.keepsValuesOf(step);
    });
    stepsBefore.forEach((step) => BusPage.press(step.finish));
  }

  /** Return the whole text of every alert that says something, in page order. */
  static alertTexts() {
    return screen
      .queryAllByRole("alert")
      .map((alert) => alert.textContent)
      .filter((text) => text !== "");
  }

  /** Wait until the page has only that alert with text. */
  static async showsOnlyAlert(text: string) {
    await waitFor(() => expect(BusPage.alertTexts()).toEqual([text]), {
      onTimeout: (error) => error,
    });
  }

  /** Check that the visitor is still in the step of that row, that its field has the focus and the only error, and that no bus was sent. */
  static async showsOnlyErrorOf(row: RejectedBusValueRow) {
    const { example, label, error } = row;
    expect(BusPage.errors()).toEqual({
      byLabel: BusPage.expectedErrors(example, { [label]: error }),
      focused: label,
    });
    expect(BusPage.currentStep().steps).toEqual(example.shown.steps);
    const requests = await ServerFake.receivedRequests();
    expect(requests.filter(({ method }) => method === "POST")).toEqual([]);
  }

  /** Wait for the buses of the company and check that they are only the saved one, with its details, announced as saved, and that the steps and the fields are gone. */
  static async showsSavedBus({
    heading,
    status,
    details,
  }: typeof SpanishBusRegistration.SAVED) {
    await BusPage.showsHeading(heading);
    expect(screen.getByRole("status").textContent).toBe(status);
    const main = screen.getByRole("main");
    const detailsByItem = within(main)
      .getAllByRole("listitem")
      .map((item) =>
        details.filter((detail) => item.textContent.includes(detail)),
      );
    expect(detailsByItem, "the details in each item").toEqual([details]);
    expect(main.querySelectorAll('[aria-current="step"]')).toHaveLength(0);
    expect(BusPage.values()).toEqual({ typed: {}, color: undefined });
  }

  /** Return the steps with the current one, the labels of the text fields and the colors with the checked one, if the step has them, each in page order. */
  static currentStep() {
    const main = within(screen.getByRole("main"));
    const colorGroup = main.queryByRole("group", {
      name: ExpectedBusPage.COLOR_GROUP,
    });
    return {
      steps: main.getAllByRole("listitem").map((step) => ({
        name: BusPage.announcedText(step),
        current: step.getAttribute("aria-current"),
      })),
      fields: main
        .getAllByRole<HTMLInputElement>("textbox")
        .map((field) => field.labels?.[0]?.textContent),
      colors: colorGroup
        ? within(colorGroup)
            .getAllByRole<HTMLInputElement>("radio")
            .map((radio) => ({
              name: radio.labels?.[0]?.textContent,
              checked: radio.checked,
            }))
        : [],
    };
  }

  /** Return the text of an element without its children hidden from assistive technology, such as the drawn number of a step. */
  private static announcedText(element: HTMLElement) {
    return [...element.childNodes]
      .filter(
        (node) =>
          !(
            node instanceof Element &&
            node.getAttribute("aria-hidden") === "true"
          ),
      )
      .map((node) => node.textContent)
      .join("")
      .trim();
  }
}

/** Saves a bus with a value that another bus has, and follows what the visitor finds and does next. */
class TakenValueCase {
  /** Fill in the three steps and save the bus, which the server rejects. */
  static async saveRejected({ rejection }: TakenBusValueRow) {
    await BusPage.saveWhile(() =>
      ServerFake.answerEach(BusTry215.answersWith(rejection)),
    );
  }

  /** Wait for the step of the taken value and check that its field has the focus and the only error, and that the step keeps what the visitor entered. */
  static async showsError({ stepIndex, label, error }: TakenBusValueRow) {
    const step = SpanishBusRegistration.STEPS[stepIndex];
    await waitFor(
      () =>
        expect(BusPage.errors()).toEqual({
          byLabel: BusPage.expectedErrors(step, { [label]: error }),
          focused: label,
        }),
      { onTimeout: (failure) => failure },
    );
    BusPage.keepsValuesOf(step);
  }

  /** Check that the same error reads in English while that language is chosen, and go back to Spanish. */
  static showsErrorInEnglish(row: TakenBusValueRow) {
    const { stepIndex, englishLabel, englishError } = row;
    BusPage.press(EnglishBusRegistration.LANGUAGE_BUTTON);
    expect(BusPage.errors().byLabel).toEqual(
      BusPage.expectedErrors(EnglishBusRegistration.STEPS[stepIndex], {
        [englishLabel]: englishError,
      }),
    );
    BusPage.press(SpanishBusRegistration.LANGUAGE_BUTTON);
  }

  /** Type another value, go on through the steps after it, checking that each one keeps what the visitor entered without errors, and save the bus, which the server now accepts. */
  static saveWithNewValue(row: TakenBusValueRow) {
    const { stepIndex, label, newValue, newAnswer } = row;
    const [step, ...stepsAfter] =
      SpanishBusRegistration.STEPS.slice(stepIndex);
    ServerFake.answerEach(BusTry215.answersWith(newAnswer));
    BusPage.type({ [label]: newValue });
    BusPage.press(step.finish);
    stepsAfter.forEach((stepAfter) => {
      BusPage.keepsValuesOf(stepAfter);
      expect(BusPage.errors().byLabel).toEqual(
        BusPage.expectedErrors(stepAfter),
      );
      BusPage.press(stepAfter.finish);
    });
  }
}

/** One way in which saving a bus fails without the visitor having done anything wrong: what happens and how to make the server fake do it. */
interface SavingFailureRow {
  situation: string;
  arrangeFailure: () => void;
}

/** The ways in which saving a bus fails without the visitor having done anything wrong. */
class SavingFailureExample {
  static readonly ROWS: SavingFailureRow[] = [
    {
      situation: "the server answers 503",
      /** Make the server answer that it is unavailable. */
      arrangeFailure: () =>
        ServerFake.answerEach(
          BusTry215.answersWith(FailedBusSaving.UNAVAILABLE),
        ),
    },
    {
      situation: "the server cannot be reached",
      /** Make every request fail before it reaches the server. */
      arrangeFailure: () => ServerFake.loseConnection(),
    },
    {
      situation: "the server blames an unknown field",
      /** Make the server answer a conflict about an unknown field. */
      arrangeFailure: () =>
        ServerFake.answerEach(
          BusTry215.answersWith(FailedBusSaving.UNKNOWN_CONFLICT),
        ),
    },
  ];
}

/** Reads the drawings of the bus. */
class BusDrawing {
  /** Return the texts of the wide drawing, in alphabetical order, and the paints of the body of its bus. */
  static wide() {
    const drawing = screen.getByRole("img", { name: ExpectedBusDrawing.NAME });
    return {
      texts: Array.from(
        drawing.querySelectorAll("text"),
        (text) => text.textContent,
      ).sort(),
      bodyPaints: BusDrawing.bodyPaintsIn(drawing),
    };
  }

  /** Return the paints of the body of the small bus in each item of the buses of the company. */
  static bodyPaintsByItem() {
    return within(screen.getByRole("main"))
      .getAllByRole("listitem")
      .map(BusDrawing.bodyPaintsIn);
  }

  /** Return which of the paints that only the body of a bus has are used inside that element. */
  private static bodyPaintsIn(this: void, element: HTMLElement) {
    const fills = Array.from(element.querySelectorAll("[fill]"), (piece) =>
      piece.getAttribute("fill"),
    );
    return ExpectedBusDrawing.BODY_PAINTS.filter((paint) =>
      fills.includes(paint),
    );
  }
}

/** Asks for fake data and reads the steps that it fills in. */
class FakeDataCase {
  /** Check that the current step offers fake data under that name, and ask for it. */
  static fill(button: string) {
    expect(BusPage.hasButton(button), `"${button}" in the step`).toBe(true);
    BusPage.press(button);
  }

  /** Check that the page shows that step with text in every field and no errors, and return what the step holds. */
  static filledValuesOf(step: BusStepExample) {
    expect(BusPage.currentStep().steps).toEqual(step.shown.steps);
    expect(BusPage.errors().byLabel).toEqual(BusPage.expectedErrors(step));
    const values = BusPage.values();
    const emptyFields = step.shown.fields.filter(
      (label) => values.typed[label].trim() === "",
    );
    expect(emptyFields, "the fields without text").toEqual([]);
    return values;
  }

  /** Ask for fake data in the first step, go on to the last one and go back, and return what the three steps held, in order. */
  static fillAndReadSteps() {
    const { BACK, STEPS } = SpanishBusRegistration;
    FakeDataCase.fill(FakeBusData.BUTTON);
    const entered = STEPS.map((step, index) => {
      if (index > 0) {
        BusPage.press(STEPS[index - 1].finish);
      }
      return FakeDataCase.filledValuesOf(step);
    });
    STEPS.slice(1).forEach(() => BusPage.press(BACK));
    return entered;
  }

  /** Ask for fake data many times in the first step and return the plate, the checked color and the texts of the drawing after each press. The elements are looked up only once, because looking them up by role is slow. */
  static fillManyTimes() {
    const button = screen.getByRole("button", { name: FakeBusData.BUTTON });
    const plate = screen.getByRole<HTMLInputElement>("textbox", {
      name: "Placa",
    });
    const colors = screen.getAllByRole<HTMLInputElement>("radio");
    const drawing = screen.getByRole("img", { name: ExpectedBusDrawing.NAME });
    return Array.from({ length: FakeBusData.MANY }, () => {
      fireEvent.click(button);
      return {
        plate: plate.value,
        color: colors.find((radio) => radio.checked)?.labels?.[0]?.textContent,
        drawnTexts: Array.from(
          drawing.querySelectorAll("text"),
          (text) => text.textContent,
        ),
      };
    });
  }

  /** Return the requests to save something that the page sent so far. */
  static async sentPosts() {
    const requests = await ServerFake.receivedRequests();
    return requests.filter(({ method }) => method === "POST");
  }
}

/** Leaves the first bus of a company just registered for later and reads the page that opens. */
class LaterCase {
  /** Open the simulation, register "Rutas del Valle" with the form and wait for its first step. */
  static async openSteps() {
    ServerFake.answerEach(CompanySelection.ANSWERS);
    CompanyPage.open();
    CompanyPage.register();
    await BusPage.showsHeading(ExpectedNoBuses.SPANISH.stepsHeading);
  }

  /** Check that the current step offers to leave the bus for later under that name, and do it. */
  static leave(button: string) {
    expect(BusPage.hasButton(button), `"${button}" in the step`).toBe(true);
    BusPage.press(button);
  }

  /** Wait for the page of the company without buses and check that its title has the focus, that it says so and offers to register one, and that the steps and the fields are gone. */
  static async showsNoBuses({
    heading,
    text,
    register,
  }: typeof ExpectedNoBuses.SPANISH) {
    await LaterCase.showsFocusedHeading(heading);
    const main = screen.getByRole("main");
    expect(main.textContent).toContain(text);
    expect(BusPage.hasButton(register), `"${register}"`).toBe(true);
    expect(within(main).queryAllByRole("listitem"), "the steps").toEqual([]);
    expect(BusPage.values()).toEqual({ typed: {}, color: undefined });
  }

  /** Wait until the main heading is that one and check that it has the keyboard focus. */
  static async showsFocusedHeading(heading: string) {
    await BusPage.showsHeading(heading);
    expect(document.activeElement?.textContent, "the focused text").toBe(
      heading,
    );
  }
}

/** Chooses "Rutas del Valle" from the list and reads the buses that it already has. */
class ExistingBusesCase {
  /** Open the simulation with those answers of the server and choose the company from the list. */
  static async choose(answers: Record<string, ServerAnswer>) {
    ServerFake.answerEach(answers);
    CompanyPage.open();
    await CompanyPage.chooseFromList();
  }

  /** Open the list of a company that has the buses with those plates, newest first, and wait for the buses, because the title may appear before them. */
  static async openList(plates: string[]) {
    await ExistingBusesCase.choose(AnotherBus.answersWith(plates));
    await BusPage.showsHeading(ExistingBuses.HEADING);
    await ExistingBusesCase.loadsOnly(plates.map((plate) => [plate]));
  }

  /** Wait until the page passes the check of showsOnly, because its title may appear before the buses. */
  static async loadsOnly(detailsByBus: string[][]) {
    await waitFor(() => ExistingBusesCase.showsOnly(detailsByBus), {
      onTimeout: (error) => error,
    });
  }

  /** Check that the list offers to register another bus under that name, and open its steps. */
  static registerAnother(button = AnotherBus.BUTTON) {
    expect(BusPage.hasButton(button), `"${button}" in the list`).toBe(true);
    BusPage.press(button);
  }

  /** Open the steps from the list, register "BUS 907" and wait for the list again. */
  static async saveAnother() {
    ExistingBusesCase.registerAnother();
    AnotherBus.STEPS.forEach((step) => BusPage.complete(step));
    await LaterCase.showsFocusedHeading(ExistingBuses.HEADING);
  }

  /** Return the text of every status message, in page order. */
  static statusTexts() {
    return screen.queryAllByRole("status").map((status) => status.textContent);
  }

  /** Check that the page lists a bus with each of those groups of details, in that order, and has no steps and no fields. */
  static showsOnly(detailsByBus: string[][]) {
    const main = screen.getByRole("main");
    const allDetails = detailsByBus.flat();
    const detailsByItem = within(main)
      .getAllByRole("listitem")
      .map((item) =>
        allDetails.filter((detail) => item.textContent.includes(detail)),
      );
    expect(detailsByItem, "the details in each item").toEqual(detailsByBus);
    expect(main.querySelectorAll('[aria-current="step"]')).toHaveLength(0);
    expect(BusPage.values()).toEqual({ typed: {}, color: undefined });
  }
}

/** One way in which loading the buses fails: what happens and how to make the server fake do it. */
interface LoadingFailureRow {
  situation: string;
  arrangeFailure: () => void;
}

/** Chooses "Rutas del Valle" from the list when its buses cannot be loaded, reads what the page says and tries again. */
class BusesFailureCase {
  static readonly ROWS: LoadingFailureRow[] = [
    {
      situation: "the server answers 503",
      /** Make the server answer that it is unavailable when asked for the buses. */
      arrangeFailure: () => BusesFailureCase.makeUnavailable(),
    },
    {
      situation: "the server cannot be reached",
      /** Make every request from now on fail before it reaches the server. */
      arrangeFailure: () => ServerFake.loseConnection(),
    },
  ];

  /** Make the server answer 503 to the request for the buses. */
  static makeUnavailable() {
    ServerFake.answerEach(ExpectedBusesFailure.UNAVAILABLE_ANSWERS);
  }

  /** Open the simulation, choose the company once the list has loaded, and make the server fail just before confirming it. */
  static async choose(arrangeFailure: () => void) {
    ServerFake.answerEach(CompanySelection.ANSWERS);
    CompanyPage.open();
    await CompanyPage.chooseFromList(arrangeFailure);
  }

  /** Wait for the alert, and check that the page has its title and the button to try again, and nothing about the buses: no steps, no list, no button to register one and no text saying that there are none. */
  static async showsOnlyFailure({
    heading,
    alert,
    retry,
  }: typeof ExpectedBusesFailure.SPANISH) {
    await BusPage.showsOnlyAlert(alert);
    await BusPage.showsHeading(heading);
    expect(BusPage.hasButton(retry), `"${retry}"`).toBe(true);
    const main = screen.getByRole("main");
    expect(within(main).queryAllByRole("listitem"), "the items").toEqual([]);
    expect(BusPage.values()).toEqual({ typed: {}, color: undefined });
    [ExpectedNoBuses.SPANISH, ExpectedNoBuses.ENGLISH].forEach((noBuses) => {
      expect(BusPage.hasButton(noBuses.register)).toBe(false);
      expect(main.textContent).not.toContain(noBuses.text);
    });
    [AnotherBus.BUTTON, AnotherBus.ENGLISH_BUTTON].forEach((button) =>
      expect(BusPage.hasButton(button)).toBe(false),
    );
  }

  /** Try again as a visitor with a keyboard does, with the focus on the button. */
  static retry() {
    const button = screen.getByRole("button", {
      name: ExpectedBusesFailure.SPANISH.retry,
    });
    button.focus();
    fireEvent.click(button);
  }

  /** Check that the alert and the button to try again are gone. */
  static isGone() {
    expect(BusPage.alertTexts()).toEqual([]);
    expect(BusPage.hasButton(ExpectedBusesFailure.SPANISH.retry)).toBe(false);
  }
}

afterEach(() => {
  ServerFake.reset();
  BrowserFake.reset();
});

describe("#58 S1 Go to the buses of a company", () => {
  it.each(CompanyPage.SELECTION_ROWS)(
    "#58 S1 asks for the bus of the company that the visitor $selects",
    async ({ select }) => {
      // Arrange
      ServerFake.answerEach(CompanySelection.ANSWERS);
      CompanyPage.open();

      // Act
      await select();

      // Assert
      await BusPage.showsHeading(
        ExpectedBusPage.heading(CompanySelection.COMPANY),
      );
      expect(BusPage.currentStep()).toEqual(ExpectedBusPage.FIRST_STEP);
      expect(CompanyPage.remainingParts()).toEqual({
        fields: [],
        switchShown: false,
        listShown: false,
      });
    },
  );
});

describe("#58 S2 Register a bus with its conductor and its monitor", () => {
  it("#58 S2.2 saves the bus filled in the three steps and shows it in the buses of the company", async () => {
    // Arrange
    const { BUS_STEP, CONDUCTOR_STEP, MONITOR_STEP, SAVED } =
      SpanishBusRegistration;
    await BusPage.open();

    // Act
    [BUS_STEP, CONDUCTOR_STEP, MONITOR_STEP].forEach((step) =>
      BusPage.complete(step),
    );

    // Assert
    await BusPage.showsSavedBus(SAVED);
    const requests = await ServerFake.receivedRequests();
    expect(requests.filter(({ method }) => method === "POST")).toEqual([
      BusTry215.REQUEST,
    ]);
  });

  it("#58 S2.2 keeps what the visitor typed when going back a step", async () => {
    // Arrange
    const { BACK, BUS_STEP, CONDUCTOR_STEP } = SpanishBusRegistration;
    const conductorName = { "Nombre completo": "Óscar Beltrán" };
    await BusPage.open();
    expect(BusPage.hasButton(BACK), "Atrás in the bus step").toBe(false);
    BusPage.complete(BUS_STEP);
    expect(BusPage.currentStep()).toEqual(CONDUCTOR_STEP.shown);
    BusPage.type(conductorName);

    // Act
    BusPage.press(BACK);

    // Assert
    expect(BusPage.currentStep().steps).toEqual(BUS_STEP.shown.steps);
    expect(BusPage.values()).toEqual({
      typed: BUS_STEP.typed,
      color: BUS_STEP.color,
    });

    // Act
    BusPage.press(BUS_STEP.finish);

    // Assert
    expect(BusPage.currentStep()).toEqual(CONDUCTOR_STEP.shown);
    expect(BusPage.values().typed).toMatchObject(conductorName);
  });

  it("#58 S2.2 shows the steps and the saved bus in English", async () => {
    // Arrange
    const { LANGUAGE_BUTTON, BACK, BUS_STEP, CONDUCTOR_STEP, MONITOR_STEP } =
      EnglishBusRegistration;
    await BusPage.open();
    BusPage.press(LANGUAGE_BUTTON);

    // Act
    BusPage.complete(BUS_STEP);
    const hasBack = BusPage.hasButton(BACK);
    BusPage.complete(CONDUCTOR_STEP);
    BusPage.complete(MONITOR_STEP);

    // Assert
    expect(hasBack, "Back in the driver step").toBe(true);
    await BusPage.showsSavedBus(EnglishBusRegistration.SAVED);
  });
});

describe("#58 S3 See the bus in the drawing", () => {
  it("#58 S3 shows the color, the plate and both names in the drawing as the visitor fills them in", async () => {
    // Arrange
    const { BUS_STEP, CONDUCTOR_STEP, MONITOR_STEP, SAVED } =
      SpanishBusRegistration;
    await BusPage.open();
    expect(BusDrawing.wide()).toEqual(ExpectedBusDrawing.EMPTY);

    // Act
    BusPage.fillIn(BUS_STEP);

    // Assert
    expect(BusDrawing.wide()).toEqual(ExpectedBusDrawing.WITH_BUS);

    // Act
    BusPage.press(BUS_STEP.finish);
    BusPage.fillIn(CONDUCTOR_STEP);

    // Assert
    expect(BusDrawing.wide()).toEqual(ExpectedBusDrawing.WITH_CONDUCTOR);

    // Act
    BusPage.press(CONDUCTOR_STEP.finish);
    BusPage.fillIn(MONITOR_STEP);

    // Assert
    expect(BusDrawing.wide()).toEqual(ExpectedBusDrawing.WITH_MONITOR);

    // Act
    BusPage.press(MONITOR_STEP.finish);

    // Assert
    await BusPage.showsHeading(SAVED.heading);
    expect(BusDrawing.wide()).toEqual(ExpectedBusDrawing.WITH_MONITOR);
  });

  it.each(ExpectedBusDrawing.LONG_NAME_ROWS)(
    "#58 S3 shortens a long name in the drawing, $situation",
    async ({ name, painted }) => {
      // Arrange
      await BusPage.open();
      BusPage.complete(SpanishBusRegistration.BUS_STEP);

      // Act
      BusPage.type({ "Nombre completo": name });

      // Assert
      expect(BusDrawing.wide().texts).toEqual(
        ["Conductor", "Rutas del Valle", "TRY 215", painted].sort(),
      );
    },
  );

  it("#58 S3 paints the saved bus of the list in its color", async () => {
    // Arrange
    const { BUS_STEP, CONDUCTOR_STEP, MONITOR_STEP, SAVED } =
      SpanishBusRegistration;
    await BusPage.open();

    // Act
    [BUS_STEP, CONDUCTOR_STEP, MONITOR_STEP].forEach((step) =>
      BusPage.complete(step),
    );

    // Assert
    await BusPage.showsHeading(SAVED.heading);
    expect(BusDrawing.bodyPaintsByItem()).toEqual([[ExpectedBusDrawing.BLUE]]);
  });
});

describe("#58 S4 Reject a step with missing data", () => {
  it.each(RejectedBusValue.MISSING_ROWS)(
    "#58 S4.2 stays in the $step step and says that the $data is required",
    async (row) => {
      // Act
      await BusPage.finishWithRejectedValue(row);

      // Assert
      await BusPage.showsOnlyErrorOf(row);
    },
  );

  it.each(RejectedBusValue.TOO_LONG_ROWS)(
    "#58 S4.2 rejects a $data that is too long",
    async (row) => {
      // Act
      await BusPage.finishWithRejectedValue(row);

      // Assert
      await BusPage.showsOnlyErrorOf(row);
    },
  );

  it("#58 S4.2 removes the error of a field once it changes and then goes on", async () => {
    // Arrange
    const { BUS_STEP, CONDUCTOR_STEP } = SpanishBusRegistration;
    const { REQUIRED } = ExpectedFieldErrors;
    await BusPage.open();

    // Act
    BusPage.press(BUS_STEP.finish);

    // Assert
    expect(BusPage.errors()).toEqual({
      byLabel: { Placa: REQUIRED, Modelo: REQUIRED },
      focused: "Placa",
    });

    // Act
    BusPage.type({ Placa: BUS_STEP.typed.Placa });

    // Assert
    expect(BusPage.errors().byLabel).toEqual({ Placa: null, Modelo: REQUIRED });

    // Act
    BusPage.type({ Modelo: BUS_STEP.typed.Modelo });
    BusPage.press(BUS_STEP.finish);

    // Assert
    expect(BusPage.currentStep()).toEqual(CONDUCTOR_STEP.shown);
  });
});

describe("#58 S5 and S6 Reject a repeated plate or ID document", () => {
  it.each(TakenBusValue.ROWS)(
    "#58 $scenario goes back to the $step step with the error on the $data and keeps the rest",
    async (row) => {
      // Act
      await TakenValueCase.saveRejected(row);

      // Assert
      await TakenValueCase.showsError(row);
      TakenValueCase.showsErrorInEnglish(row);
      BusPage.keepsStepsBefore(row.stepIndex);

      // Act
      TakenValueCase.saveWithNewValue(row);

      // Assert
      await BusPage.showsSavedBus(row.saved);
      const requests = await ServerFake.receivedRequests();
      expect(requests.filter(({ method }) => method === "POST")).toEqual([
        BusTry215.REQUEST,
        { ...BusTry215.REQUEST, body: row.newBody },
      ]);
    },
  );
});

describe("#58 S7 Keep the data when the service fails", () => {
  it.each(SavingFailureExample.ROWS)(
    "#58 S7.2 asks to try again and keeps all the data when $situation",
    async ({ arrangeFailure }) => {
      // Arrange
      const { LANGUAGE_BUTTON, MONITOR_STEP, STEPS } = SpanishBusRegistration;

      // Act
      await BusPage.saveWhile(arrangeFailure);

      // Assert
      await BusPage.showsOnlyAlert(FailedBusSaving.SPANISH_ALERT);
      expect(BusPage.errors().byLabel).toEqual(
        BusPage.expectedErrors(MONITOR_STEP),
      );
      BusPage.keepsValuesOf(MONITOR_STEP);

      // Act
      BusPage.press(EnglishBusRegistration.LANGUAGE_BUTTON);

      // Assert
      expect(BusPage.alertTexts()).toEqual([FailedBusSaving.ENGLISH_ALERT]);
      BusPage.press(LANGUAGE_BUTTON);
      BusPage.keepsStepsBefore(STEPS.indexOf(MONITOR_STEP));
    },
  );

  it("#58 S7.2 saves the same data when the visitor tries again, and removes the alert", async () => {
    // Arrange
    const { MONITOR_STEP, SAVED } = SpanishBusRegistration;
    await BusPage.saveWhile(() =>
      ServerFake.answerEach(BusTry215.answersWith(FailedBusSaving.UNAVAILABLE)),
    );
    await BusPage.showsOnlyAlert(FailedBusSaving.SPANISH_ALERT);
    ServerFake.answerEach(BusTry215.ANSWERS);

    // Act
    BusPage.press(MONITOR_STEP.finish);

    // Assert
    await BusPage.showsSavedBus(SAVED);
    expect(BusPage.alertTexts()).toEqual([]);
    const requests = await ServerFake.receivedRequests();
    expect(requests.filter(({ method }) => method === "POST")).toEqual([
      BusTry215.REQUEST,
      BusTry215.REQUEST,
    ]);
  });
});

describe("#60 S1 Fill the steps with fake data", () => {
  it("#60 S1 fills the three steps with fake data that replaces what was typed, and saves nothing", async () => {
    // Arrange
    const { BUS_STEP, CONDUCTOR_STEP, MONITOR_STEP, SAVED } =
      SpanishBusRegistration;
    await BusPage.open();
    BusPage.type({ Placa: FakeBusData.REPLACED_PLATE });
    BusPage.press(BUS_STEP.finish);
    expect(BusPage.errors().byLabel).toEqual({
      Placa: null,
      Modelo: ExpectedFieldErrors.REQUIRED,
    });

    // Act
    FakeDataCase.fill(FakeBusData.BUTTON);

    // Assert
    const bus = FakeDataCase.filledValuesOf(BUS_STEP);
    expect(bus.typed.Placa).not.toBe(FakeBusData.REPLACED_PLATE);
    BusPage.press(BUS_STEP.finish);
    const conductor = FakeDataCase.filledValuesOf(CONDUCTOR_STEP);
    BusPage.press(CONDUCTOR_STEP.finish);
    const monitor = FakeDataCase.filledValuesOf(MONITOR_STEP);
    const entered = [bus, conductor, monitor];
    expect(BusDrawing.wide().texts).toEqual(FakeBusData.drawnTexts(entered));
    expect(await FakeDataCase.sentPosts()).toEqual([]);

    // Act
    BusPage.press(MONITOR_STEP.finish);

    // Assert
    await BusPage.showsHeading(SAVED.heading);
    expect(await FakeDataCase.sentPosts()).toEqual([
      FakeBusData.requestOf(entered),
    ]);
  });

  it.each(FakeBusData.LATER_STEP_ROWS)(
    "#60 S1 keeps the visitor in the $step step and replaces the steps before it too",
    async ({ stepIndex }) => {
      // Arrange
      const { BACK, BUS_STEP, STEPS } = SpanishBusRegistration;
      const stepsBefore = STEPS.slice(0, stepIndex);
      await BusPage.open();
      stepsBefore.forEach((step) => BusPage.complete(step));

      // Act
      FakeDataCase.fill(FakeBusData.BUTTON);

      // Assert
      FakeDataCase.filledValuesOf(STEPS[stepIndex]);
      stepsBefore.forEach(() => BusPage.press(BACK));
      const bus = FakeDataCase.filledValuesOf(BUS_STEP);
      expect(bus.typed.Placa).not.toBe(FakeBusData.REPLACED_PLATE);
    },
  );

  it("#60 S1 fills the step with fake data in English", async () => {
    // Arrange
    const { LANGUAGE_BUTTON, BUS_STEP } = EnglishBusRegistration;
    await BusPage.open();
    BusPage.press(LANGUAGE_BUTTON);

    // Act
    FakeDataCase.fill(FakeBusData.ENGLISH_BUTTON);

    // Assert
    FakeDataCase.filledValuesOf(BUS_STEP);
  });

  it("#60 S1 removes the alert of a failed save", async () => {
    // Arrange
    await BusPage.saveWhile(() =>
      ServerFake.answerEach(BusTry215.answersWith(FailedBusSaving.UNAVAILABLE)),
    );
    await BusPage.showsOnlyAlert(FailedBusSaving.SPANISH_ALERT);

    // Act
    FakeDataCase.fill(FakeBusData.BUTTON);

    // Assert
    expect(BusPage.alertTexts()).toEqual([]);
    FakeDataCase.filledValuesOf(SpanishBusRegistration.MONITOR_STEP);
  });
});

describe("#60 S2 Get a different bus each time", () => {
  it("#60 S2 fills in another plate and other documents each time", async () => {
    // Arrange
    await BusPage.open();
    const [bus, conductor, monitor] = FakeDataCase.fillAndReadSteps();

    // Act
    const [newBus, newConductor, newMonitor] = FakeDataCase.fillAndReadSteps();

    // Assert
    expect(newBus.typed.Placa, "the plate").not.toBe(bus.typed.Placa);
    expect(newConductor.typed.Documento, "the conductor's document").not.toBe(
      conductor.typed.Documento,
    );
    expect(newMonitor.typed.Documento, "the monitor's document").not.toBe(
      monitor.typed.Documento,
    );
    expect(conductor.typed.Documento, "the first documents").not.toBe(
      monitor.typed.Documento,
    );
    expect(newConductor.typed.Documento, "the second documents").not.toBe(
      newMonitor.typed.Documento,
    );
  });

  it("#60 S2 every fake bus follows the rules and the colors vary", async () => {
    // Arrange
    await BusPage.open();

    // Act
    const buses = FakeDataCase.fillManyTimes();

    // Assert
    buses.forEach(({ plate, drawnTexts }) => {
      expect(plate).toMatch(FakeBusData.PLATE);
      expect(plate).not.toBe(FakeBusData.REPLACED_PLATE);
      expect(drawnTexts, "the company, the plate and the crew").toHaveLength(6);
      expect(
        drawnTexts.filter((text) => text.endsWith(FakeBusData.ELLIPSIS)),
        "the shortened names",
      ).toEqual([]);
    });
    const colors = new Set(buses.map(({ color }) => color));
    expect(colors.size, "how many colors appear").toBeGreaterThan(1);
  });
});

describe("#60 S3 Leave the bus for later", () => {
  it("#60 S3 says that the company has no buses when the visitor leaves it for later, and offers to register one", async () => {
    // Arrange
    const { SPANISH } = ExpectedNoBuses;
    await LaterCase.openSteps();
    BusPage.complete(SpanishBusRegistration.BUS_STEP);
    BusPage.type({ "Nombre completo": "Óscar Beltrán" });

    // Act
    LaterCase.leave(SPANISH.later);

    // Assert
    await LaterCase.showsNoBuses(SPANISH);
    expect(BusDrawing.wide()).toEqual(ExpectedBusDrawing.EMPTY);
    const requests = await ServerFake.receivedRequests();
    expect(requests.filter(({ method }) => method === "POST")).toEqual([
      RutasDelValle.REQUEST,
    ]);

    // Act
    BusPage.press(SPANISH.register);

    // Assert
    await LaterCase.showsFocusedHeading(SPANISH.stepsHeading);
    expect(BusPage.currentStep()).toEqual(ExpectedBusPage.FIRST_STEP);
    expect(BusPage.values()).toEqual({
      typed: { Placa: "", Modelo: "" },
      color: "Amarillo",
    });
  });

  it.each(ExpectedNoBuses.STEP_ROWS)(
    "#60 S3 can leave the $step step",
    async ({ stepIndex }) => {
      // Arrange
      const { SPANISH } = ExpectedNoBuses;
      const { STEPS } = SpanishBusRegistration;
      await LaterCase.openSteps();
      STEPS.slice(0, stepIndex).forEach((step) => BusPage.complete(step));
      expect(BusPage.currentStep()).toEqual(STEPS[stepIndex].shown);

      // Act
      LaterCase.leave(SPANISH.later);

      // Assert
      await LaterCase.showsNoBuses(SPANISH);
    },
  );

  it("#60 S3 leaves the bus for later in English", async () => {
    // Arrange
    const { ENGLISH } = ExpectedNoBuses;
    await LaterCase.openSteps();
    BusPage.press(EnglishBusRegistration.LANGUAGE_BUTTON);

    // Act
    LaterCase.leave(ENGLISH.later);

    // Assert
    await LaterCase.showsNoBuses(ENGLISH);

    // Act
    BusPage.press(ENGLISH.register);

    // Assert
    await LaterCase.showsFocusedHeading(ENGLISH.stepsHeading);
  });
});

describe("#60 S4 See the buses that a company already has", () => {
  it("#60 S4.2 shows the buses of the chosen company, newest first", async () => {
    // Act
    await ExistingBusesCase.choose(ExistingBuses.ANSWERS);

    // Assert
    await LaterCase.showsFocusedHeading(ExistingBuses.HEADING);
    await ExistingBusesCase.loadsOnly(ExistingBuses.DETAILS);
    expect(screen.queryByRole("status"), "the saved message").toBeNull();
    expect(BusDrawing.wide()).toEqual(ExistingBuses.DRAWING);
    expect(await ServerFake.receivedRequests()).toEqual(ExistingBuses.REQUESTS);
  });

  it("#60 S4.2 opens the steps when the chosen company has no buses", async () => {
    // Act
    await ExistingBusesCase.choose(CompanySelection.ANSWERS);

    // Assert
    await LaterCase.showsFocusedHeading(ExpectedNoBuses.SPANISH.stepsHeading);
    expect(BusPage.currentStep()).toEqual(ExpectedBusPage.FIRST_STEP);
    expect(BusPage.values()).toEqual({
      typed: { Placa: "", Modelo: "" },
      color: "Amarillo",
    });
    expect(await ServerFake.receivedRequests()).toEqual(ExistingBuses.REQUESTS);
  });

  it("#60 S4.2 asks for no buses when the company was just registered", async () => {
    // Act
    await LaterCase.openSteps();

    // Assert
    expect(BusPage.currentStep()).toEqual(ExpectedBusPage.FIRST_STEP);
    expect(await ServerFake.receivedRequests()).toEqual([
      RutasDelValle.REQUEST,
    ]);
  });
});

describe("#60 S6 Register another bus", () => {
  it("#60 S6 registers another bus in empty steps and shows it first", async () => {
    // Arrange
    await ExistingBusesCase.openList(["TRY 215"]);
    expect(
      BusPage.hasButton(ExpectedNoBuses.SPANISH.register),
      "the button for a company without buses",
    ).toBe(false);

    // Act
    ExistingBusesCase.registerAnother();

    // Assert
    await LaterCase.showsFocusedHeading(ExpectedNoBuses.SPANISH.stepsHeading);
    expect(BusPage.currentStep()).toEqual(ExpectedBusPage.FIRST_STEP);
    expect(BusPage.values()).toEqual({
      typed: { Placa: "", Modelo: "" },
      color: "Amarillo",
    });

    // Act
    AnotherBus.STEPS.forEach((step) => BusPage.complete(step));

    // Assert
    await LaterCase.showsFocusedHeading(ExistingBuses.HEADING);
    ExistingBusesCase.showsOnly(ExistingBuses.DETAILS);
    expect(ExistingBusesCase.statusTexts()).toEqual([AnotherBus.STATUS]);
    expect(BusDrawing.wide()).toEqual(ExistingBuses.DRAWING);
    expect(await ServerFake.receivedRequests()).toEqual([
      ...ExistingBuses.REQUESTS,
      AnotherBus.REQUEST,
    ]);
  });

  it("#60 S6 says nothing about the last saved bus after leaving another one for later", async () => {
    // Arrange
    await ExistingBusesCase.openList(["TRY 215"]);
    await ExistingBusesCase.saveAnother();
    expect(ExistingBusesCase.statusTexts()).toEqual([AnotherBus.STATUS]);

    // Act
    ExistingBusesCase.registerAnother();
    LaterCase.leave(ExpectedNoBuses.SPANISH.later);

    // Assert
    await LaterCase.showsFocusedHeading(ExistingBuses.HEADING);
    ExistingBusesCase.showsOnly(ExistingBuses.DETAILS);
    expect(ExistingBusesCase.statusTexts()).toEqual([]);
  });

  it("#60 S6 keeps the newest 5 buses after saving one more", async () => {
    // Arrange
    await ExistingBusesCase.openList(AnotherBus.FIVE_PLATES);

    // Act
    await ExistingBusesCase.saveAnother();

    // Assert
    ExistingBusesCase.showsOnly(AnotherBus.NEWEST_FIVE_PLATES);
  });

  it("#60 S6 offers to register another bus in English", async () => {
    // Arrange
    await ExistingBusesCase.openList(["TRY 215"]);
    BusPage.press(EnglishBusRegistration.LANGUAGE_BUTTON);

    // Act
    ExistingBusesCase.registerAnother(AnotherBus.ENGLISH_BUTTON);

    // Assert
    await BusPage.showsHeading(ExpectedNoBuses.ENGLISH.stepsHeading);
  });
});

describe("#60 S7 Try again when the buses cannot be loaded", () => {
  it.each(BusesFailureCase.ROWS)(
    "#60 S7.2 says that the buses could not be loaded when $situation, and trying again shows them",
    async ({ arrangeFailure }) => {
      // Act
      await BusesFailureCase.choose(arrangeFailure);

      // Assert
      await BusesFailureCase.showsOnlyFailure(ExpectedBusesFailure.SPANISH);

      // Arrange
      ServerFake.answerEach(ExistingBuses.ANSWERS);

      // Act
      BusesFailureCase.retry();

      // Assert
      await ExistingBusesCase.loadsOnly(ExistingBuses.DETAILS);
      BusesFailureCase.isGone();
      await LaterCase.showsFocusedHeading(ExistingBuses.HEADING);
      expect(await ServerFake.receivedRequests()).toEqual(
        ExpectedBusesFailure.REQUESTS_WITH_RETRY,
      );
    },
  );

  it("#60 S7.2 opens the steps when trying again finds no buses", async () => {
    // Arrange
    await BusesFailureCase.choose(() => BusesFailureCase.makeUnavailable());
    await BusesFailureCase.showsOnlyFailure(ExpectedBusesFailure.SPANISH);
    ServerFake.answerEach(CompanySelection.ANSWERS);

    // Act
    BusesFailureCase.retry();

    // Assert
    await LaterCase.showsFocusedHeading(ExpectedNoBuses.SPANISH.stepsHeading);
    expect(BusPage.currentStep()).toEqual(ExpectedBusPage.FIRST_STEP);
    BusesFailureCase.isGone();
  });

  it("#60 S7.2 says it in English", async () => {
    // Arrange
    await BusesFailureCase.choose(() => BusesFailureCase.makeUnavailable());

    // Act
    BusPage.press(EnglishBusRegistration.LANGUAGE_BUTTON);

    // Assert
    await BusesFailureCase.showsOnlyFailure(ExpectedBusesFailure.ENGLISH);
  });
});
