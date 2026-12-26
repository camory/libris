import { within } from "@testing-library/dom";
import { Plus } from "@lucide/vue";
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

  it("offers a tile that adds a photo", () => {
    // When
    const { wrapper, screen } = show();

    // Then
    const tile = screen.getByRole("button", { name: "Ajouter une photo" });
    expect(tile.contains(wrapper.findComponent(Plus).element)).toBe(true);
  });

  it("accepts no read while it holds no photo", () => {
    // When
    const { screen } = show();

    // Then
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Lire les photos" })
        .disabled,
    ).toBe(true);
  });

  it("says the photos go to an external service", () => {
    // When
    const { screen } = show();

    // Then
    expect(
      screen.getByText(
        "Les photos sont envoyées à un service extérieur pour être lues, puis effacées.",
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
