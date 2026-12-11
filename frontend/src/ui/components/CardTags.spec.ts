import { within } from "@testing-library/dom";
import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import type { Tag } from "../../domain/Tag";
import { createLibrisI18n } from "../i18n";
import { createLibrisRouter } from "../router";
import CardTags from "./CardTags.vue";

describe("CardTags", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("shows the label and the plus alone with no tags", async () => {
    // When
    const { screen } = await show([]);

    // Then
    expect([
      screen.getAllByText("Tags").length,
      screen.queryByRole("list", { name: "Tags" }),
      screen
        .getAllByRole("button")
        .map((button) => button.getAttribute("aria-label")),
    ]).toEqual([1, null, ["Ajouter un tag"]]);
  });

  it("shows each tag as a link to the catalogue narrowed to it", async () => {
    // When
    const { screen } = await show([manga, aLire]);

    // Then
    const links = within(
      screen.getByRole("list", { name: "Tags" }),
    ).getAllByRole("link");
    expect([
      links.map((link) => link.textContent.trim()),
      links[0]!.getAttribute("href"),
    ]).toEqual([["manga", "à lire"], "/catalogue?tag=manga"]);
  });

  it("puts a cross on the reader's tags alone", async () => {
    // When
    const { screen } = await show([manga, aLire]);

    // Then
    expect(
      screen
        .getAllByRole("button", { name: /^Retirer le tag / })
        .map((button) => button.getAttribute("aria-label")),
    ).toEqual(["Retirer le tag manga"]);
  });

  async function show(tags: Tag[], { putting = false } = {}) {
    const router = createLibrisRouter();
    await router.push("/");
    await router.isReady();
    const wrapper = mount(CardTags, {
      props: { tags, putting },
      global: { plugins: [createLibrisI18n(), router] },
    });
    return { wrapper, screen: within(wrapper.element as HTMLElement) };
  }
});

const manga: Tag = { name: "manga", mine: true };
const aLire: Tag = { name: "à lire", mine: false };
