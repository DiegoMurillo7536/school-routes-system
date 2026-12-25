import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "@/App";
import { ExpectedSchoolPage } from "@/routes/demo/tests/ExpectedSchool.testSupport";
import { ExpectedChoicePage } from "@/routes/demo/tests/ExpectedSimulation.testSupport";
import { BrowserFake } from "@/shared/tests/BrowserFake.testSupport";

/** Opens the school simulation and reads what it shows. */
class SchoolPage {
  /** Open the page to choose what to simulate in a browser that prefers that language. */
  static openChoice(language: string) {
    BrowserFake.prefer(language);
    BrowserFake.openPath(ExpectedChoicePage.SHOWN.path);
    render(<App />);
  }

  /** Click the link with that name in the main part and let the page change finish. */
  static async followLink(name: string) {
    fireEvent.click(
      within(screen.getByRole("main")).getByRole("link", { name }),
    );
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
}

afterEach(() => {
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
      SchoolPage.openChoice(language);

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
