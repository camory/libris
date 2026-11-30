import { fireEvent, within } from "@testing-library/dom";
import { mount, type VueWrapper } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import type { ReadingState } from "../../domain/Reading";
import { createLibrisI18n } from "../i18n";
import BusySpinner from "./BusySpinner.vue";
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

  it("hands up the state tapped", async () => {
    // Given
    const wrapper = mountChips(null, null);

    // When
    await fireEvent.click(groupOf(wrapper).getByRole("button", { name: "Lu" }));

    // Then
    expect(wrapper.emitted("choose")).toEqual([["FINISHED"]]);
  });

  it("hands up the chosen state tapped", async () => {
    // Given
    const wrapper = mountChips("READING", null);
    const chip = groupOf(wrapper).getByRole("button", { name: "En cours" });

    // When
    await fireEvent.click(chip);

    // Then
    expect((chip as HTMLButtonElement).disabled).toBe(false);
    expect(wrapper.emitted("choose")).toEqual([["READING"]]);
  });

  it("turns a spinner in the chip being sent, keeping its name", () => {
    // Given
    const wrapper = mountChips(null, "FINISHED");

    // When
    const spinners = wrapper.findAllComponents(BusySpinner);

    // Then
    expect(spinners).toHaveLength(1);
    expect(
      groupOf(wrapper)
        .getByRole("button", { name: "Lu" })
        .contains(spinners[0].element),
    ).toBe(true);
  });

  it("accepts no tap while a state is sent", () => {
    // When
    const group = chips(null, "FINISHED");

    // Then
    expect(
      group
        .getAllByRole("button")
        .map((chip) => (chip as HTMLButtonElement).disabled),
    ).toEqual([true, true, true, true]);
  });

  it("accepts no tap while disabled", () => {
    // When
    const group = groupOf(mountChips(null, null, true));

    // Then
    expect(
      group
        .getAllByRole("button")
        .map((chip) => (chip as HTMLButtonElement).disabled),
    ).toEqual([true, true, true, true]);
  });
});

function chips(chosen: ReadingState | null, sending: ReadingState | null) {
  return groupOf(mountChips(chosen, sending));
}

function mountChips(
  chosen: ReadingState | null,
  sending: ReadingState | null,
  disabled = false,
) {
  return mount(ReadingStateChips, {
    props: { chosen, sending, disabled },
    global: { plugins: [createLibrisI18n()] },
  });
}

function groupOf(wrapper: VueWrapper) {
  return within(
    within(wrapper.element.parentElement!).getByRole("group", {
      name: "État de lecture",
    }),
  );
}
