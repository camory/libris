import { BookOpen } from "@lucide/vue";
import { within } from "@testing-library/dom";
import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import { nextTick } from "vue";
import type { Edition } from "../../domain/Edition";
import {
  asterixLeGaulois,
  lePetitPrince,
  romanceDawn,
} from "../../fixture/Editions";
import { normalised } from "../../fixture/normalised";
import { createLibrisI18n } from "../i18n";
import { createLibrisRouter } from "../router";
import EditionStrip from "./EditionStrip.vue";

describe("EditionStrip", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
    Reflect.deleteProperty(HTMLElement.prototype, "scrollHeight");
    Reflect.deleteProperty(HTMLElement.prototype, "clientHeight");
  });

  it("lists the ouvrages given, in their order, each a link to its page", async () => {
    // When
    const { screen } = await show([romanceDawn, lePetitPrince]);

    // Then
    const list = screen.getByRole("list", { name: "Derniers ajouts" });
    expect(
      within(list)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual([
      `/catalogue/ouvrages/${romanceDawn.id}`,
      `/catalogue/ouvrages/${lePetitPrince.id}`,
    ]);
  });

  it("reads an ouvrage with no series by its title", async () => {
    // When
    const { screen } = await show([lePetitPrince]);

    // Then
    expect(words(screen)).toEqual(["Le Petit Prince"]);
  });

  it("reads a manga of a series by the series' name and its volume number", async () => {
    // When
    const { screen } = await show([romanceDawn]);

    // Then
    expect(words(screen)).toEqual(["One piece 1"]);
  });

  it("reads a BD of a series by its title", async () => {
    // When
    const { screen } = await show([asterixLeGaulois]);

    // Then
    expect(words(screen)).toEqual(["Astérix le Gaulois"]);
  });

  it("reads a livre of a series by its title", async () => {
    // When
    const { screen } = await show([harryPotter1]);

    // Then
    expect(words(screen)).toEqual(["Harry Potter à l'école des sorciers"]);
  });

  it("reads a manga of a series with no volume number by its title", async () => {
    // When
    const { screen } = await show([colorWalk]);

    // Then
    expect(words(screen)).toEqual(["Color walk"]);
  });

  it("reads a manga with no series by its title", async () => {
    // When
    const { screen } = await show([lePaysDesCerisiers]);

    // Then
    expect(words(screen)).toEqual(["Le Pays des cerisiers"]);
  });

  it("reads a manga's series' name and its volume number apart", async () => {
    // When
    const { screen } = await show([romanceDawn]);

    // Then
    expect(screen.getByText("One piece")).toBeDefined();
    expect(screen.getByText("1")).toBeDefined();
  });

  it("holds a long series' name whole, its number apart", async () => {
    // When
    const { screen } = await show([lesCarnetsDeLApothicaire12]);

    // Then
    expect(screen.getByText("Les Carnets de l'apothicaire")).toBeDefined();
    expect(screen.getByText("12")).toBeDefined();
  });

  it("cuts a series' name too long for two lines, its number kept", async () => {
    // Given
    twoLinesHold(24);

    // When
    const { screen } = await show([lesCarnetsDeLApothicaire12]);
    await nextTick();

    // Then
    expect(screen.getByText("Les Carnets de l'apo…")).toBeDefined();
    expect(screen.getByText("12")).toBeDefined();
  });

  it("holds a cut series' name whole for a screen reader", async () => {
    // Given
    twoLinesHold(24);

    // When
    const { screen } = await show([lesCarnetsDeLApothicaire12]);
    await nextTick();

    // Then
    expect(
      screen.getByRole("link", { name: "Les Carnets de l'apothicaire 12" }),
    ).toBeDefined();
  });

  it("draws the cover of an ouvrage that has one", async () => {
    // When
    const { screen } = await show([romanceDawn]);

    // Then
    expect(screen.getByRole("presentation").getAttribute("src")).toBe(
      romanceDawn.coverUrl,
    );
    expect(screen.getByRole("link", { name: "One piece 1" })).toBeDefined();
  });

  it("draws the stand-in for an ouvrage with no cover", async () => {
    // When
    const { wrapper, screen } = await show([lePetitPrince]);

    // Then
    expect(wrapper.findAllComponents(BookOpen)).toHaveLength(1);
    expect(screen.queryByRole("presentation")).toBeNull();
  });

  it("draws the stand-in when the cover does not load", async () => {
    // Given
    const { wrapper, screen } = await show([romanceDawn]);

    // When
    screen.getByRole("presentation").dispatchEvent(new Event("error"));
    await nextTick();

    // Then
    expect(wrapper.findAllComponents(BookOpen)).toHaveLength(1);
    expect(screen.queryByRole("presentation")).toBeNull();
  });

  it("draws nothing for no ouvrage", async () => {
    // When
    const { screen } = await show([]);

    // Then
    expect(screen.queryByRole("list", { name: "Derniers ajouts" })).toBeNull();
    expect(screen.queryByText("Derniers ajouts")).toBeNull();
  });

  async function show(books: Edition[]) {
    const router = createLibrisRouter();
    await router.push("/");
    await router.isReady();
    const wrapper = mount(EditionStrip, {
      props: { label: "Derniers ajouts", editions: books },
      global: { plugins: [createLibrisI18n(), router] },
    });
    return {
      wrapper,
      screen: within(wrapper.element.parentElement as HTMLElement),
    };
  }

  function twoLinesHold(letters: number) {
    Object.defineProperty(HTMLElement.prototype, "clientHeight", {
      configurable: true,
      get: () => 40,
    });
    Object.defineProperty(HTMLElement.prototype, "scrollHeight", {
      configurable: true,
      get(this: HTMLElement) {
        return normalised(this).length > letters ? 60 : 40;
      },
    });
  }

  function words(screen: ReturnType<typeof within>) {
    return screen.getAllByRole("link").map(normalised);
  }
});

const harryPotter1: Edition = {
  ...lePetitPrince,
  id: "b7c8d9e0-1f2a-4b3c-8d4e-5f6a7b8c9d01",
  title: "Harry Potter à l'école des sorciers",
  series: { name: "Harry Potter", volumeNumber: 1 },
};

const colorWalk: Edition = {
  ...romanceDawn,
  id: "c8d9e0f1-2a3b-4c4d-9e5f-6a7b8c9d0e12",
  title: "Color walk",
  series: { name: "One piece", volumeNumber: null },
};

const lePaysDesCerisiers: Edition = {
  ...romanceDawn,
  id: "d9e0f1a2-3b4c-4d5e-8f6a-7b8c9d0e1f23",
  title: "Le Pays des cerisiers",
  series: null,
};

const lesCarnetsDeLApothicaire12: Edition = {
  ...romanceDawn,
  id: "e0f1a2b3-4c5d-4e6f-9a7b-8c9d0e1f2a34",
  title: "La Concubine",
  series: { name: "Les Carnets de l'apothicaire", volumeNumber: 12 },
};
