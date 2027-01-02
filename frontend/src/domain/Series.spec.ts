import { describe, expect, it } from "vitest";
import { seriesFoundBy, seriesInOrder, type Series } from "./Series";

describe("seriesInOrder", () => {
  it("sorts the series by name, ignoring case and accents", () => {
    expect(
      seriesInOrder([onePiece, emileEtMargot, dragonQuest, asterix], "fr"),
    ).toEqual([asterix, dragonQuest, emileEtMargot, onePiece]);
  });

  it("sorts the series of one name as livre, BD, then manga", () => {
    expect(
      seriesInOrder([onePiece, onePieceInBd, onePieceInLivres], "fr"),
    ).toEqual([onePieceInLivres, onePieceInBd, onePiece]);
  });
});

describe("seriesFoundBy", () => {
  it("finds the series whose name begins with the word", () => {
    expect(seriesFoundBy("ast", [asterix], "fr")).toEqual([asterix]);
  });

  it("ignores accents", () => {
    expect(seriesFoundBy("asterix", [asterix], "fr")).toEqual([asterix]);
  });

  it("ignores case", () => {
    expect(seriesFoundBy("ASTÉRIX", [asterix], "fr")).toEqual([asterix]);
  });

  it("finds a word after an apostrophe", () => {
    expect(seriesFoundBy("arabe", [lArabeDuFutur], "fr")).toEqual([
      lArabeDuFutur,
    ]);
  });

  it("finds a word after a hyphen", () => {
    expect(seriesFoundBy("man", [spiderMan], "fr")).toEqual([spiderMan]);
  });

  it("keeps the digits in a word", () => {
    expect(seriesFoundBy("20", [twentiethCenturyBoys], "fr")).toEqual([
      twentiethCenturyBoys,
    ]);
  });

  it("finds no word inside a word", () => {
    expect(seriesFoundBy("iece", [onePiece], "fr")).toEqual([]);
  });

  it("finds the words in any order", () => {
    expect(seriesFoundBy("futur arabe", [lArabeDuFutur], "fr")).toEqual([
      lArabeDuFutur,
    ]);
  });

  it("requires every word", () => {
    expect(seriesFoundBy("one naruto", [onePiece], "fr")).toEqual([]);
  });

  it("cuts the text as it cuts the name", () => {
    expect(seriesFoundBy("spider-man", [spiderMan], "fr")).toEqual([spiderMan]);
  });

  it("cuts the text after an apostrophe", () => {
    expect(seriesFoundBy("l'arabe", [lArabeDuFutur], "fr")).toEqual([
      lArabeDuFutur,
    ]);
  });

  it("reads ø as o", () => {
    expect(seriesFoundBy("bjorn", [bjornLeMorphir], "fr")).toEqual([
      bjornLeMorphir,
    ]);
  });

  it("reads ł as l", () => {
    expect(seriesFoundBy("lodz", [lodz], "fr")).toEqual([lodz]);
  });

  it("reads œ as oe", () => {
    expect(seriesFoundBy("oedipe", [oedipe], "fr")).toEqual([oedipe]);
  });

  it("reads æ as ae", () => {
    expect(seriesFoundBy("aequo", [exAequo], "fr")).toEqual([exAequo]);
  });

  it("reads the four letters in the text typed too", () => {
    expect(seriesFoundBy("cœur", [coeurDePirate], "fr")).toEqual([
      coeurDePirate,
    ]);
  });

  it("narrows nothing for a blank text", () => {
    expect(seriesFoundBy("  ", [asterix, onePiece, spiderMan], "fr")).toEqual([
      asterix,
      onePiece,
      spiderMan,
    ]);
  });

  it("narrows nothing for punctuation alone", () => {
    expect(seriesFoundBy("-", [asterix, onePiece, spiderMan], "fr")).toEqual([
      asterix,
      onePiece,
      spiderMan,
    ]);
  });
});

const onePiece: Series = {
  id: "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d",
  name: "One piece",
  editionCount: 3,
  coverUrl: null,
  kind: "MANGA",
};

const emileEtMargot: Series = {
  id: "2b3c4d5e-6f7a-4b8c-9d0e-1f2a3b4c5d6e",
  name: "Émile et Margot",
  editionCount: 2,
  coverUrl: null,
  kind: "BD",
};

const dragonQuest: Series = {
  id: "3c4d5e6f-7a8b-4c9d-8e0f-2a3b4c5d6e7f",
  name: "dragon quest",
  editionCount: 2,
  coverUrl: null,
  kind: "MANGA",
};

const asterix: Series = {
  id: "4d5e6f7a-8b9c-4d0e-9f1a-3b4c5d6e7f80",
  name: "Astérix",
  editionCount: 6,
  coverUrl: null,
  kind: "BD",
};

const onePieceInBd: Series = {
  id: "3a4b5c6d-7e8f-4a91-8ca3-c4d5e6f70819",
  name: "One Piece",
  editionCount: 1,
  coverUrl: null,
  kind: "BD",
};

const onePieceInLivres: Series = {
  id: "4b5c6d7e-8f90-4ba2-9db4-d5e6f708192a",
  name: "One piece",
  editionCount: 2,
  coverUrl: null,
  kind: "BOOK",
};

const lArabeDuFutur: Series = {
  id: "5e6f7a8b-9c0d-4e1f-8a2b-4c5d6e7f8091",
  name: "L'Arabe du futur",
  editionCount: 6,
  coverUrl: null,
  kind: "BD",
};

const spiderMan: Series = {
  id: "6f7a8b9c-0d1e-4f2a-9b3c-5d6e7f8091a2",
  name: "Spider-Man",
  editionCount: 4,
  coverUrl: null,
  kind: "BD",
};

const twentiethCenturyBoys: Series = {
  id: "7a8b9c0d-1e2f-4a3b-8c4d-6e7f8091a2b3",
  name: "20th Century Boys",
  editionCount: 22,
  coverUrl: null,
  kind: "MANGA",
};

const bjornLeMorphir: Series = {
  id: "8b9c0d1e-2f3a-4b4c-9d5e-7f8091a2b3c4",
  name: "Bjørn le Morphir",
  editionCount: 3,
  coverUrl: null,
  kind: "BD",
};

const lodz: Series = {
  id: "9c0d1e2f-3a4b-4c5d-8e6f-8091a2b3c4d5",
  name: "Łódź",
  editionCount: 2,
  coverUrl: null,
  kind: "BD",
};

const oedipe: Series = {
  id: "0d1e2f3a-4b5c-4d6e-9f70-91a2b3c4d5e6",
  name: "Œdipe",
  editionCount: 1,
  coverUrl: null,
  kind: "BD",
};

const exAequo: Series = {
  id: "1e2f3a4b-5c6d-4e7f-8a81-a2b3c4d5e6f7",
  name: "Ex æquo",
  editionCount: 2,
  coverUrl: null,
  kind: "BD",
};

const coeurDePirate: Series = {
  id: "2f3a4b5c-6d7e-4f80-9b92-b3c4d5e6f708",
  name: "Coeur de pirate",
  editionCount: 3,
  coverUrl: null,
  kind: "BD",
};
