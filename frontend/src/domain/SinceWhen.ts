export type SinceUnit =
  "today" | "yesterday" | "days" | "weeks" | "months" | "years";

export interface SinceWhen {
  unit: SinceUnit;
  count: number;
}

export function sinceWhen(instant: Date, now: Date): SinceWhen {
  const days = calendarDayOf(now) - calendarDayOf(instant);
  if (days <= 0) return { unit: "today", count: 0 };
  if (days === 1) return { unit: "yesterday", count: 1 };
  if (days < 7) return { unit: "days", count: days };
  if (days < 30) return { unit: "weeks", count: Math.floor(days / 7) };
  if (days < 365) return { unit: "months", count: Math.floor(days / 30) };
  return { unit: "years", count: Math.floor(days / 365) };
}

function calendarDayOf(date: Date): number {
  return (
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / dayInMs
  );
}

const dayInMs = 24 * 60 * 60 * 1000;
