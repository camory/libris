import { Check } from "@lucide/vue";
import { fireEvent, within } from "@testing-library/dom";
import { mount, type VueWrapper } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { chloe, lea } from "../../fixture/Readers";
import { createLibrisI18n } from "../i18n";
import ReaderLine from "./ReaderLine.vue";

describe("ReaderLine", () => {
  it("keeps its list closed at first", () => {
    // When
    const wrapper = readerLine();

    // Then
    expectClosed(wrapper);
  });

  it("opens on a tap the list of the choices, in the order given", async () => {
    // Given
    const wrapper = readerLine();

    // When
    await fireEvent.click(line(wrapper));

    // Then
    expect(line(wrapper).getAttribute("aria-expanded")).toBe("true");
    expect(radios(wrapper).map(({ textContent }) => textContent)).toEqual([
      "Tous les lecteurs",
      "Moi",
      "Chloé",
    ]);
  });

  it("checks the chosen choice alone", async () => {
    // Given
    const wrapper = readerLine();

    // When
    await fireEvent.click(line(wrapper));

    // Then
    const checked = radios(wrapper).filter(
      (radio) => radio.getAttribute("aria-checked") === "true",
    );
    expect(checked.map(({ textContent }) => textContent)).toEqual(["Chloé"]);
    const checks = wrapper.findAllComponents(Check);
    expect(checks).toHaveLength(1);
    expect(checked[0]!.contains(checks[0]!.element)).toBe(true);
  });

  it("hands up the reader tapped and closes its list", async () => {
    // Given
    const wrapper = readerLine();
    await fireEvent.click(line(wrapper));

    // When
    await fireEvent.click(screen(wrapper).getByRole("radio", { name: "Moi" }));

    // Then
    expect(wrapper.emitted("choose")).toEqual([[lea.id]]);
    expectClosed(wrapper);
  });

  it("closes its list on its second tap, handing up nobody", async () => {
    // Given
    const wrapper = readerLine();
    await fireEvent.click(line(wrapper));

    // When
    await fireEvent.click(line(wrapper));

    // Then
    expectClosed(wrapper);
    expect(wrapper.emitted("choose")).toBeUndefined();
  });

  it("closes its list on a tap anywhere else, handing up nobody", async () => {
    // Given
    const wrapper = readerLine();
    await fireEvent.click(line(wrapper));

    // When
    await fireEvent.click(document.body);

    // Then
    expectClosed(wrapper);
    expect(wrapper.emitted("choose")).toBeUndefined();
  });

  it("opens nothing on a tap while it has no choice", async () => {
    // Given
    const wrapper = readerLine([]);

    // When
    await fireEvent.click(line(wrapper));

    // Then
    expectClosed(wrapper);
  });

  function readerLine(given = choices) {
    return mount(ReaderLine, {
      props: { chosen: "Chloé", choices: given },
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

  function radios(wrapper: VueWrapper): HTMLElement[] {
    return within(list(wrapper)!).getAllByRole("radio");
  }

  function screen(wrapper: VueWrapper) {
    return within(wrapper.element.parentElement!);
  }
});

const choices = [
  { readerId: "", words: "Tous les lecteurs", chosen: false },
  { readerId: lea.id, words: "Moi", chosen: false },
  { readerId: chloe.id, words: "Chloé", chosen: true },
];
