import { within } from "@testing-library/dom";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import SuggestionList from "./SuggestionList.vue";

describe("SuggestionList", () => {
  it("names each row after its whole value", () => {
    // When
    const wrapper = mount(SuggestionList, {
      props: {
        suggestions: [{ before: "à ", matched: "prê", after: "ter" }],
      },
    });

    // Then
    expect(
      within(wrapper.element as HTMLElement).queryAllByRole("button", {
        name: "à prêter",
      }).length,
    ).toBe(1);
  });
});
