import { RutasDelValle } from "@/routes/demo/tests/CompanyRegistrations.testSupport";
import { RegisteredCompanies } from "@/routes/demo/tests/RegisteredCompanies.testSupport";

/** What the page to register a bus shows in each language, written out independently of the production constants. */
export class ExpectedBusPage {
  static readonly COLOR_GROUP = "Color";
  /** The first step with nothing typed yet, in Spanish. */
  static readonly FIRST_STEP = {
    steps: [
      { name: "Bus", current: "step" },
      { name: "Conductor", current: null },
      { name: "Monitor", current: null },
    ],
    fields: ["Placa", "Modelo"],
    colors: [
      { name: "Amarillo", checked: true },
      { name: "Blanco", checked: false },
      { name: "Azul", checked: false },
      { name: "Verde", checked: false },
      { name: "Naranja", checked: false },
    ],
  };

  /** Return the main heading expected in Spanish while registering a bus of that company. */
  static heading(companyName: string) {
    return `Registra un bus de ${companyName}`;
  }

  /** Return the main heading expected in English while registering a bus of that company. */
  static englishHeading(companyName: string) {
    return `Register a bus for ${companyName}`;
  }
}

/** Selecting "Rutas del Valle" before registering its bus: the texts used in Spanish, written out independently of the production constants, and the server's answers. */
export class CompanySelection {
  static readonly COMPANY = RutasDelValle.CREATED.name;
  static readonly PATH = "/demo/company";
  static readonly SWITCH = "Qué quieres hacer";
  static readonly CHOOSE = "Elegir una existente";
  static readonly LIST = "Últimas 5 empresas registradas";
  static readonly REGISTER_COMPANY = "Registrar empresa";
  static readonly USE_COMPANY = "Usar esta empresa";
  static readonly ANSWERS = {
    "GET /api/companies": { status: 200, body: RegisteredCompanies.ANSWER },
    "POST /api/companies": { status: 201, body: RutasDelValle.CREATED },
  };
}
