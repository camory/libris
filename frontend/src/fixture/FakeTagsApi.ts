import type { SetTagsAnswer, TagsApi } from "../application/TagsApi";
import type { Edition } from "../domain/Edition";
import type { Tag } from "../domain/Tag";

export class FakeTagsApi implements TagsApi {
  readonly asked: { editionId: string; names: string[] }[] = [];
  private readonly mine = new Map<string, string[]>();
  private readonly household = new Map<string, string[]>();
  private seen: string[] | Error = [];
  private answering = true;

  readerHasPut(names: string[], on: Edition): this {
    this.mine.set(on.id, [...names]);
    return this;
  }

  householdHasPut(names: string[], on: Edition): this {
    this.household.set(on.id, [...names]);
    return this;
  }

  seesTheNames(...names: string[]): this {
    this.seen = names;
    return this;
  }

  doesNotAnswer(): this {
    this.answering = false;
    return this;
  }

  doesNotAnswerTheNames(): this {
    this.seen = new TypeError("Failed to fetch");
    return this;
  }

  keptOf(editionId: string): Tag[] {
    const mine = this.mine.get(editionId) ?? [];
    const household = this.household.get(editionId) ?? [];
    const mineAlone = mine.filter((name) => !household.includes(name));
    return [...household, ...mineAlone].map((name) => ({
      name,
      mine: mine.includes(name),
    }));
  }

  set(editionId: string, names: string[]): Promise<SetTagsAnswer> {
    this.asked.push({ editionId, names: [...names] });
    if (!this.answering)
      return Promise.reject(new TypeError("Failed to fetch"));
    this.mine.set(editionId, [...names]);
    return Promise.resolve({ outcome: "set", tags: this.keptOf(editionId) });
  }

  names(): Promise<string[]> {
    return this.seen instanceof Error
      ? Promise.reject(this.seen)
      : Promise.resolve([...this.seen]);
  }
}
