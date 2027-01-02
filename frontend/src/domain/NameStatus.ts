import type { Kind } from "./EditionPreview";
import { nameOrder } from "./nameOrder";
import type { SeriesNameKinds } from "./Series";

export type NameStatus = "existing" | "new";

export function nameStatus(
  typed: string,
  names: string[] | null,
  locale: string,
): NameStatus | null {
  const text = typed.trim();
  if (text === "" || names === null) return null;
  const byName = nameOrder(locale);
  return names.some((name) => byName(name, text) === 0) ? "existing" : "new";
}

export function seriesNameStatus(
  typed: string,
  kind: Kind,
  names: SeriesNameKinds[] | null,
  locale: string,
): NameStatus | null {
  const ofTheKind = names
    ?.filter(({ kinds }) => kinds.includes(kind))
    .map(({ name }) => name);
  return nameStatus(typed, ofTheKind ?? null, locale);
}
