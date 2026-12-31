import { within } from "@testing-library/dom";
import { mount, type VueWrapper } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { createLibrisI18n } from "../i18n";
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
});

function mountQuestion() {
  return mount(WishQuestion, {
    global: { plugins: [createLibrisI18n()] },
  });
}

function screenOf(question: VueWrapper) {
  return within(question.element.parentElement!);
}
