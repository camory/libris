import { nameOrder } from "./nameOrder";

export interface Tag {
  name: string;
  mine: boolean;
}

export function tagsInOrder(tags: Tag[], locale: string): Tag[] {
  const byName = nameOrder(locale);
  return [...tags].sort((a, b) => byName(a.name, b.name));
}
