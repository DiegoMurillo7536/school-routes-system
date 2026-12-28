import { BusColorOptions, FakeBusOptions } from "@/routes/demo/constants";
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
    const [conductorDocument, monitorDocument] = FakeBus.twoDocuments();
    return {
      values: {
        plate: FakeBus.plate(),
        model: FakeBus.oneOf(FakeBusOptions.MODELS),
        "conductor.name": FakeBus.fullName(),
        "conductor.document": conductorDocument,
        "conductor.phone": FakeBus.phone(),
        "conductor.license_number": FakeBus.licenseNumber(),
        "monitor.name": FakeBus.fullName(),
        "monitor.document": monitorDocument,
        "monitor.phone": FakeBus.phone(),
      },
      color: FakeBus.oneOf(BusColorOptions.IN_ORDER),
    };
  }

  /** Return a plate, such as "KLM 482". */
  private static plate() {
    const { PLATE_LETTERS, PLATE_LETTER_COUNT, PLATE_DIGIT_COUNT } =
      FakeBusOptions;
    const letters = Array.from({ length: PLATE_LETTER_COUNT }, () =>
      FakeBus.oneOf([...PLATE_LETTERS]),
    ).join("");
    return `${letters} ${FakeBus.digits(PLATE_DIGIT_COUNT)}`;
  }

  /** Return a first name and a last name. */
  private static fullName() {
    const { FIRST_NAMES, LAST_NAMES } = FakeBusOptions;
    return `${FakeBus.oneOf(FIRST_NAMES)} ${FakeBus.oneOf(LAST_NAMES)}`;
  }

  /** Return two documents that are always different. */
  private static twoDocuments() {
    const { DOCUMENT_PREFIX, DOCUMENT_DIGIT_COUNT } = FakeBusOptions;
    const total = 10 ** DOCUMENT_DIGIT_COUNT;
    const first = FakeBus.below(total);
    // Moving on from the first number by less than a full turn never returns to it.
    const second = (first + 1 + FakeBus.below(total - 1)) % total;
    return [first, second].map(
      (number) =>
        DOCUMENT_PREFIX + FakeBus.padded(number, DOCUMENT_DIGIT_COUNT),
    );
  }

  /** Return a phone, such as "300 555 0142". */
  private static phone() {
    const { PHONE_PREFIX, PHONE_DIGIT_COUNT } = FakeBusOptions;
    return PHONE_PREFIX + FakeBus.digits(PHONE_DIGIT_COUNT);
  }

  /** Return a license number, such as "LC-405172". */
  private static licenseNumber() {
    const { LICENSE_PREFIX, LICENSE_DIGIT_COUNT } = FakeBusOptions;
    return LICENSE_PREFIX + FakeBus.digits(LICENSE_DIGIT_COUNT);
  }

  /** Return that many random digits. */
  private static digits(count: number) {
    return FakeBus.padded(FakeBus.below(10 ** count), count);
  }

  /** Return the number with zeros before it until it has that many digits. */
  private static padded(number: number, digitCount: number) {
    return String(number).padStart(digitCount, "0");
  }

  /** Return a random item of the list. */
  private static oneOf<Item>(items: readonly Item[]): Item {
    return items[FakeBus.below(items.length)];
  }

  /** Return a random whole number from 0 up to the limit, without reaching it. */
  private static below(limit: number) {
    return Math.floor(Math.random() * limit);
  }
}
