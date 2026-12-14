import { nameOrder } from "./nameOrder";

export interface Tag {
  name: string;
  mine: boolean;
}

export function tagsInOrder(tags: Tag[], locale: string): Tag[] {
  const byName = nameOrder(locale);
  return [...tags].sort((a, b) => byName(a.name, b.name));
}

export function namesToSuggest(names: string[], tags: Tag[]): string[] {
  const mine = namesOfMine(tags);
  return names.filter((name) => !mine.includes(name));
}

export function namesOfMine(tags: Tag[]): string[] {
  return tags.filter((tag) => tag.mine).map((tag) => tag.name);
}

export function hasRoomForATag(tags: Tag[]): boolean {
  return namesOfMine(tags).length < mostTags;
}

const mostTags = 10;

export function tagNameOf(text: string): string | null {
  const name = text.trim();
  const length = Array.from(name).length;
  return length === 0 || length > longestTagName ? null : name;
}

const longestTagName = 30;
