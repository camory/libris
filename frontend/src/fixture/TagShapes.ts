import { expect } from "vitest";

export const someTags = expect.toSatisfy(
  (value: unknown) =>
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((tag) => aTag.asymmetricMatch(tag)),
  "at least one tag",
);

const aTag = expect.toSatisfy(
  (value: unknown) =>
    value !== null &&
    typeof value === "object" &&
    Object.keys(value).sort().join() === "mine,name" &&
    typeof (value as { name: unknown }).name === "string" &&
    typeof (value as { mine: unknown }).mine === "boolean",
  "a tag",
);
