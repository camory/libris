import { within } from "@testing-library/dom";
import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import { createLibrisI18n } from "../i18n";
import { createLibrisRouter } from "../router";
import CatalogueSwitch from "./CatalogueSwitch.vue";

describe("CatalogueSwitch", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("is a navigation named Vue du catalogue", async () => {
    // When
    const screen = await show("/catalogue");

    // Then
    expect(
      screen.getByRole("navigation", { name: "Vue du catalogue" }),
    ).toBeDefined();
  });

  it("offers Ouvrages then Séries, each a link to its view", async () => {
    // When
    const screen = await show("/catalogue");

    // Then
    expect(
      screen
        .getAllByRole("link")
        .map((link) => [link.textContent?.trim(), link.getAttribute("href")]),
    ).toEqual([
      ["Ouvrages", "/catalogue"],
      ["Séries", "/catalogue/series"],
    ]);
  });

  it("leads to both views of the bookshelf it is given", async () => {
    // When
    const screen = await show("/catalogue", bookshelfId);

    // Then
    expect(
      screen
        .getAllByRole("link")
        .map((link) => [link.textContent?.trim(), link.getAttribute("href")]),
    ).toEqual([
      ["Ouvrages", `/catalogue?bibliotheque=${bookshelfId}`],
      ["Séries", `/catalogue/series?bibliotheque=${bookshelfId}`],
    ]);
  });

  it("marks Ouvrages current on the editions", async () => {
    // When
    const screen = await show("/catalogue");

    // Then
    expect(
      screen.getByRole("link", { current: "page" }).textContent?.trim(),
    ).toBe("Ouvrages");
  });

  it("marks Séries alone current on the series", async () => {
    // When
    const screen = await show("/catalogue/series");

    // Then
    expect(
      screen
        .getAllByRole("link", { current: "page" })
        .map((link) => link.textContent?.trim()),
    ).toEqual(["Séries"]);
  });

  async function show(path: string, bookshelfId?: string) {
    const router = createLibrisRouter();
    await router.push(path);
    await router.isReady();
    const wrapper = mount(CatalogueSwitch, {
      props: { bookshelfId },
      global: { plugins: [createLibrisI18n(), router] },
    });
    return within(wrapper.element.parentElement as HTMLElement);
  }
});

const bookshelfId = "8b1d6f0e-3c2a-4e5b-9d7f-0a1b2c3d4e5f";
