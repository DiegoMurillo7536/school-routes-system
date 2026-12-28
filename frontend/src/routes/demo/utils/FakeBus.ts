import { type BusColor, type BusFieldName } from "@/shared/constants";

/** The invented data of a bus, its conductor and its monitor: a text for each field and a color. */
interface FakeBusData {
  values: Record<BusFieldName, string>;
  color: BusColor;
}

/** Invents buses, so that a visitor can fill in the steps without typing. */
export class FakeBus {
  /** Return the data of an invented bus that every step accepts, with names short enough for the drawing to show them whole. */
  static create(): FakeBusData {
    return {
      values: {
        plate: "KLM 482",
        model: "Chevrolet NKR 2022",
        "conductor.name": "Andrés Molina",
        "conductor.document": "1020555114",
        "conductor.phone": "300 555 0142",
        "conductor.license_number": "LC-405172",
        "monitor.name": "Lucía Herrera",
        "monitor.document": "1020555126",
        "monitor.phone": "300 555 0157",
      },
      color: "green",
    };
  }
}
