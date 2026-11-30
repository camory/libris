import { within } from "@testing-library/dom";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import type { ReadingState } from "../../domain/Reading";
import { createLibrisI18n } from "../i18n";
import ReadingStateChips from "./ReadingStateChips.vue";

describe("ReadingStateChips", () => {
  it("offers the four states in a group named État de lecture", () => {
    // When
    const group = chips(null, null);

    // Then
    expect(
      group.getAllByRole("button").map((chip) => chip.textContent.trim()),
    ).toEqual(["À lire", "En cours", "Lu", "Abandonné"]);
    expect(group.queryAllByRole("button", { pressed: true })).toEqual([]);
  });

  it("presses the chosen state alone", () => {
    // When
    const group = chips("READING", null);

    // Then
    expect(
      group
        .getAllByRole("button", { pressed: true })
        .map((chip) => chip.textContent.trim()),
    ).toEqual(["En cours"]);
  });
});

function chips(chosen: ReadingState | null, sending: ReadingState | null) {
  const wrapper = mount(ReadingStateChips, {
    props: { chosen, sending },
    global: { plugins: [createLibrisI18n()] },
  });
  return within(
    within(wrapper.element.parentElement!).getByRole("group", {
      name: "État de lecture",
    }),
  );
}
