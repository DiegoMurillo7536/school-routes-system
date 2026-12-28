import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "@/App";
import { RutasDelValle } from "@/routes/demo/tests/CompanyRegistrations.testSupport";
import {
  CompanySelection,
  ExpectedBusPage,
} from "@/routes/demo/tests/ExpectedBus.testSupport";
import { ServerFake } from "@/routes/demo/tests/ServerFake.testSupport";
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

  /** Switch to the list, wait for it, choose the company and confirm it. */
  static async chooseFromList() {
    CompanyPage.press(CompanySelection.CHOOSE);
    fireEvent.click(
      await screen.findByRole("radio", {
        name: (label) => label.includes(CompanySelection.COMPANY),
      }),
    );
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

/** Reads the page where the visitor registers a bus. */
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

  /** Return the steps with the current one, the labels of the text fields and the colors with the checked one, each in page order. */
  static currentStep() {
    const main = within(screen.getByRole("main"));
    const colorGroup = main.getByRole("group", {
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
      colors: within(colorGroup)
        .getAllByRole<HTMLInputElement>("radio")
        .map((radio) => ({
          name: radio.labels?.[0]?.textContent,
          checked: radio.checked,
        })),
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
