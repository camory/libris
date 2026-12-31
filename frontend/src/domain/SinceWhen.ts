export type SinceUnit = "today";

export interface SinceWhen {
  unit: SinceUnit;
  count: number;
}

export function sinceWhen(instant: Date, now: Date): SinceWhen {
  const days = Math.floor((now.getTime() - instant.getTime()) / dayInMs);
  return { unit: "today", count: days };
}

const dayInMs = 24 * 60 * 60 * 1000;
