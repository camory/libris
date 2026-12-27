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
  return series.filter((one) =>
    one.name
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .startsWith(text),
  );
}
