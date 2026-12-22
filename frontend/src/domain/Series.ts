import type { Book } from "./Book";
import type { Kind } from "./EditionPreview";
import { nameOrder } from "./nameOrder";

export interface Series {
  id: string;
  name: string;
  volumeCount: number;
  coverUrl: string | null;
  kind: Kind | null;
}

export interface SeriesWithBooks extends Series {
  books: Book[];
}

export function seriesInOrder(series: Series[], locale: string): Series[] {
  const byName = nameOrder(locale);
  return [...series].sort((a, b) => byName(a.name, b.name));
}
