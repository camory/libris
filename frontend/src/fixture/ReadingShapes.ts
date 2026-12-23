import { expect } from "vitest";

const states = ["TO_READ", "READING", "FINISHED", "ABANDONED"];

function isReading(value: { state: unknown; rating: unknown }) {
  return (
    (value.state === null || states.includes(value.state as string)) &&
    (value.rating === null || typeof value.rating === "number")
  );
}

export const aReading = expect.toSatisfy(
  (value: unknown) =>
    value !== null &&
    typeof value === "object" &&
    Object.keys(value).sort().join() === "rating,state" &&
    isReading(value as { state: unknown; rating: unknown }),
  "a reading",
);

export const aReadingOrNull = expect.toSatisfy(
  (value: unknown) => value === null || aReading.asymmetricMatch(value),
  "a reading or null",
);

export const readerReadings = expect.toSatisfy(
  (value: unknown) =>
    Array.isArray(value) &&
    value.every(
      (reading) =>
        Object.keys(reading).sort().join() === "rating,reader,state" &&
        isReading(reading) &&
        Object.keys(reading.reader).sort().join() === "displayName,id" &&
        typeof reading.reader.id === "string" &&
        typeof reading.reader.displayName === "string",
    ),
  "other readers' readings, each with its reader",
);
