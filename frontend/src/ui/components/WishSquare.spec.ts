import { Check, Gift, Plus } from "@lucide/vue";
import { within } from "@testing-library/dom";
import { mount, type VueWrapper } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { createLibrisI18n } from "../i18n";
import BusySpinner from "./BusySpinner.vue";
import WishSquare from "./WishSquare.vue";

describe("WishSquare", () => {
  it("offers to wish, not pressed, before the wish", () => {
    // When
    const square = mountSquare({ wished: false });

    // Then
    expect(
      screenOf(square).getByRole("button", {
        name: "Ajouter à mes souhaits",
        pressed: false,
      }),
    ).toBeDefined();
  });

  it("names the way back, pressed, once wished", () => {
    // When
    const square = mountSquare({ wished: true });

    // Then
    expect(
      screenOf(square).getByRole("button", {
        name: "Retirer de mes souhaits",
        pressed: true,
      }),
    ).toBeDefined();
  });

  it("draws the gift and a plus before the wish", () => {
    // When
    const square = mountSquare({ wished: false });

    // Then
    expect(glyphsOf(square)).toEqual({ gift: true, plus: true, check: false });
  });

  it("draws the gift and a check once wished", () => {
    // When
    const square = mountSquare({ wished: true });

    // Then
    expect(glyphsOf(square)).toEqual({ gift: true, plus: false, check: true });
  });

  it("holds a spinner in place of the glyph and accepts nothing while busy", () => {
    // When
    const square = mountSquare({ busy: true });

    // Then
    expect(
      screenOf(square).getByRole<HTMLButtonElement>("button").disabled,
    ).toBe(true);
    expect(square.findComponent(BusySpinner).exists()).toBe(true);
    expect(glyphsOf(square)).toEqual({
      gift: false,
      plus: false,
      check: false,
    });
  });
});

function mountSquare({ wished = false, busy = false }) {
  return mount(WishSquare, {
    props: { wished, busy },
    global: { plugins: [createLibrisI18n()] },
  });
}

function screenOf(square: VueWrapper) {
  return within(square.element.parentElement!);
}

function glyphsOf(square: VueWrapper) {
  return {
    gift: square.findComponent(Gift).exists(),
    plus: square.findComponent(Plus).exists(),
    check: square.findComponent(Check).exists(),
  };
}
