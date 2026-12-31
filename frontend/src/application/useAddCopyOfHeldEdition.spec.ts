import { flushPromises } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { FakeBookshelfApi } from "../fixture/FakeBookshelfApi";
import { FakeMeApi } from "../fixture/FakeMeApi";
import { lea } from "../fixture/Readers";
import type { AddAnswer } from "./BookshelfApi";
import { useAddCopyOfHeldEdition } from "./useAddCopyOfHeldEdition";

describe("useAddCopyOfHeldEdition", () => {
  it("is ready, then adding while the add runs", async () => {
    // Given
    const { state, add } = useAddCopyOfHeldEdition(
      new FakeMeApi(lea),
      new FakeBookshelfApi(new Promise<AddAnswer>(() => {})),
    );
    const before = state.value;

    // When
    void add(editionId);
    await flushPromises();

    // Then
    expect([before, state.value]).toEqual([
      { status: "ready" },
      { status: "adding" },
    ]);
  });
});

const editionId = "0199c0de-2000-7000-8000-0000000000b1";
