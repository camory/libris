import { within } from "@testing-library/dom";
import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import type { EditionWishes } from "../../domain/Wish";
import { romanceDawn } from "../../fixture/Editions";
import { normalised } from "../../fixture/normalised";
import { chloe } from "../../fixture/Readers";
import { createLibrisI18n } from "../i18n";
import { createLibrisRouter } from "../router";
import WishRow from "./WishRow.vue";

describe("WishRow", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("leads to its edition's page under the wishes, the whole row", async () => {
    // When
    const screen = await show({
      wishes: {
        mine: { wishedAt: daysAgo(0) },
        others: [{ reader: chloe, wishedAt: daysAgo(3) }],
      },
      wishedAt: daysAgo(0),
    });

    // Then
    const link = screen.getByRole("link");
    expect(link.getAttribute("href")).toBe(
      `/wishes/editions/${romanceDawn.id}`,
    );
    expect(normalised(link)).toBe(
      "One piece · tome 1 Romance dawn Eiichirō Oda Chloé et moi · aujourd'hui Dans Bibliothèque de Léa Dans Salon",
    );
  });

  it("names the reader alone when no one else wishes it", async () => {
    // When
    const screen = await show({
      wishes: { mine: { wishedAt: daysAgo(0) }, others: [] },
      wishedAt: daysAgo(0),
    });

    // Then
    expect(screen.getByText("moi · aujourd'hui")).toBeDefined();
  });

  it.each([
    { days: 1, said: "hier" },
    { days: 3, said: "il y a 3 jours" },
    { days: 7, said: "il y a 1 semaine" },
    { days: 14, said: "il y a 2 semaines" },
    { days: 30, said: "il y a 1 mois" },
    { days: 365, said: "il y a 1 an" },
    { days: 730, said: "il y a 2 ans" },
  ])("says $said of a wish made $days days ago", async ({ days, said }) => {
    // When
    const screen = await show({
      wishes: { mine: { wishedAt: daysAgo(days) }, others: [] },
      wishedAt: daysAgo(days),
    });

    // Then
    expect(screen.getByText(`moi · ${said}`)).toBeDefined();
  });

  async function show(wished: { wishes: EditionWishes; wishedAt: Date }) {
    const router = createLibrisRouter();
    await router.push("/wishes");
    await router.isReady();
    const wrapper = mount(WishRow, {
      props: { edition: romanceDawn, now, ...wished },
      global: { plugins: [createLibrisI18n(), router] },
    });
    return within(wrapper.element.parentElement as HTMLElement);
  }

  function daysAgo(days: number) {
    return new Date(2026, 11, 30 - days, 9);
  }

  const now = new Date(2026, 11, 30, 12);
});
