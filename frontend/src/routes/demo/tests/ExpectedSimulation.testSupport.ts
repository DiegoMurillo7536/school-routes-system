/** What the page to choose what to simulate shows in Spanish, written out independently of the production constants. */
export class ExpectedChoicePage {
  static readonly LINK = "Probar demo";
  static readonly BUS_SIGN = "Tu empresa";
  static readonly SHOWN = {
    path: "/demo",
    title: "¿Hacia dónde va tu ruta?",
    choices: ["Soy un colegio", "Soy una empresa de rutas"],
    texts: [
      "Prueba Trayo como un colegio o como una empresa de rutas.",
      "Creo mi colegio y marco las empresas de rutas que trabajan con él.",
      "Registro mi empresa o uso una que ya existe.",
    ],
    drawings: [
      "Una calle con un colegio a la izquierda, un bus escolar a la derecha y un letrero en medio que señala a los dos",
    ],
    signs: ["Colegio", "Empresa", "Tu colegio", ExpectedChoicePage.BUS_SIGN],
    formFields: 0,
  };
}

/** How the school's choice says in Spanish that its simulation is not ready, written out independently of the production constants. */
export class ExpectedSchoolAnnouncement {
  static readonly CHOICE = "Soy un colegio";
  static readonly TEXT = "Próximamente";
  static readonly SHOWN = { inChoice: 1, inPage: 1, links: 0, buttons: 0 };
}

/** What identifies the route company page in Spanish, the choice and the link that lead to it, and the link to change the simulation, written out independently of the production constants. */
export class ExpectedCompanyPage {
  static readonly CHOICE = "Soy una empresa de rutas";
  static readonly LINK = "Ir a la empresa";
  static readonly CHANGE_LINK = "Cambiar de simulación";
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

/** Every text of the page to choose what to simulate in each language, in reading order and with the signs in alphabetical order, written out independently of the production constants. */
export class ExpectedChoiceTexts {
  static readonly SPANISH = {
    title: ExpectedChoicePage.SHOWN.title,
    texts: [
      ExpectedChoicePage.SHOWN.title,
      ExpectedChoicePage.SHOWN.texts[0],
      ExpectedSchoolAnnouncement.CHOICE,
      ExpectedChoicePage.SHOWN.texts[1],
      ExpectedSchoolAnnouncement.TEXT,
      ExpectedCompanyPage.CHOICE,
      ExpectedChoicePage.SHOWN.texts[2],
      ExpectedCompanyPage.LINK,
    ],
    drawings: ExpectedChoicePage.SHOWN.drawings,
    signs: ExpectedChoicePage.SHOWN.signs,
  };
  static readonly ENGLISH = {
    title: "Where is your route headed?",
    texts: [
      "Where is your route headed?",
      "Try Trayo as a school or as a route company.",
      "I'm a school",
      "I create my school and select the route companies that work with it.",
      "Coming soon",
      "I'm a route company",
      "I register my company or use one that already exists.",
      "Go to the company",
    ],
    drawings: [
      "A street with a school on the left, a school bus on the right and a signpost between them that points to both",
    ],
    signs: ["Company", "School", "Your company", "Your school"],
  };
}
