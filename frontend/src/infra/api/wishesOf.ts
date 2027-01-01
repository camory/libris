import type { EditionWishes, ReaderWish, Wish } from "../../domain/Wish";

export interface WishesResponse {
  myWish: WishResponse | null;
  wishes: ReaderWishResponse[];
}

export interface WishResponse {
  wishedAt: string;
}

export interface ReaderWishResponse extends WishResponse {
  reader: { id: string; displayName: string };
}

export function wishesOf(body: WishesResponse): EditionWishes {
  return {
    mine: body.myWish === null ? null : wishOf(body.myWish),
    others: body.wishes.map(readerWishOf),
  };
}

export function wishOf(wish: WishResponse): Wish {
  return { wishedAt: new Date(wish.wishedAt) };
}

export function readerWishOf(wish: ReaderWishResponse): ReaderWish {
  return {
    ...wishOf(wish),
    reader: { id: wish.reader.id, displayName: wish.reader.displayName },
  };
}
