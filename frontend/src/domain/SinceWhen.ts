export type SinceUnit = "today" | "yesterday" | "days";

export interface SinceWhen {
  unit: SinceUnit;
  count: number;
}

export function sinceWhen(instant: Date, now: Date): SinceWhen {
  const days = calendarDayOf(now) - calendarDayOf(instant);
  if (days <= 0) return { unit: "today", count: 0 };
  if (days === 1) return { unit: "yesterday", count: 1 };
  return { unit: "days", count: days };
}

function calendarDayOf(date: Date): number {
  return (
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / dayInMs
  );
}

const dayInMs = 24 * 60 * 60 * 1000;
