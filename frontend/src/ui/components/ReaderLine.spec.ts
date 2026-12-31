import { within } from "@testing-library/dom";
import { mount, type VueWrapper } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { createLibrisI18n } from "../i18n";
import ReaderLine from "./ReaderLine.vue";

describe("ReaderLine", () => {
  it("keeps its list closed at first", () => {
    // When
    const wrapper = readerLine();

    // Then
    expectClosed(wrapper);
  });

  function readerLine() {
    return mount(ReaderLine, {
      props: { chosen: "Chloé" },
      global: { plugins: [createLibrisI18n()] },
    });
  }

  function expectClosed(wrapper: VueWrapper) {
    expect(line(wrapper).getAttribute("aria-expanded")).toBe("false");
    expect(list(wrapper)).toBeNull();
  }

  function line(wrapper: VueWrapper) {
    return screen(wrapper).getByRole("button", { name: "Lecteur" });
  }

  function list(wrapper: VueWrapper) {
    return screen(wrapper).queryByRole("radiogroup", { name: "Lecteur" });
  }

  function screen(wrapper: VueWrapper) {
    return within(wrapper.element.parentElement!);
  }
});
