import type { Edition } from "./Edition";
import type { Kind } from "./EditionPreview";
import { foldOf } from "./foldOf";
import { nameOrder } from "./nameOrder";

export interface Series {
  id: string;
  name: string;
  editionCount: number;
  coverUrl: string | null;
  kind: Kind;
  sharesName?: boolean;
}

export interface SeriesNameKinds {
  name: string;
  kinds: Kind[];
}

export interface SeriesWithEditions extends Series {
  editions: Edition[];
}

export function seriesInOrder(series: Series[], locale: string): Series[] {
  const byName = nameOrder(locale);
  return [...series].sort(
    (a, b) =>
      byName(a.name, b.name) ||
      kindsInOrder.indexOf(a.kind) - kindsInOrder.indexOf(b.kind),
  );
}

const kindsInOrder: Kind[] = ["BOOK", "BD", "MANGA"];

export function seriesFoundBy(
  text: string,
  series: Series[],
  locale: string,
): Series[] {
  const words = wordsOf(text, locale);
  return series.filter((one) => {
    const nameWords = wordsOf(one.name, locale);
    return words.every((word) =>
      nameWords.some((nameWord) => nameWord.startsWith(word)),
    );
  });
}

function wordsOf(text: string, locale: string) {
  return folded(text, locale)
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word !== "");
}

function folded(text: string, locale: string) {
  return Array.from(text)
    .map((character) => foldOf(character, locale))
    .join("");
}
