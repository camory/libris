import { Library, Plus } from "@lucide/vue";
import { within } from "@testing-library/dom";
import { mount, type VueWrapper } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import type { Component } from "vue";
import { createLibrisI18n } from "../i18n";
import BusySpinner from "./BusySpinner.vue";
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

  it("draws the library and its plus before the bookshelf's name", () => {
    // When
    const button = mountAdd({ bookshelfName: "Salon" });

    // Then
    expect(glyphIn(button, Library)).toEqual({ width: "22", hidden: "true" });
    expect(glyphIn(button, Plus)).toEqual({ width: "11", hidden: "true" });
    expect(
      button
        .findComponent(Library)
        .element.compareDocumentPosition(screenOf(button).getByText("Salon")),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("says the add in progress in place of the name while busy", () => {
    // When
    const button = mountAdd({ bookshelfName: "Salon", busy: true });

    // Then
    expect(
      screenOf(button)
        .getByRole("button", { name: "Ajout en cours…" })
        .textContent.trim(),
    ).toBe("Ajout en cours…");
    expect(button.findComponent(BusySpinner).exists()).toBe(true);
    expect(button.findComponent(Library).exists()).toBe(false);
  });

  it("keeps the bookshelf's name while held for another action", () => {
    // When
    const button = mountAdd({ bookshelfName: "Salon", disabled: true });

    // Then
    expect(
      screenOf(button).getByRole<HTMLButtonElement>("button", {
        name: "Ajouter à Salon",
      }).disabled,
    ).toBe(true);
  });

  it("says the wish failed over the buttons", () => {
    // When
    const screen = screenOf(
      mountAdd({ bookshelfName: "Salon", wishFailed: true }),
    );

    // Then
    expect(
      screen
        .getByText(
          "Erreur lors de l'enregistrement, veuillez réessayer plus tard.",
        )
        .compareDocumentPosition(
          screen.getByRole("button", { name: "Ajouter à Salon" }),
        ),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });
});

function mountAdd({
  bookshelfName,
  busy = false,
  disabled = false,
  wishFailed = false,
}: {
  bookshelfName: string;
  busy?: boolean;
  disabled?: boolean;
  wishFailed?: boolean;
}) {
  return mount(DockedButton, {
    props: {
      action: "add",
      bookshelfName,
      busy,
      disabled,
      failed: false,
      wishFailed,
    },
    global: { plugins: [createLibrisI18n()] },
  });
}

function screenOf(button: VueWrapper) {
  return within(button.element as HTMLElement);
}

function glyphIn(button: VueWrapper, icon: Component) {
  const glyph = button.get("button").findComponent(icon);
  return {
    width: glyph.attributes("width"),
    hidden: glyph.attributes("aria-hidden"),
  };
}
