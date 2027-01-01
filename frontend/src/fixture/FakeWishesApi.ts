import type {
  WishAnswer,
  WishEditionAnswer,
  WishesApi,
} from "../application/WishesApi";
import type { Edition } from "../domain/Edition";
import type { EditionPreview } from "../domain/EditionPreview";
import type { Reader } from "../domain/Reader";
import type { EditionWishes, ReaderWish, Wish, Wishes } from "../domain/Wish";

export type WishAsked =
  | { wish: string }
  | {
      wishEdition: EditionPreview<string | null>;
      coverSource?: string | null;
    }
  | { takeBack: string };

export class FakeWishesApi implements WishesApi {
  readonly asked: WishAsked[] = [];
  listed = 0;
  private readonly editions = new Map<string, Edition>();
  private readonly mine = new Map<string, Wish>();
  private readonly others = new Map<string, ReaderWish[]>();
  private sharing: Reader[] = [];
  private stored: Edition | null = null;
  private answering = true;
  private held: Promise<void> = Promise.resolve();

  constructor(private readonly me: Reader) {}

  readerHasWished(edition: Edition, wishedAt: Date): this {
    this.editions.set(edition.id, edition);
    this.mine.set(edition.id, { wishedAt });
    return this;
  }

  anotherReaderHasWished(edition: Edition, wishes: ReaderWish[]): this {
    this.editions.set(edition.id, edition);
    this.others.set(edition.id, wishes);
    return this;
  }

  sharingReadersAre(readers: Reader[]): this {
    this.sharing = [...readers];
    return this;
  }

  theWishStores(edition: Edition): this {
    this.stored = edition;
    return this;
  }

  doesNotAnswer(): this {
    this.answering = false;
    return this;
  }

  answersAfter(held: Promise<void>): this {
    this.held = held;
    return this;
  }

  keptOf(editionId: string): EditionWishes {
    const mine = this.mine.get(editionId);
    return {
      mine: mine === undefined ? null : { ...mine },
      others: (this.others.get(editionId) ?? []).map((each) => ({ ...each })),
    };
  }

  async wish(editionId: string): Promise<WishAnswer> {
    this.asked.push({ wish: editionId });
    await this.answer();
    const wish = this.mine.get(editionId) ?? { wishedAt: new Date() };
    this.mine.set(editionId, wish);
    return { outcome: "wished", wish: { ...wish } };
  }

  async wishEdition(
    edition: EditionPreview<string | null>,
    coverSource?: string | null,
  ): Promise<WishEditionAnswer> {
    this.asked.push(
      coverSource === undefined
        ? { wishEdition: edition }
        : { wishEdition: edition, coverSource },
    );
    await this.answer();
    if (this.stored === null) throw Error("No edition the wish stores");
    const { id } = this.stored;
    this.editions.set(id, this.stored);
    if (!this.mine.has(id)) this.mine.set(id, { wishedAt: new Date() });
    return { outcome: "wished", editionId: id, wishes: this.keptOf(id) };
  }

  async takeBack(editionId: string): Promise<void> {
    this.asked.push({ takeBack: editionId });
    await this.answer();
    this.mine.delete(editionId);
  }

  async wishes(): Promise<Wishes> {
    this.listed += 1;
    await this.answer();
    const editions = [...this.editions.values()]
      .map((edition) => ({ edition, wishes: this.everyWishOf(edition.id) }))
      .filter(({ wishes }) => wishes.length > 0)
      .sort((a, b) => latest(b.wishes) - latest(a.wishes));
    return { readers: [...this.sharing], editions };
  }

  private everyWishOf(editionId: string): ReaderWish[] {
    const { mine, others } = this.keptOf(editionId);
    const all = mine === null ? others : [...others, { ...mine, reader: this.me }];
    return all.sort((a, b) => b.wishedAt.getTime() - a.wishedAt.getTime());
  }

  private async answer(): Promise<void> {
    if (!this.answering) throw new TypeError("Failed to fetch");
    await this.held;
  }
}

function latest(wishes: ReaderWish[]): number {
  return Math.max(...wishes.map(({ wishedAt }) => wishedAt.getTime()));
}
