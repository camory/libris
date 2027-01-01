import type { Bookshelf } from "./Bookshelf";
import { nameOrder } from "./nameOrder";

export interface ReaderBookshelf extends Bookshelf {
  role: MembershipRole;
}

export type MembershipRole = "OWNER" | "VIEWER";

export function bookshelvesToChoose(
  readerBookshelves: ReaderBookshelf[],
  defaultBookshelfId: string,
  locale: string,
): ReaderBookshelf[] {
  if (readerBookshelves.length < 2) return [];
  return readerBookshelvesInOrder(
    readerBookshelves,
    defaultBookshelfId,
    locale,
  );
}

export function readerBookshelvesInOrder(
  readerBookshelves: ReaderBookshelf[],
  defaultBookshelfId: string,
  locale: string,
): ReaderBookshelf[] {
  const isDefault = ({ id }: ReaderBookshelf) => id === defaultBookshelfId;
  const byName = nameOrder(locale);
  return [
    ...readerBookshelves.filter(isDefault),
    ...readerBookshelves
      .filter((bookshelf) => !isDefault(bookshelf))
      .sort((a, b) => byName(a.name, b.name)),
  ];
}

export function bookshelfChosen(
  id: string,
  readerBookshelves: ReaderBookshelf[],
): ReaderBookshelf | null {
  return readerBookshelves.find((bookshelf) => bookshelf.id === id) ?? null;
}
