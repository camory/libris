import { within } from "@testing-library/dom";
import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import type { Book } from "../../domain/Book";
import { lePetitPrince, romanceDawn } from "../../fixture/Books";
import { createLibrisI18n } from "../i18n";
import { createLibrisRouter } from "../router";
import BookStrip from "./BookStrip.vue";

describe("BookStrip", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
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

  async function show(books: Book[]) {
    const router = createLibrisRouter();
    await router.push("/");
    await router.isReady();
    const wrapper = mount(BookStrip, {
      props: { label: "Derniers ajouts", books },
      global: { plugins: [createLibrisI18n(), router] },
    });
    return {
      wrapper,
      screen: within(wrapper.element.parentElement as HTMLElement),
    };
  }
});
