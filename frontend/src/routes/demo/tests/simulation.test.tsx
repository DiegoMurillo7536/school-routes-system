import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import App from "@/App";
import { BrowserFake } from "@/shared/tests/BrowserFake.testSupport";

/** What identifies the route company page in Spanish, written out independently of the production constants. */
class ExpectedCompanyPage {
  static readonly PATH = "/demo/company";
  static readonly SWITCH_NAME = "Qué quieres hacer";
  static readonly SHOWN = {
    path: ExpectedCompanyPage.PATH,
    title: "Selecciona o registra tu empresa de rutas ficticia",
    tasks: ["Registrar una nueva", "Elegir una existente"],
    fields: [
      "Nombre de la empresa",
      "Dirección",
      "Nombre del administrador",
      "Cargo",
    ],
    submit: true,
  };
}

/** Opens the pages of the simulation and reads what they show. */
class SimulationPage {
  /** Open the site at that address, as a visitor who types it does, in a browser that prefers Spanish. */
  static openAt(path: string) {
    BrowserFake.prefer("es");
    BrowserFake.openPath(path);
    render(<App />);
  }

  /** Return the address, the title, the buttons of the switch, the labels of the form's fields and whether its button is there. What is missing or hidden is left out. */
  static companyPage() {
    const taskSwitch = screen.queryByRole("group", {
      name: ExpectedCompanyPage.SWITCH_NAME,
    });
    return {
      path: window.location.pathname,
      title: screen.getByRole("heading", { level: 1 }).textContent,
      tasks: taskSwitch
        ? within(taskSwitch)
            .getAllByRole("button")
            .map((button) => button.textContent)
        : [],
      fields: ExpectedCompanyPage.SHOWN.fields.filter((name) =>
        screen.queryByRole("textbox", { name }),
      ),
      submit:
        screen.queryByRole("button", { name: "Registrar empresa" }) !== null,
    };
  }
}

afterEach(() => {
  BrowserFake.reset();
});

describe("#48 S3 Open the route company page from its address", () => {
  it('#48 S3 shows the title, the switch and the form of the route company at "/demo/company", without choosing first', () => {
    SimulationPage.openAt(ExpectedCompanyPage.PATH);

    const shown = SimulationPage.companyPage();

    expect(shown).toEqual(ExpectedCompanyPage.SHOWN);
  });
});
