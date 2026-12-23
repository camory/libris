import { BookOpen } from "@lucide/vue";
import { within } from "@testing-library/dom";
import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import { nextTick } from "vue";
import type { Edition } from "../../domain/Edition";
import {
  asterixEtSesAmis,
  asterixLeGaulois,
  lePetitPrince,
  romanceDawn,
  salon,
} from "../../fixture/Editions";
import { normalised } from "../../fixture/normalised";
import { createLibrisI18n } from "../i18n";
import { createLibrisRouter } from "../router";
import CatalogueRow from "./CatalogueRow.vue";

describe("CatalogueRow", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("shows the title", async () => {
    // When
    const { screen } = await show(romanceDawn);

    // Then
    expect(screen.getByText("Romance dawn")).toBeDefined();
  });

  it("shows the series and the tome over the title", async () => {
    // When
    const { screen } = await show(romanceDawn);

    // Then
    expect(screen.getByText("One piece · tome 1")).toBeDefined();
  });

  it("says album for a BD", async () => {
    // When
    const { screen } = await show(asterixLeGaulois);

    // Then
    expect(screen.getByText("Astérix · album 1")).toBeDefined();
  });

  it("shows the tome alone over the title in its series", async () => {
    // When
    const { screen } = await show(romanceDawn, { withoutSeriesName: true });

    // Then
    expect(screen.getByText("Tome 1")).toBeDefined();
  });

  it("says album alone for a BD in its series", async () => {
    // When
    const { screen } = await show(asterixLeGaulois, {
      withoutSeriesName: true,
    });

    // Then
    expect(screen.getByText("Album 1")).toBeDefined();
  });

  it("shows no overline for an edition without a tome in its series", async () => {
    // When
    const { wrapper } = await show(asterixEtSesAmis, {
      withoutSeriesName: true,
    });

    // Then
    expect(normalised(wrapper.element)).toMatch(/^Astérix et ses amis/);
  });

  it("shows the series alone when the edition has no tome", async () => {
    // When
    const { screen } = await show(asterixEtSesAmis);

    // Then
    expect(screen.getByText("Astérix")).toBeDefined();
  });

  it("shows no overline when the edition has no series", async () => {
    // When
    const { wrapper } = await show(lePetitPrince);

    // Then
    expect(normalised(wrapper.element)).toMatch(/^Le Petit Prince/);
  });

  it("names the authors on one line, separated by commas", async () => {
    // When
    const { screen } = await show(asterixLeGaulois);

    // Then
    expect(screen.getByText("René Goscinny, Albert Uderzo")).toBeDefined();
  });

  it("names its authors in the order of the card", async () => {
    // Given
    const drawnFirst: Edition = {
      ...asterixLeGaulois,
      contributions: [
        { name: "Albert Uderzo", role: "ARTIST" },
        { name: "René Goscinny", role: "WRITER" },
      ],
    };

    // When
    const { screen } = await show(drawnFirst);

    // Then
    expect(screen.getByText("René Goscinny, Albert Uderzo")).toBeDefined();
  });

  it("names an author of two roles once", async () => {
    // When
    const { screen } = await show(romanceDawn);

    // Then
    expect(screen.getByText("Eiichirō Oda")).toBeDefined();
  });

  it("lists the bookshelves holding a copy, separated by commas", async () => {
    // Given
    const onTwoBookshelves: Edition = {
      ...asterixLeGaulois,
      copies: [
        ...asterixLeGaulois.copies,
        {
          id: "f2a0bf1e-d34c-4bf8-94a9-afb0c1d2e3fa",
          bookshelf: { ...salon, role: "OWNER" },
        },
      ],
    };

    // When
    const { screen } = await show(onTwoBookshelves);

    // Then
    expect(screen.getByText("Bibliothèque de Léa, Salon")).toBeDefined();
  });

  it("lists its bookshelves by name", async () => {
    // Given
    const onSalonFirst: Edition = {
      ...asterixLeGaulois,
      copies: [
        {
          id: "f2a0bf1e-d34c-4bf8-94a9-afb0c1d2e3fa",
          bookshelf: { ...salon, role: "OWNER" },
        },
        ...asterixLeGaulois.copies,
      ],
    };

    // When
    const { screen } = await show(onSalonFirst);

    // Then
    expect(screen.getByText("Bibliothèque de Léa, Salon")).toBeDefined();
  });

  it("counts the copies of a bookshelf holding more than one", async () => {
    // When
    const { screen } = await show(romanceDawn);

    // Then
    expect(
      screen.getByText("Bibliothèque de Léa · 2 exemplaires, Salon"),
    ).toBeDefined();
  });

  it("shows the cover, named after the edition", async () => {
    // When
    const { screen } = await show(romanceDawn);

    // Then
    const cover = screen.getByRole("img", {
      name: "Couverture de Romance dawn",
    });
    expect(cover.getAttribute("src")).toBe(romanceDawn.coverUrl);
  });

  it("shows a BookOpen icon when the edition has no cover", async () => {
    // When
    const { wrapper, screen } = await show(lePetitPrince);

    // Then
    expect(screen.queryByRole("img")).toBeNull();
    expect(wrapper.findAllComponents(BookOpen)).toHaveLength(1);
  });

  it("shows a BookOpen icon when the cover does not load", async () => {
    // Given
    const { wrapper, screen } = await show(romanceDawn);

    // When
    screen.getByRole("img").dispatchEvent(new Event("error"));
    await nextTick();

    // Then
    expect(screen.queryByRole("img")).toBeNull();
    expect(wrapper.findAllComponents(BookOpen)).toHaveLength(1);
  });

  it("reads its parts separated by one space", async () => {
    // When
    const { wrapper } = await show(romanceDawn);

    // Then
    expect(normalised(wrapper.element)).toBe(
      "One piece · tome 1 Romance dawn Eiichirō Oda Bibliothèque de Léa · 2 exemplaires, Salon",
    );
  });

  it("leads to its edition's page, the whole row", async () => {
    // When
    const { screen } = await show(romanceDawn);

    // Then
    const link = screen.getByRole("link");
    expect(link.getAttribute("href")).toBe(
      `/catalogue/editions/${romanceDawn.id}`,
    );
    expect(normalised(link)).toBe(
      "One piece · tome 1 Romance dawn Eiichirō Oda Bibliothèque de Léa · 2 exemplaires, Salon",
    );
  });

  it("says the subtitle in the title's place when titled as its series", async () => {
    // Given
    const titledAsItsSeries: Edition = {
      ...romanceDawn,
      title: "One piece",
      subtitle: "À l'aube d'une grande aventure",
    };

    // When
    const { wrapper } = await show(titledAsItsSeries);

    // Then
    expect(normalised(wrapper.element)).toBe(
      "One piece · tome 1 À l'aube d'une grande aventure Eiichirō Oda Bibliothèque de Léa · 2 exemplaires, Salon",
    );
  });

  it("keeps its own title beside a subtitle", async () => {
    // Given
    const subtitled: Edition = {
      ...asterixLeGaulois,
      subtitle: "Une aventure d'Astérix",
    };

    // When
    const { wrapper } = await show(subtitled);

    // Then
    expect(normalised(wrapper.element)).toBe(
      "Astérix · album 1 Astérix le Gaulois René Goscinny, Albert Uderzo Bibliothèque de Léa",
    );
  });

  it("keeps the title when titled as its series with no subtitle", async () => {
    // Given
    const titledAsItsSeries: Edition = { ...romanceDawn, title: "One piece" };

    // When
    const { wrapper } = await show(titledAsItsSeries);

    // Then
    expect(normalised(wrapper.element)).toBe(
      "One piece · tome 1 One piece Eiichirō Oda Bibliothèque de Léa · 2 exemplaires, Salon",
    );
  });

  it("keeps its title with no series beside a subtitle", async () => {
    // Given
    const subtitled: Edition = {
      ...lePetitPrince,
      subtitle: "Avec les aquarelles de l'auteur",
    };

    // When
    const { wrapper } = await show(subtitled);

    // Then
    expect(normalised(wrapper.element)).toBe(
      "Le Petit Prince Antoine de Saint-Exupéry Bibliothèque de Léa",
    );
  });

  it("names its cover after the title when it says the subtitle", async () => {
    // Given
    const titledAsItsSeries: Edition = {
      ...romanceDawn,
      title: "One piece",
      subtitle: "À l'aube d'une grande aventure",
    };

    // When
    const { screen } = await show(titledAsItsSeries);

    // Then
    const cover = screen.getByRole("img", {
      name: "Couverture de One piece",
    });
    expect(cover.getAttribute("src")).toBe(romanceDawn.coverUrl);
  });

  async function show(edition: Edition, { withoutSeriesName = false } = {}) {
    const router = createLibrisRouter();
    await router.push("/catalogue");
    await router.isReady();
    const wrapper = mount(CatalogueRow, {
      props: { edition, withoutSeriesName },
      global: { plugins: [createLibrisI18n(), router] },
    });
    return {
      wrapper,
      screen: within(wrapper.element.parentElement as HTMLElement),
    };
  }
});
