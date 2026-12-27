export function foldOf(character: string, locale: string): string {
  const folded = character
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLocaleUpperCase(locale)
    .toLocaleLowerCase(locale);
  return plainSpellingOf[folded] ?? folded;
}

const plainSpellingOf: Record<string, string> = {
  ø: "o",
  ł: "l",
  œ: "oe",
  æ: "ae",
};
