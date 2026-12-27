import type { Edition } from "./Edition";
import type { Kind } from "./EditionPreview";
import { nameOrder } from "./nameOrder";

export interface Series {
  id: string;
  name: string;
  editionCount: number;
  coverUrl: string | null;
  kind: Kind | null;
}

export interface SeriesWithEditions extends Series {
  editions: Edition[];
}

export function seriesInOrder(series: Series[], locale: string): Series[] {
  const byName = nameOrder(locale);
  return [...series].sort((a, b) => byName(a.name, b.name));
}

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
    .map((character) =>
      character
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .toLocaleUpperCase(locale)
        .toLocaleLowerCase(locale),
    )
    .map((character) => plainSpellingOf[character] ?? character)
    .join("");
}

const plainSpellingOf: Record<string, string> = {
  ø: "o",
  ł: "l",
  œ: "oe",
  æ: "ae",
};
