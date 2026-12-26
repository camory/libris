import { within } from "@testing-library/dom";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { createLibrisI18n } from "../i18n";
import PhotoBlock from "./PhotoBlock.vue";

describe("PhotoBlock", () => {
  it("gives its advice on the photos to take", () => {
    // When
    const { screen } = show();

    // Then
    expect(
      screen.getByText(
        "Jusqu'à quatre photos. Les plus utiles\u00a0: la couverture, la page de titre, la page des mentions légales et le dos.",
        { normalizer: (text) => text },
      ),
    ).toBeDefined();
  });
});

function show() {
  const wrapper = mount(PhotoBlock, {
    global: { plugins: [createLibrisI18n()] },
  });
  return { wrapper, screen: within(wrapper.element as HTMLElement) };
}
