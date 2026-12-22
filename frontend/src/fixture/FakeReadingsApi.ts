import type { ReadingsApi, SetReadingAnswer } from "../application/ReadingsApi";
import type { Edition } from "../domain/Edition";
import type {
  EditionReadings,
  HouseholdReading,
  Reading,
} from "../domain/Reading";

export class FakeReadingsApi implements ReadingsApi {
  readonly asked: { editionId: string; reading: Reading }[] = [];
  private readonly mine = new Map<string, Reading>();
  private readonly household = new Map<string, HouseholdReading[]>();
  private answering = true;

  constructor(private readonly catalogue: Edition[] = []) {}

  readerHasSet(reading: Reading, of: Edition): this {
    this.keep(of.id, reading);
    return this;
  }

  householdHasSet(readings: HouseholdReading[], of: Edition): this {
    this.household.set(of.id, readings);
    return this;
  }

  doesNotAnswer(): this {
    this.answering = false;
    return this;
  }

  keptOf(editionId: string): EditionReadings {
    const mine = this.mine.get(editionId);
    return {
      mine: mine === undefined ? null : { ...mine },
      household: (this.household.get(editionId) ?? []).map((each) => ({
        ...each,
      })),
    };
  }

  set(editionId: string, reading: Reading): Promise<SetReadingAnswer> {
    this.asked.push({ editionId, reading: { ...reading } });
    if (!this.answering)
      return Promise.reject(new TypeError("Failed to fetch"));
    if (reading.state === null && reading.rating === null) {
      this.mine.delete(editionId);
      return Promise.resolve({ outcome: "set", reading: null });
    }
    this.keep(editionId, reading);
    return Promise.resolve({ outcome: "set", reading: { ...reading } });
  }

  list(state: "READING" | "TO_READ"): Promise<Edition[]> {
    if (!this.answering)
      return Promise.reject(new TypeError("Failed to fetch"));
    const lastSetFirst = [...this.mine].reverse();
    return Promise.resolve(
      lastSetFirst
        .filter(([, reading]) => reading.state === state)
        .map(([editionId]) => this.catalogue.find(({ id }) => id === editionId))
        .filter((edition) => edition !== undefined),
    );
  }

  private keep(editionId: string, reading: Reading) {
    const stateChanged = this.mine.get(editionId)?.state !== reading.state;
    if (stateChanged) this.mine.delete(editionId);
    this.mine.set(editionId, { ...reading });
  }
}
