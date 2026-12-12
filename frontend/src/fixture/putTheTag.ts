import { fireEvent, queries, type BoundFunctions } from "@testing-library/dom";
import { flushPromises } from "@vue/test-utils";
import { typeInTheTagField } from "./typeInTheTagField";

export async function putTheTag(
  screen: BoundFunctions<typeof queries>,
  name: string,
) {
  await typeInTheTagField(screen, name);
  await fireEvent.click(screen.getByRole("button", { name: "Ajouter le tag" }));
  await flushPromises();
}
