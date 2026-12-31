import { Gift, House, Library, ScanBarcode } from "@lucide/vue";
import { within } from "@testing-library/dom";
import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import { salon } from "../../fixture/Editions";
import { createLibrisI18n } from "../i18n";
import { createLibrisRouter } from "../router";
import AppTabBar from "./AppTabBar.vue";

describe("AppTabBar", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("shows one tab per top-level screen, in order", async () => {
    // When
    const { screen } = await open("/");

    // Then
    const tabs = screen.getAllByRole("link");
    expect(tabs).toHaveLength(4);
    expect(tabs[0]).toBe(screen.getByRole("link", { name: "Accueil" }));
    expect(tabs[1]).toBe(screen.getByRole("link", { name: "Ajouter" }));
    expect(tabs[2]).toBe(screen.getByRole("link", { name: "Catalogue" }));
    expect(tabs[3]).toBe(screen.getByRole("link", { name: "Souhaits" }));
    expect(tabs.map((tab) => tab.getAttribute("href"))).toEqual([
      "/",
      "/isbn",
      "/catalogue",
      "/wishes",
    ]);
  });

  it("marks Accueil as the screen shown at the root", async () => {
    // When
    const { screen } = await open("/");

    // Then
    expect(screen.getByRole("link", { current: "page" })).toBe(
      screen.getByRole("link", { name: "Accueil" }),
    );
  });

  it("marks Accueil as the screen shown on a bookshelf", async () => {
    // When
    const { screen } = await open(`/bookshelves/${salon.id}`);

    // Then
    expect(screen.getByRole("link", { current: "page" })).toBe(
      screen.getByRole("link", { name: "Accueil" }),
    );
  });

  it("marks no tab on a bookshelf's former address", async () => {
    // When
    const { screen } = await open(`/bibliotheques/${salon.id}`);

    // Then
    expect(screen.queryByRole("link", { current: "page" })).toBeNull();
  });

  it("marks Ajouter as the screen shown on the lookup screen", async () => {
    // When
    const { screen } = await open("/isbn");

    // Then
    expect(screen.getByRole("link", { current: "page" })).toBe(
      screen.getByRole("link", { name: "Ajouter" }),
    );
  });

  it("marks Catalogue as the screen shown on the catalogue", async () => {
    // When
    const { screen } = await open("/catalogue");

    // Then
    expect(screen.getByRole("link", { current: "page" })).toBe(
      screen.getByRole("link", { name: "Catalogue" }),
    );
  });

  it("marks Catalogue as the screen shown on the series", async () => {
    // When
    const { screen } = await open("/catalogue/series");

    // Then
    expect(screen.getByRole("link", { current: "page" })).toBe(
      screen.getByRole("link", { name: "Catalogue" }),
    );
  });

  it("marks Catalogue as the screen shown on a series' page", async () => {
    // When
    const { screen } = await open(
      "/catalogue/series/7c8d9e0f-1a2b-4c3d-8e4f-5a6b7c8d9e0f",
    );

    // Then
    expect(screen.getByRole("link", { current: "page" })).toBe(
      screen.getByRole("link", { name: "Catalogue" }),
    );
  });

  it("marks Catalogue as the screen shown on an edition's page", async () => {
    // When
    const { screen } = await open(
      "/catalogue/editions/6f1d2c3b-4a59-4e6f-8b70-1c2d3e4f5a61",
    );

    // Then
    expect(screen.getByRole("link", { current: "page" })).toBe(
      screen.getByRole("link", { name: "Catalogue" }),
    );
  });

  it("marks no tab on an edition's former address", async () => {
    // When
    const { screen } = await open(
      "/catalogue/ouvrages/6f1d2c3b-4a59-4e6f-8b70-1c2d3e4f5a61",
    );

    // Then
    expect(screen.queryByRole("link", { current: "page" })).toBeNull();
  });

  it("marks Souhaits as the screen shown on the wishes", async () => {
    // When
    const { screen } = await open("/wishes");

    // Then
    expect(screen.getByRole("link", { current: "page" })).toBe(
      screen.getByRole("link", { name: "Souhaits" }),
    );
  });

  it("marks Souhaits as the screen shown on an ouvrage opened from the wishes", async () => {
    // When
    const { screen } = await open(
      "/wishes/editions/6f1d2c3b-4a59-4e6f-8b70-1c2d3e4f5a61",
    );

    // Then
    expect(screen.getByRole("link", { current: "page" })).toBe(
      screen.getByRole("link", { name: "Souhaits" }),
    );
  });

  it("shows a house for Accueil, a barcode for Ajouter, spines for Catalogue and a gift for Souhaits", async () => {
    // When
    const { wrapper } = await open("/");

    // Then
    expect(wrapper.findComponent(House).exists()).toBe(true);
    expect(wrapper.findComponent(ScanBarcode).exists()).toBe(true);
    expect(wrapper.findComponent(Library).exists()).toBe(true);
    expect(wrapper.findComponent(Gift).exists()).toBe(true);
  });

  async function open(path: string) {
    const router = createLibrisRouter();
    await router.push(path);
    await router.isReady();
    const wrapper = mount(AppTabBar, {
      global: { plugins: [createLibrisI18n(), router] },
    });
    return { wrapper, screen: within(wrapper.element as HTMLElement) };
  }
});
