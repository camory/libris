import { describe, expect, it } from "vitest";
import { useListNames } from "./useListNames";

describe("useListNames", () => {
  it("holds the names Libris answers", async () => {
    // Given
    const { names, list } = useListNames(() =>
      Promise.resolve(["One piece", "Astérix"]),
    );
    const before = names.value;

    // When
    await list();

    // Then
    expect(before).toBeNull();
    expect(names.value).toEqual(["One piece", "Astérix"]);
  });

  it("holds no names when Libris does not answer", async () => {
    // Given
    const { names, list } = useListNames(() =>
      Promise.reject(new TypeError("Failed to fetch")),
    );

    // When
    const listed = list();

    // Then
    await expect(listed).resolves.toBeUndefined();
    expect(names.value).toBeNull();
  });

  it("holds the latest ask's names when an earlier answer lands after it", async () => {
    // Given
    const first = later();
    const second = later();
    const { names, list } = useListNames(
      answeringInTurn([first.names, second.names]),
    );
    const earlier = list();
    const latest = list();

    // When
    second.arrives(["One piece", "Astérix"]);
    await latest;
    first.arrives(["One piece"]);
    await earlier;

    // Then
    expect(names.value).toEqual(["One piece", "Astérix"]);
  });

  it("keeps the latest ask's names when an earlier ask fails after it", async () => {
    // Given
    const first = later();
    const second = later();
    const { names, list } = useListNames(
      answeringInTurn([first.names, second.names]),
    );
    const earlier = list();
    const latest = list();

    // When
    second.arrives(["One piece", "Astérix"]);
    await latest;
    first.fails(new TypeError("Failed to fetch"));

    // Then
    await expect(earlier).resolves.toBeUndefined();
    expect(names.value).toEqual(["One piece", "Astérix"]);
  });
});

function answeringInTurn(inTurn: Promise<string[]>[]): () => Promise<string[]> {
  return () => inTurn.shift()!;
}

function later() {
  let arrives: (names: string[]) => void = () => {};
  let fails: (error: Error) => void = () => {};
  const names = new Promise<string[]>((resolve, reject) => {
    arrives = resolve;
    fails = reject;
  });
  return { names, arrives, fails };
}
