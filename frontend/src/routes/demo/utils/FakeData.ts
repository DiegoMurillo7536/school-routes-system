import { FakePersonOptions } from "@/routes/demo/constants";

/** The random pieces that the invented data of the demo is made from. */
export class FakeData {
  /** Return a first name. */
  static firstName() {
    return FakeData.oneOf(FakePersonOptions.FIRST_NAMES);
  }

  /** Return a last name. */
  static lastName() {
    return FakeData.oneOf(FakePersonOptions.LAST_NAMES);
  }

  /** Return two documents that are always different. */
  static twoDocuments() {
    const { DOCUMENT_PREFIX, DOCUMENT_DIGIT_COUNT } = FakePersonOptions;
    const total = 10 ** DOCUMENT_DIGIT_COUNT;
    const first = FakeData.below(total);
    // Moving on from the first number by less than a full turn never returns to it.
    const second = (first + 1 + FakeData.below(total - 1)) % total;
    return [first, second].map(
      (number) =>
        DOCUMENT_PREFIX + FakeData.padded(number, DOCUMENT_DIGIT_COUNT),
    );
  }

  /** Return a phone, such as "300 555 0142". */
  static phone() {
    const { PHONE_PREFIX, PHONE_DIGIT_COUNT } = FakePersonOptions;
    return PHONE_PREFIX + FakeData.digits(PHONE_DIGIT_COUNT);
  }

  /** Return that many random digits. */
  static digits(count: number) {
    return FakeData.padded(FakeData.below(10 ** count), count);
  }

  /** Return a random item of the list. */
  static oneOf<Item>(items: readonly Item[]): Item {
    return items[FakeData.below(items.length)];
  }

  /** Return the number with zeros before it until it has that many digits. */
  private static padded(number: number, digitCount: number) {
    return String(number).padStart(digitCount, "0");
  }

  /** Return a random whole number from 0 up to the limit, without reaching it. */
  private static below(limit: number) {
    return Math.floor(Math.random() * limit);
  }
}
