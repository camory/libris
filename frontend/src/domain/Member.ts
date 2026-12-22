import type { Reader } from "./Reader";
import type { MembershipRole } from "./ReaderBookshelf";
import { nameOrder } from "./nameOrder";

export interface Member {
  reader: Reader;
  role: MembershipRole;
}

export function membersInOrder(
  members: Member[],
  readerId: string,
  locale: string,
): Member[] {
  const byName = nameOrder(locale);
  const others = members.filter((member) => member.reader.id !== readerId);
  const withRole = (role: MembershipRole) =>
    others
      .filter((member) => member.role === role)
      .sort((a, b) => byName(a.reader.displayName, b.reader.displayName));
  return [
    ...members.filter((member) => member.reader.id === readerId),
    ...withRole("OWNER"),
    ...withRole("VIEWER"),
  ];
}

export function nonMembersInOrder(
  readers: Reader[],
  members: Member[],
  locale: string,
): Reader[] {
  const memberIds = new Set(members.map((member) => member.reader.id));
  const byName = nameOrder(locale);
  return readers
    .filter((reader) => !memberIds.has(reader.id))
    .sort((a, b) => byName(a.displayName, b.displayName));
}

export function isOwnedBy(members: Member[], readerId: string): boolean {
  return members.some(
    (member) => member.reader.id === readerId && member.role === "OWNER",
  );
}
