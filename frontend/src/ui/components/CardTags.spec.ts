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
