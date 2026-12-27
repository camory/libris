import { nameOrder } from "./nameOrder";

export interface EditionPreview<Isbn13 extends string | null = string> {
  isbn13: Isbn13;
  kind: Kind;
  title: string;
  subtitle: string | null;
  contributions: Contribution[];
  series: SeriesEntry | null;
  collection: string | null;
  publisher: string | null;
  publicationYear: number | null;
  language: string | null;
  pageCount: number | null;
  summary: string | null;
}

export type Kind = "BOOK" | "BD" | "MANGA";

export interface Contribution {
  name: string;
  role: ContributionRole;
}

export type ContributionRole = "WRITER" | "ARTIST" | "COLOURIST" | "TRANSLATOR";

export interface SeriesEntry {
  name: string;
  volumeNumber: number | null;
}

export interface EditionAuthor {
  name: string;
  roles: ContributionRole[];
}

export function authorsInOrder(
  authors: Contribution[],
  locale: string,
): EditionAuthor[] {
  const played = new Map<string, ContributionRole[]>();
  for (const { name, role } of authors) {
    const roles = played.get(name) ?? [];
    if (!roles.includes(role)) {
      roles.push(role);
    }
    played.set(name, roles);
  }
  const byName = nameOrder(locale);
  return [...played]
    .map(([name, roles]) => ({ name, roles: roles.sort(byRole) }))
    .sort((a, b) => byRole(a.roles[0], b.roles[0]) || byName(a.name, b.name));
}

export function roleChoicesOf(
  roles: ContributionRole[],
): { role: ContributionRole; chosen: boolean }[] {
  return ROLES.map((role) => ({ role, chosen: roles.includes(role) }));
}

export function rolesToggled(
  roles: ContributionRole[],
  role: ContributionRole,
): ContributionRole[] {
  return roles.includes(role)
    ? roles.filter((each) => each !== role)
    : [...roles, role].sort(byRole);
}

function byRole(a: ContributionRole, b: ContributionRole) {
  return ROLES.indexOf(a) - ROLES.indexOf(b);
}

const ROLES: ContributionRole[] = [
  "WRITER",
  "ARTIST",
  "COLOURIST",
  "TRANSLATOR",
];
