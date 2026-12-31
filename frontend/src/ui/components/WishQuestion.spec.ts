import { Check, X } from "@lucide/vue";
import { within } from "@testing-library/dom";
import { mount, type VueWrapper } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { createLibrisI18n } from "../i18n";
import BusySpinner from "./BusySpinner.vue";
import IconButton from "./IconButton.vue";
import WishQuestion from "./WishQuestion.vue";

describe("WishQuestion", () => {
  it("says the reader has the ouvrage and asks whether to wish it", () => {
    // When
    const question = mountQuestion();

    // Then
    expect(
      screenOf(question).getByText(
        "Vous avez déjà cet ouvrage. L'ajouter à vos souhaits\u00A0?",
        { normalizer: (text) => text },
      ),
    ).toBeDefined();
  });

  it("offers the cross, then the check named as the square it stands for", () => {
    // When
    const question = mountQuestion();

    // Then
    expect(
      screenOf(question)
        .getAllByRole("button")
        .map((button) => button.ariaLabel),
    ).toEqual(["Annuler", "Ajouter à mes souhaits"]);
  });

  it("draws the cross at 22 and the check at 22, its stroke 3", () => {
    // When
    const question = mountQuestion();

    // Then
    const [cancel, confirm] = question.findAllComponents(IconButton);
    expect(cancel!.findComponent(X).attributes("width")).toBe("22");
    expect(confirm!.findComponent(Check).attributes()).toMatchObject({
      width: "22",
      "stroke-width": "3",
    });
  });

  it("spins in place of the check and accepts nothing while busy", () => {
    // When
    const question = mountQuestion({ busy: true });

    // Then
    const screen = screenOf(question);
    expect(
      screen
        .getAllByRole<HTMLButtonElement>("button")
        .map((button) => button.disabled),
    ).toEqual([true, true]);
    expect(
      screen
        .getByRole("button", { name: "Ajouter à mes souhaits" })
        .contains(question.findComponent(BusySpinner).element),
    ).toBe(true);
    expect(question.findComponent(Check).exists()).toBe(false);
  });
});

function mountQuestion({ busy = false } = {}) {
  return mount(WishQuestion, {
    props: { busy },
    global: { plugins: [createLibrisI18n()] },
  });
}

function screenOf(question: VueWrapper) {
  return within(question.element.parentElement!);
}
