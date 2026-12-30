import type { Edition } from "./Edition";
import type { Reader } from "./Reader";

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
