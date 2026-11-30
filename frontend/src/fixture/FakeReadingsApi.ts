import type { ReadingsApi, SetReadingAnswer } from "../application/ReadingsApi";
import type { Book } from "../domain/Book";
import type {
  BookReadings,
  HouseholdReading,
  Reading,
} from "../domain/Reading";

export class FakeReadingsApi implements ReadingsApi {
  readonly asked: { bookId: string; reading: Reading }[] = [];
  private readonly mine = new Map<string, Reading>();
  private readonly household = new Map<string, HouseholdReading[]>();
  private answering = true;

  constructor(private readonly catalogue: Book[] = []) {}

  readerHasSet(reading: Reading, of: Book): this {
    this.keep(of.id, reading);
    return this;
  }

  householdHasSet(readings: HouseholdReading[], of: Book): this {
    this.household.set(of.id, readings);
    return this;
  }

  doesNotAnswer(): this {
    this.answering = false;
    return this;
  }

  of(bookId: string): Promise<BookReadings> {
    if (!this.answering)
      return Promise.reject(new TypeError("Failed to fetch"));
    return Promise.resolve(this.keptOf(bookId));
  }

  keptOf(bookId: string): BookReadings {
    const mine = this.mine.get(bookId);
    return {
      mine: mine === undefined ? null : { ...mine },
      household: (this.household.get(bookId) ?? []).map((each) => ({
        ...each,
      })),
    };
  }

  set(bookId: string, reading: Reading): Promise<SetReadingAnswer> {
    this.asked.push({ bookId, reading: { ...reading } });
    if (!this.answering)
      return Promise.reject(new TypeError("Failed to fetch"));
    if (reading.state === null && reading.rating === null) {
      this.mine.delete(bookId);
      return Promise.resolve({ outcome: "set", reading: null });
    }
    this.keep(bookId, reading);
    return Promise.resolve({ outcome: "set", reading: { ...reading } });
  }

  list(state: "READING" | "TO_READ"): Promise<Book[]> {
    if (!this.answering)
      return Promise.reject(new TypeError("Failed to fetch"));
    const lastSetFirst = [...this.mine].reverse();
    return Promise.resolve(
      lastSetFirst
        .filter(([, reading]) => reading.state === state)
        .map(([bookId]) => this.catalogue.find(({ id }) => id === bookId))
        .filter((book) => book !== undefined),
    );
  }

  private keep(bookId: string, reading: Reading) {
    const stateChanged = this.mine.get(bookId)?.state !== reading.state;
    if (stateChanged) this.mine.delete(bookId);
    this.mine.set(bookId, { ...reading });
  }
}
