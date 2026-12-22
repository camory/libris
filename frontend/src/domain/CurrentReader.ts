import type { Bookshelf } from "./Bookshelf";

export interface CurrentReader {
  id: string;
  username: string;
  displayName: string;
  email: string;
  role: ReaderRole;
  defaultBookshelf: Bookshelf;
}

export type ReaderRole = "READER" | "ADMIN";
