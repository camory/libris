import { describe, expect, it } from "vitest";
import type { Edition } from "../domain/Edition";
import { asterixLeGaulois } from "../fixture/Editions";
import { FakeReadingsApi } from "../fixture/FakeReadingsApi";
import type { ReadingsApi, SetReadingAnswer } from "./ReadingsApi";
import { useSetReading } from "./useSetReading";

describe("useSetReading", () => {
  it("holds nothing before a reading is shown", () => {
    // Given
    const { state } = useSetReading(new FakeReadingsApi());

    // Then
    expect(state.value).toBeNull();
  });

  it("holds the reader's reading it is shown", () => {
    // Given
    const { state, show } = useSetReading(new FakeReadingsApi());

    // When
    show({ state: "FINISHED", rating: 2 });

    // Then
    expect(state.value).toEqual({
      reading: { state: "FINISHED", rating: 2 },
      choosing: null,
      giving: null,
      failed: false,
    });
  });

  it("holds no reading as one with no state and no rating", () => {
    // Given
    const { state, show } = useSetReading(new FakeReadingsApi());

    // When
    show(null);

    // Then
    expect(state.value).toEqual({
      reading: { state: null, rating: null },
      choosing: null,
      giving: null,
      failed: false,
    });
  });

  it("sends nothing before a reading is shown", async () => {
    // Given
    const readingsApi = new FakeReadingsApi();
    const { set } = useSetReading(readingsApi);

    // When
    await set(asterixLeGaulois.id, { state: "READING" });

    // Then
    expect(readingsApi.asked).toEqual([]);
  });

  it("sends the state chosen with the rating as it stands", async () => {
    // Given
    const readingsApi = new FakeReadingsApi();
    const { state, show, set } = useSetReading(readingsApi);
    show({ state: "TO_READ", rating: 3 });

    // When
    await set(asterixLeGaulois.id, { state: "READING" });

    // Then
    expect(readingsApi.asked.at(-1)).toEqual({
      editionId: asterixLeGaulois.id,
      reading: { state: "READING", rating: 3 },
    });
    expect(state.value).toEqual({
      reading: { state: "READING", rating: 3 },
      choosing: null,
      giving: null,
      failed: false,
    });
  });

  it("sends the stars given with the state as it stands", async () => {
    // Given
    const readingsApi = new FakeReadingsApi();
    const { state, show, set } = useSetReading(readingsApi);
    show({ state: "READING", rating: null });

    // When
    await set(asterixLeGaulois.id, { rating: 4 });

    // Then
    expect(readingsApi.asked.at(-1)).toEqual({
      editionId: asterixLeGaulois.id,
      reading: { state: "READING", rating: 4 },
    });
    expect(state.value?.reading).toEqual({ state: "READING", rating: 4 });
  });

  it("shows the state chosen once Libris answers, not before", async () => {
    // Given
    const { state, show, set } = useSetReading(new LibrisNotSaving());
    show({ state: "TO_READ", rating: null });

    // When
    void set(asterixLeGaulois.id, { state: "READING" });

    // Then
    expect(state.value).toEqual({
      reading: { state: "TO_READ", rating: null },
      choosing: "READING",
      giving: null,
      failed: false,
    });
  });

  it("shows the stars given once Libris answers, not before", async () => {
    // Given
    const { state, show, set } = useSetReading(new LibrisNotSaving());
    show({ state: "TO_READ", rating: null });

    // When
    void set(asterixLeGaulois.id, { rating: 4 });

    // Then
    expect(state.value).toEqual({
      reading: { state: "TO_READ", rating: null },
      choosing: null,
      giving: 4,
      failed: false,
    });
  });

  it("holds the stars Libris answered, nothing sent any more", async () => {
    // Given
    const { state, show, set } = useSetReading(new FakeReadingsApi());
    show({ state: "READING", rating: null });

    // When
    await set(asterixLeGaulois.id, { rating: 4 });

    // Then
    expect(state.value).toEqual({
      reading: { state: "READING", rating: 4 },
      choosing: null,
      giving: null,
      failed: false,
    });
  });

  it("sends the state cleared when the state held is chosen again", async () => {
    // Given
    const readingsApi = new FakeReadingsApi();
    const { state, show, set } = useSetReading(readingsApi);
    show({ state: "READING", rating: 4 });

    // When
    await set(asterixLeGaulois.id, { state: "READING" });

    // Then
    expect(readingsApi.asked.at(-1)).toEqual({
      editionId: asterixLeGaulois.id,
      reading: { state: null, rating: 4 },
    });
    expect(state.value).toEqual({
      reading: { state: null, rating: 4 },
      choosing: null,
      giving: null,
      failed: false,
    });
  });

  it("holds no reading once Libris forgets it, nothing sent any more", async () => {
    // Given
    const { state, show, set } = useSetReading(new FakeReadingsApi());
    show({ state: null, rating: 4 });

    // When
    await set(asterixLeGaulois.id, { rating: 4 });

    // Then
    expect(state.value).toEqual({
      reading: { state: null, rating: null },
      choosing: null,
      giving: null,
      failed: false,
    });
  });

  it("turns the spinner in the state tapped while it is cleared", () => {
    // Given
    const { state, show, set } = useSetReading(new LibrisNotSaving());
    show({ state: "FINISHED", rating: null });

    // When
    void set(asterixLeGaulois.id, { state: "FINISHED" });

    // Then
    expect(state.value).toEqual({
      reading: { state: "FINISHED", rating: null },
      choosing: "FINISHED",
      giving: null,
      failed: false,
    });
  });

  it("turns the spinner in the star tapped while it is cleared", () => {
    // Given
    const { state, show, set } = useSetReading(new LibrisNotSaving());
    show({ state: null, rating: 2 });

    // When
    void set(asterixLeGaulois.id, { rating: 2 });

    // Then
    expect(state.value).toEqual({
      reading: { state: null, rating: 2 },
      choosing: null,
      giving: 2,
      failed: false,
    });
  });

  it("says the reading was not saved when Libris refuses it, the reading as it was", async () => {
    // Given
    const { state, show, set } = useSetReading(new LibrisRefusing());
    show({ state: "READING", rating: 4 });

    // When
    await set(asterixLeGaulois.id, { state: "FINISHED" });

    // Then
    expect(state.value).toEqual({
      reading: { state: "READING", rating: 4 },
      choosing: null,
      giving: null,
      failed: true,
    });
  });

  it("says the reading was not saved when Libris does not answer, the reading as it was", async () => {
    // Given
    const readingsApi = new FakeReadingsApi().doesNotAnswer();
    const { state, show, set } = useSetReading(readingsApi);
    show({ state: "READING", rating: 4 });

    // When
    await set(asterixLeGaulois.id, { state: "FINISHED" });

    // Then
    expect(state.value).toEqual({
      reading: { state: "READING", rating: 4 },
      choosing: null,
      giving: null,
      failed: true,
    });
  });

  it("keeps the stars as they were when Libris does not answer them", async () => {
    // Given
    const readingsApi = new FakeReadingsApi().doesNotAnswer();
    const { state, show, set } = useSetReading(readingsApi);
    show({ state: "READING", rating: 4 });

    // When
    await set(asterixLeGaulois.id, { rating: 2 });

    // Then
    expect(state.value).toEqual({
      reading: { state: "READING", rating: 4 },
      choosing: null,
      giving: null,
      failed: true,
    });
  });

  it("forgets the failure from the next tap on", async () => {
    // Given
    const { state, show, set } = useSetReading(
      new LibrisRefusingThenNotSaving(),
    );
    show({ state: "READING", rating: 4 });
    await set(asterixLeGaulois.id, { state: "FINISHED" });

    // When
    void set(asterixLeGaulois.id, { state: "TO_READ" });

    // Then
    expect(state.value).toEqual({
      reading: { state: "READING", rating: 4 },
      choosing: "TO_READ",
      giving: null,
      failed: false,
    });
  });

  it("leaves the reading shown since the tap as it is when Libris answers late", async () => {
    // Given
    const libris = new LibrisAnsweringLate();
    const { state, show, set } = useSetReading(libris);
    show({ state: "READING", rating: 4 });
    const sent = set(asterixLeGaulois.id, { state: "FINISHED" });
    show({ state: "TO_READ", rating: null });

    // When
    libris.answers({
      outcome: "set",
      reading: { state: "FINISHED", rating: 4 },
    });
    await sent;

    // Then
    expect(state.value).toEqual({
      reading: { state: "TO_READ", rating: null },
      choosing: null,
      giving: null,
      failed: false,
    });
  });

  it("leaves the reading shown since the tap as it is when Libris refuses late", async () => {
    // Given
    const libris = new LibrisAnsweringLate();
    const { state, show, set } = useSetReading(libris);
    show({ state: "READING", rating: 4 });
    const sent = set(asterixLeGaulois.id, { state: "FINISHED" });
    show({ state: "TO_READ", rating: null });

    // When
    libris.answers({ outcome: "problem", type: "/problems/not-found" });
    await sent;

    // Then
    expect(state.value).toEqual({
      reading: { state: "TO_READ", rating: null },
      choosing: null,
      giving: null,
      failed: false,
    });
  });
});

class LibrisAnsweringLate implements ReadingsApi {
  answers: (answer: SetReadingAnswer) => void = () => {};

  set(): Promise<SetReadingAnswer> {
    return new Promise((resolve) => {
      this.answers = resolve;
    });
  }

  list(): Promise<Edition[]> {
    return Promise.resolve([]);
  }
}

class LibrisNotSaving implements ReadingsApi {
  set(): Promise<SetReadingAnswer> {
    return new Promise(() => {});
  }

  list(): Promise<Edition[]> {
    return Promise.resolve([]);
  }
}

class LibrisRefusing implements ReadingsApi {
  set(): Promise<SetReadingAnswer> {
    return Promise.resolve({ outcome: "problem", type: "/problems/not-found" });
  }

  list(): Promise<Edition[]> {
    return Promise.resolve([]);
  }
}

class LibrisRefusingThenNotSaving implements ReadingsApi {
  private readonly answers: Promise<SetReadingAnswer>[] = [
    Promise.resolve({ outcome: "problem", type: "/problems/not-found" }),
    new Promise(() => {}),
  ];

  set(): Promise<SetReadingAnswer> {
    return this.answers.shift()!;
  }

  list(): Promise<Edition[]> {
    return Promise.resolve([]);
  }
}
