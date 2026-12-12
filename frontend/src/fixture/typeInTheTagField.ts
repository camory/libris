import { fireEvent, queries, type BoundFunctions } from "@testing-library/dom";
import { flushPromises } from "@vue/test-utils";

export async function typeInTheTagField(
  screen: BoundFunctions<typeof queries>,
  text: string,
) {
  await fireEvent.click(screen.getByRole("button", { name: "Ajouter un tag" }));
  await flushPromises();
  await fireEvent.input(
    screen.getByRole("textbox", { name: "Ajouter un tag" }),
    { target: { value: text } },
  );
  await flushPromises();
}
