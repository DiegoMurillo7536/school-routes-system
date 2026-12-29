/** The companies the server already has, newest first as it sends them, and what the card of each one must show. */
export class RegisteredCompanies {
  static readonly ANSWER = [
    {
      id: 12,
      name: "Transportes La Colina",
      address: "Carrera 7 # 80-15",
      created_at: "2026-03-14T15:20:00Z",
      administrator: { name: "Andrés Pardo", role: "Gerente" },
    },
    {
      id: 11,
      name: "Buses El Roble",
      address: "Avenida 19 # 104-62",
      created_at: "2026-03-13T14:05:00Z",
      administrator: { name: "Marta Quintero", role: "Directora" },
    },
    {
      id: 9,
      name: "Rutas del Valle",
      address: "Calle 45 # 12-30",
      created_at: "2026-03-10T21:45:00Z",
      administrator: { name: "Laura Gómez", role: "Coordinadora" },
    },
    {
      id: 8,
      name: "Escolares Andinos",
      address: "Transversal 3 # 52-08",
      created_at: "2026-02-27T16:30:00Z",
      administrator: { name: "Julián Rojas", role: "Supervisor" },
    },
    {
      id: 5,
      name: "El Buen Camino",
      address: "Diagonal 61 # 24-77",
      created_at: "2026-02-19T13:10:00Z",
      administrator: { name: "Paula Nieto", role: "Secretaria" },
    },
  ];
  static readonly DETAILS = [
    ["Transportes La Colina", "Carrera 7 # 80-15", "Andrés Pardo, Gerente"],
    ["Buses El Roble", "Avenida 19 # 104-62", "Marta Quintero, Directora"],
    ["Rutas del Valle", "Calle 45 # 12-30", "Laura Gómez, Coordinadora"],
    ["Escolares Andinos", "Transversal 3 # 52-08", "Julián Rojas, Supervisor"],
    ["El Buen Camino", "Diagonal 61 # 24-77", "Paula Nieto, Secretaria"],
  ];
  static readonly UNCHECKED_CARDS = RegisteredCompanies.DETAILS.map(
    (details) => ({ checked: false, details }),
  );

  /** Return the cards expected when only the company with that name is chosen. */
  static cardsWithOnlyChosen(companyName: string) {
    return RegisteredCompanies.DETAILS.map((details) => ({
      checked: details.includes(companyName),
      details,
    }));
  }
}

/** The server when "Transportes La Colina", the newest company, has no buses: its answers to asking for every company and for only those with buses, and the unmarked cards that a school must see. */
export class CompaniesWithBuses {
  static readonly ANSWERS = {
    "GET /api/companies": { status: 200, body: RegisteredCompanies.ANSWER },
    "GET /api/companies?with_buses=true": {
      status: 200,
      body: [
        ...RegisteredCompanies.ANSWER.slice(1),
        {
          id: 3,
          name: "Viajes El Faro",
          address: "Calle 170 # 9-50",
          created_at: "2026-02-11T18:25:00Z",
          administrator: { name: "Carolina Mejía", role: "Jefa de rutas" },
        },
      ],
    },
  };
  static readonly SCHOOL_CARDS = [
    { label: "Buses El Roble Avenida 19 # 104-62", marked: false },
    { label: "Rutas del Valle Calle 45 # 12-30", marked: false },
    { label: "Escolares Andinos Transversal 3 # 52-08", marked: false },
    { label: "El Buen Camino Diagonal 61 # 24-77", marked: false },
    { label: "Viajes El Faro Calle 170 # 9-50", marked: false },
  ];
}
