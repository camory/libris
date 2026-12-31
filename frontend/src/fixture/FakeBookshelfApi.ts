import type { AddAnswer, BookshelfApi } from "../application/BookshelfApi";
import type { EditionPreview } from "../domain/EditionPreview";

export class FakeBookshelfApi implements BookshelfApi {
  readonly asked: {
    bookshelfId: string;
    edition: EditionPreview<string | null>;
    coverSource?: string | null;
  }[] = [];

  readonly askedHeld: { bookshelfId: string; editionId: string }[] = [];

  constructor(
    private readonly answer:
      | AddAnswer
      | Promise<AddAnswer>
      | Error
      | ((bookshelfId: string) => AddAnswer | Promise<AddAnswer> | Error),
  ) {}

  add(
    bookshelfId: string,
    edition: EditionPreview<string | null>,
    coverSource?: string | null,
  ): Promise<AddAnswer> {
    this.asked.push(
      coverSource === undefined
        ? { bookshelfId, edition }
        : { bookshelfId, edition, coverSource },
    );
    return this.answered(bookshelfId);
  }

  addHeld(bookshelfId: string, editionId: string): Promise<AddAnswer> {
    this.askedHeld.push({ bookshelfId, editionId });
    return this.answered(bookshelfId);
  }

  private answered(bookshelfId: string): Promise<AddAnswer> {
    const answer =
      typeof this.answer === "function"
        ? this.answer(bookshelfId)
        : this.answer;
    return answer instanceof Error
      ? Promise.reject(answer)
      : Promise.resolve(answer);
  }
}
