import type { Bookshelf } from "./Bookshelf";
import { nameOrder } from "./nameOrder";

export interface ReaderBookshelf extends Bookshelf {
  role: MembershipRole;
}

export type MembershipRole = "OWNER" | "VIEWER";

export function membershipsInOrder(
  memberships: ReaderBookshelf[],
  defaultBookshelfId: string,
  locale: string,
): ReaderBookshelf[] {
  const isDefault = ({ id }: ReaderBookshelf) => id === defaultBookshelfId;
  const byName = nameOrder(locale);
  return [
    ...memberships.filter(isDefault),
    ...memberships
      .filter((membership) => !isDefault(membership))
      .sort((a, b) => byName(a.name, b.name)),
  ];
}
