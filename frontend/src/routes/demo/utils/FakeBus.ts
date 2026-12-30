import { BusColorOptions, FakeBusOptions } from "@/routes/demo/constants";
import { FakeData } from "@/routes/demo/utils/FakeData";
import { type BusColor, type BusFieldName } from "@/shared/constants";

/** The invented data of a bus, its conductor and its monitor: a text for each field and a color. */
interface FakeBusData {
  values: Record<BusFieldName, string>;
  color: BusColor;
}

/** Invents buses, so that a visitor can fill in the steps without typing. */
export class FakeBus {
  /** Return the random data of an invented bus that every step accepts, with names short enough for the drawing to show them whole. */
  static create(): FakeBusData {
    const [conductorDocument, monitorDocument] = FakeData.twoDocuments();
    return {
      values: {
        plate: FakeBus.plate(),
        model: FakeData.oneOf(FakeBusOptions.MODELS),
        "conductor.name": FakeBus.fullName(),
        "conductor.document": conductorDocument,
        "conductor.phone": FakeData.phone(),
        "conductor.license_number": FakeBus.licenseNumber(),
        "monitor.name": FakeBus.fullName(),
        "monitor.document": monitorDocument,
        "monitor.phone": FakeData.phone(),
      },
      color: FakeData.oneOf(BusColorOptions.IN_ORDER),
    };
  }

  /** Return a plate, such as "KLM 482". */
  private static plate() {
    const { PLATE_LETTERS, PLATE_LETTER_COUNT, PLATE_DIGIT_COUNT } =
      FakeBusOptions;
    const letters = Array.from({ length: PLATE_LETTER_COUNT }, () =>
      FakeData.oneOf([...PLATE_LETTERS]),
    ).join("");
    return `${letters} ${FakeData.digits(PLATE_DIGIT_COUNT)}`;
  }

  /** Return a first name and a last name. */
  private static fullName() {
    return `${FakeData.firstName()} ${FakeData.lastName()}`;
  }

  /** Return a license number, such as "LC-405172". */
  private static licenseNumber() {
    const { LICENSE_PREFIX, LICENSE_DIGIT_COUNT } = FakeBusOptions;
    return LICENSE_PREFIX + FakeData.digits(LICENSE_DIGIT_COUNT);
  }
}
