import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import type { Edition } from "../../domain/Edition";
import type { Contribution, Kind } from "../../domain/EditionPreview";
import type { SeriesWithEditions } from "../../domain/Series";
import { createLibrisI18n } from "../i18n";
import SeriesCard from "./SeriesCard.vue";

describe("SeriesCard", () => {
  it("reads a tome alone as itself", () => {
    // Given
    const series = owning("MANGA", [1, 3]);

    // When
    const wrapper = show(series);

    // Then
    expect(words(wrapper.element)).toBe(
      "Tomes possédés 1, 3 Tomes manquants 2",
    );
  });

  it("reads a run of two as both", () => {
    // Given
    const series = owning("MANGA", [1, 2, 5, 6]);

    // When
    const wrapper = show(series);

    // Then
    expect(words(wrapper.element)).toBe(
      "Tomes possédés 1, 2, 5, 6 Tomes manquants 3, 4",
    );
  });

  it("reads a run of three or more as its ends", () => {
    // Given
    const series = owning("MANGA", [1, 2, 3, 7]);

    // When
    const wrapper = show(series);

    // Then
    expect(words(wrapper.element)).toBe(
      "Tomes possédés 1 à 3, 7 Tomes manquants 4 à 6",
    );
  });

  it("has no missing row when no tome is missing", () => {
    // Given
    const series = owning("MANGA", [1, 2]);

    // When
    const wrapper = show(series);

    // Then
    expect(words(wrapper.element)).toBe("Tomes possédés 1, 2");
  });

  it("says albums for a BD", () => {
    // Given
    const series = owning("BD", [1, 3]);

    // When
    const wrapper = show(series);

    // Then
    expect(words(wrapper.element)).toBe(
      "Albums possédés 1, 3 Albums manquants 2",
    );
  });

  it("says tomes when the editions differ in kind", () => {
    // Given
    const series = owning(null, [1, 3]);

    // When
    const wrapper = show(series);

    // Then
    expect(words(wrapper.element)).toBe(
      "Tomes possédés 1, 3 Tomes manquants 2",
    );
  });

  it("names the authors of the series", () => {
    // Given
    const series = owning("BD", [1, 2], [goscinny, uderzo]);

    // When
    const wrapper = show(series);

    // Then
    expect(words(wrapper.element)).toBe(
      "Albums possédés 1, 2 Auteurs René Goscinny, Albert Uderzo",
    );
  });

  it("says auteur for one author", () => {
    // Given
    const series = owning("BD", [1, 2], [goscinny]);

    // When
    const wrapper = show(series);

    // Then
    expect(words(wrapper.element)).toBe(
      "Albums possédés 1, 2 Auteur René Goscinny",
    );
  });

  it("names the publishers after the authors", () => {
    // Given
    const series = owning("BD", [1, 2], [goscinny], ["Hachette", "Orion"]);

    // When
    const wrapper = show(series);

    // Then
    expect(words(wrapper.element)).toBe(
      "Albums possédés 1, 2 Auteur René Goscinny Éditeurs Hachette, Orion",
    );
  });

  it("says éditeur for one publisher", () => {
    // Given
    const series = owning("BD", [1, 2], [], ["Hachette", "Hachette"]);

    // When
    const wrapper = show(series);

    // Then
    expect(words(wrapper.element)).toBe(
      "Albums possédés 1, 2 Éditeur Hachette",
    );
  });

  it("draws nothing when no row is left", () => {
    // Given
    const series = owning("BD", [null]);

    // When
    const wrapper = show(series);

    // Then
    expect(wrapper.find("*").exists()).toBe(false);
  });
});

const goscinny: Contribution = { name: "René Goscinny", role: "WRITER" };
const uderzo: Contribution = { name: "Albert Uderzo", role: "ARTIST" };

function show(series: SeriesWithEditions) {
  return mount(SeriesCard, {
    props: { series },
    global: { plugins: [createLibrisI18n()] },
  });
}

function words(element: Element) {
  const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const words: string[] = [];
  while (texts.nextNode()) {
    const text = texts.currentNode.textContent?.trim();
    if (text) words.push(text);
  }
  return words.join(" ");
}

function owning(
  kind: Kind | null,
  tomes: (number | null)[],
  authors: Contribution[] = [],
  publishers: string[] = [],
): SeriesWithEditions {
  return {
    id: "5a6b7c8d-9e0f-4a1b-8c2d-3e4f5a6b7c8d",
    name: "One piece",
    editionCount: tomes.length,
    coverUrl: null,
    kind,
    editions: tomes.map((tome, i) =>
      edition(kind ?? "MANGA", tome, authors, publishers[i] ?? null),
    ),
  };
}

function edition(
  kind: Kind,
  volumeNumber: number | null,
  authors: Contribution[],
  publisher: string | null,
): Edition {
  return {
    id: crypto.randomUUID(),
    isbn13: null,
    kind,
    title: `One piece ${volumeNumber}`,
    subtitle: null,
    contributions: authors,
    series: { name: "One piece", volumeNumber },
    collection: null,
    publisher,
    publicationYear: null,
    language: null,
    pageCount: null,
    summary: null,
    coverUrl: null,
    copies: [],
  };
}
