import { expect } from "vitest";

export const aWish = expect.toSatisfy(
  (value: unknown) =>
    value !== null &&
    typeof value === "object" &&
    Object.keys(value).join() === "wishedAt" &&
    isInstant((value as { wishedAt: unknown }).wishedAt),
  "a wish",
);

export const someReaderWishes = expect.toSatisfy(
  (value: unknown) =>
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(
      (wish) =>
        Object.keys(wish).sort().join() === "reader,wishedAt" &&
        isInstant(wish.wishedAt) &&
        Object.keys(wish.reader).sort().join() === "displayName,id" &&
        typeof wish.reader.id === "string" &&
        typeof wish.reader.displayName === "string",
    ),
  "at least one wish of another reader, with its reader",
);

function isInstant(value: unknown) {
  return value instanceof Date && !Number.isNaN(value.getTime());
}
