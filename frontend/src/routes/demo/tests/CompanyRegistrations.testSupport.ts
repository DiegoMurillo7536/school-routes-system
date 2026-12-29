import { expect } from "vitest";

/** The company the visitor registers: what they type under each label, the request it must become and the server's answer. */
export class RutasDelValle {
  static readonly TYPED = {
    "Nombre de la empresa": "Rutas del Valle",
    Dirección: "Calle 45 # 12-30",
    "Nombre del administrador": "Laura Gómez",
    Cargo: "Coordinadora",
  };
  static readonly REQUEST = {
    method: "POST",
    path: "/api/companies",
    contentType: expect.stringMatching(/^application\/json\b/),
    body: {
      name: "Rutas del Valle",
      address: "Calle 45 # 12-30",
      administrator: { name: "Laura Gómez", role: "Coordinadora" },
    },
  };
  static readonly CREATED = { id: 1, name: "Rutas del Valle" };
  static readonly ALREADY_REGISTERED = {
    detail: "A company with this name is already registered.",
  };
}

/** The company the visitor registers while marking those of the school: the same data with another name and address, the request it must become, which also asks for a bus, the server's answer and its card in the checklist. */
export class RutaFeliz {
  static readonly NAME = "Ruta Feliz";
  static readonly ADDRESS = "Carrera 15 # 93-40";
  static readonly TYPED = {
    ...RutasDelValle.TYPED,
    "Nombre de la empresa": RutaFeliz.NAME,
    Dirección: RutaFeliz.ADDRESS,
  };
  static readonly REQUEST = {
    ...RutasDelValle.REQUEST,
    body: {
      ...RutasDelValle.REQUEST.body,
      name: RutaFeliz.NAME,
      address: RutaFeliz.ADDRESS,
      with_bus: true,
    },
  };
  static readonly CREATED = { id: 13, name: RutaFeliz.NAME };
  static readonly MARKED_CARD = {
    label: `${RutaFeliz.NAME} ${RutaFeliz.ADDRESS}`,
    marked: true,
  };
}
