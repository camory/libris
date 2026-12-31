import { nameOrder } from "./nameOrder";

export interface Reader {
  id: string;
  displayName: string;
}

export function readersInOrder(readers: Reader[], locale: string): Reader[] {
  const byName = nameOrder(locale);
  return [...readers].sort((a, b) => byName(a.displayName, b.displayName));
}
