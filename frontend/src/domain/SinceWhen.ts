export type SinceUnit = "today" | "yesterday";

export interface SinceWhen {
  unit: SinceUnit;
  count: number;
}

export function sinceWhen(instant: Date, now: Date): SinceWhen {
  const days = calendarDayOf(now) - calendarDayOf(instant);
  if (days <= 0) return { unit: "today", count: 0 };
  return { unit: "yesterday", count: days };
}

function calendarDayOf(date: Date): number {
  return (
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / dayInMs
  );
}

const dayInMs = 24 * 60 * 60 * 1000;
