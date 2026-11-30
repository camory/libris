import { Star } from "@lucide/vue";
import { fireEvent, within } from "@testing-library/dom";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { createLibrisI18n } from "../i18n";
import BusySpinner from "./BusySpinner.vue";
import RatingStars from "./RatingStars.vue";

describe("RatingStars", () => {
  it("offers five stars named Note : 1 étoile to Note : 5 étoiles", () => {
    // When
    const stars = within(rootOf(mountStars(null, null)));

    // Then
    expect(
      stars
        .getAllByRole("button")
        .map((star) => star.getAttribute("aria-label")),
    ).toEqual([
      "Note\u00a0: 1 étoile",
      "Note\u00a0: 2 étoiles",
      "Note\u00a0: 3 étoiles",
      "Note\u00a0: 4 étoiles",
      "Note\u00a0: 5 étoiles",
    ]);
    expect(stars.queryAllByRole("button", { pressed: true })).toEqual([]);
  });

  it("presses the star of the rating alone", () => {
    // When
    const stars = within(rootOf(mountStars(3, null)));

    // Then
    expect(
      stars
        .getAllByRole("button", { pressed: true })
        .map((star) => star.getAttribute("aria-label")),
    ).toEqual(["Note\u00a0: 3 étoiles"]);
  });

  it("fills the stars up to the rating", () => {
    // When
    const wrapper = mountStars(3, null);

    // Then
    expect(
      wrapper.findAllComponents(Star).map((star) => star.attributes("fill")),
    ).toEqual(["currentColor", "currentColor", "currentColor", "none", "none"]);
  });

  it("hands up the star tapped", async () => {
    // Given
    const wrapper = mountStars(null, null);

    // When
    await fireEvent.click(
      within(rootOf(wrapper)).getByRole("button", {
        name: "Note\u00a0: 4 étoiles",
      }),
    );

    // Then
    expect(wrapper.emitted("rate")).toEqual([[4]]);
  });

  it("hands up the star of the rating tapped", async () => {
    // Given
    const wrapper = mountStars(4, null);
    const star = within(rootOf(wrapper)).getByRole("button", {
      name: "Note\u00a0: 4 étoiles",
    });

    // When
    await fireEvent.click(star);

    // Then
    expect((star as HTMLButtonElement).disabled).toBe(false);
    expect(wrapper.emitted("rate")).toEqual([[4]]);
  });

  it("turns a spinner in the star being sent, keeping its name", () => {
    // Given
    const wrapper = mountStars(null, 4);

    // When
    const spinners = wrapper.findAllComponents(BusySpinner);

    // Then
    expect(spinners).toHaveLength(1);
    expect(
      within(rootOf(wrapper))
        .getByRole("button", { name: "Note\u00a0: 4 étoiles" })
        .contains(spinners[0].element),
    ).toBe(true);
    expect(wrapper.findAllComponents(Star)).toHaveLength(4);
  });

  it("accepts no tap while a star is sent", () => {
    // When
    const wrapper = mountStars(null, 4);

    // Then
    expect(disabledOf(wrapper)).toEqual([true, true, true, true, true]);
  });

  it("accepts no tap while disabled", () => {
    // When
    const wrapper = mountStars(null, null, true);

    // Then
    expect(disabledOf(wrapper)).toEqual([true, true, true, true, true]);
  });
});

function mountStars(
  rating: number | null,
  sending: number | null,
  disabled = false,
) {
  return mount(RatingStars, {
    props: { rating, sending, disabled },
    global: { plugins: [createLibrisI18n()] },
  });
}

function rootOf(wrapper: ReturnType<typeof mountStars>) {
  return wrapper.element.parentElement!;
}

function disabledOf(wrapper: ReturnType<typeof mountStars>) {
  return within(rootOf(wrapper))
    .getAllByRole("button")
    .map((star) => (star as HTMLButtonElement).disabled);
}
