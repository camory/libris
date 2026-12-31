import type { Edition } from "./Edition";
import type { Reader } from "./Reader";
import { nameOrder } from "./nameOrder";

export interface Wish {
  wishedAt: Date;
}

export interface ReaderWish extends Wish {
  reader: Reader;
}

export interface EditionWishes {
  mine: Wish | null;
  others: ReaderWish[];
}

export interface WishedEdition {
  edition: Edition;
  wishes: ReaderWish[];
}

export interface Wishes {
  readers: Reader[];
  editions: WishedEdition[];
}

export function readerChosen(
  id: string,
  me: Reader,
  sharing: Reader[],
): Reader | null {
  return [me, ...sharing].find((reader) => reader.id === id) ?? null;
}

export function wishedBy(
  readerId: string,
  editions: WishedEdition[],
): (WishedEdition & Wish)[] {
  return editions
    .flatMap((wished) =>
      wished.wishes
        .filter(({ reader }) => reader.id === readerId)
        .map(({ wishedAt }) => ({ ...wished, wishedAt })),
    )
    .sort((a, b) => b.wishedAt.getTime() - a.wishedAt.getTime());
}

export function wishesSeenBy(
  readerId: string,
  wishes: ReaderWish[],
): EditionWishes {
  const mine = wishes.find(({ reader }) => reader.id === readerId);
  return {
    mine: mine === undefined ? null : { wishedAt: mine.wishedAt },
    others: wishes.filter(({ reader }) => reader.id !== readerId),
  };
}

export function wishersNamed(
  { mine, others }: EditionWishes,
  me: string,
  locale: string,
): string[] {
  const names = readersWishing(others, locale).map(
    ({ displayName }) => displayName,
  );
  return mine === null ? names : [...names, me];
}

export function readersWishing(wishes: ReaderWish[], locale: string): Reader[] {
  const byName = nameOrder(locale);
  return wishes
    .map(({ reader }) => reader)
    .sort((a, b) => byName(a.displayName, b.displayName));
}
