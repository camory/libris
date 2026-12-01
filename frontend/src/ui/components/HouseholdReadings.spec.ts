import { Star } from "@lucide/vue";
import { within } from "@testing-library/dom";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import type { KnownReader } from "../../domain/KnownReader";
import type { HouseholdReading } from "../../domain/Reading";
import { createLibrisI18n } from "../i18n";
import HouseholdReadings from "./HouseholdReadings.vue";

describe("HouseholdReadings", () => {
  it("names the list Lectures de la maison, one line per reading", () => {
    // When
    const lines = within(
      rootOf(
        mountLines([
          { reader: tom, state: "READING", rating: 4 },
          { reader: zoe, state: "FINISHED", rating: null },
        ]),
      ),
    );

    // Then
    const list = lines.getByRole("list", { name: "Lectures de la maison" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
  });

  it("puts the lines in the order of the readers' names", () => {
    // When
    const [first, second] = linesOf(
      mountLines([
        { reader: zoe, state: "FINISHED", rating: null },
        { reader: tom, state: "READING", rating: 4 },
      ]),
    );

    // Then
    within(first!).getByText("Tom");
    within(second!).getByText("Zoé");
  });

  it("says the state of a line", () => {
    // When
    const [line] = linesOf(
      mountLines([{ reader: tom, state: "READING", rating: null }]),
    );

    // Then
    within(line!).getByText("En cours");
  });

  it("draws the stars of a line as one image named after its rating", () => {
    // When
    const [line] = linesOf(
      mountLines([{ reader: tom, state: "READING", rating: 4 }]),
    );

    // Then
    within(line!).getByRole("img", { name: "Note\u00a0: 4 étoiles" });
  });

  it("fills the stars up to the rating", () => {
    // When
    const wrapper = mountLines([{ reader: tom, state: "READING", rating: 3 }]);

    // Then
    expect(
      wrapper.findAllComponents(Star).map((star) => star.attributes("fill")),
    ).toEqual(["currentColor", "currentColor", "currentColor", "none", "none"]);
  });

  it("draws no stars on a line with no rating", () => {
    // When
    const wrapper = mountLines([
      { reader: zoe, state: "FINISHED", rating: null },
    ]);

    // Then
    const [line] = linesOf(wrapper);
    expect(within(line!).queryByRole("img")).toBeNull();
    expect(wrapper.findAllComponents(Star)).toEqual([]);
    within(line!).getByText("Lu");
  });

  it("says no state on a line with no state", () => {
    // When
    const [line] = linesOf(
      mountLines([{ reader: tom, state: null, rating: 2 }]),
    );

    // Then
    expect(line!.textContent!.trim()).toBe("Tom");
  });

  it("draws no list when no reader has a reading", () => {
    // When
    const lines = within(rootOf(mountLines([])));

    // Then
    expect(lines.queryByRole("list")).toBeNull();
  });
});

function mountLines(readings: HouseholdReading[]) {
  return mount(HouseholdReadings, {
    props: { readings },
    global: { plugins: [createLibrisI18n()] },
  });
}

function rootOf(wrapper: ReturnType<typeof mountLines>) {
  return wrapper.element.parentElement!;
}

function linesOf(wrapper: ReturnType<typeof mountLines>) {
  return within(rootOf(wrapper)).getAllByRole("listitem");
}

const tom: KnownReader = {
  id: "0199c0de-1000-7000-8000-000000000007",
  displayName: "Tom",
};

const zoe: KnownReader = {
  id: "0199c0de-1000-7000-8000-000000000008",
  displayName: "Zoé",
};
