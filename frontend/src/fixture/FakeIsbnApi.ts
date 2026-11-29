import type { IsbnAnswer, IsbnApi } from "../application/IsbnApi";

type LookupAnswer = IsbnAnswer | Promise<IsbnAnswer> | Error;

export class FakeIsbnApi implements IsbnApi {
  readonly asked: string[] = [];
  private readonly answers: LookupAnswer[];

  constructor(answer: LookupAnswer | LookupAnswer[]) {
    this.answers = Array.isArray(answer) ? [...answer] : [answer];
  }

  lookUp(isbn13: string): Promise<IsbnAnswer> {
    this.asked.push(isbn13);
    const answer =
      this.answers.length > 1 ? this.answers.shift() : this.answers.at(0);
    if (answer === undefined) return Promise.reject(Error("No answer left"));
    return answer instanceof Error
      ? Promise.reject(answer)
      : Promise.resolve(answer);
  }
}
