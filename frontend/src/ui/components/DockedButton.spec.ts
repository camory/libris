import { within } from "@testing-library/dom";
import { mount, type VueWrapper } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { createLibrisI18n } from "../i18n";
import DockedButton from "./DockedButton.vue";

describe("DockedButton", () => {
  it("reads the bookshelf's name and says the add whole", () => {
    // When
    const button = mountAdd({ bookshelfName: "Salon" });

    // Then
    expect(
      screenOf(button)
        .getByRole("button", { name: "Ajouter à Salon" })
        .textContent.trim(),
    ).toBe("Salon");
  });
});

function mountAdd({ bookshelfName = "Salon", busy = false }) {
  return mount(DockedButton, {
    props: { action: "add", bookshelfName, busy, failed: false },
    global: { plugins: [createLibrisI18n()] },
  });
}

function screenOf(button: VueWrapper) {
  return within(button.element as HTMLElement);
}
