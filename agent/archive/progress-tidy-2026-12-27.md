# Libris — Progress log, Tidy of 2026-12-27

The entries of `agent/PROGRESS.md` of the phase *Tidy*, T294 and T295,
each planned from an entry of `agent/PROPOSED.md` Tophe promoted on
2026-12-27, done 2026-12-27, moved here on 2026-12-27 once what a run
needs of them was in `agent/gotchas/`. Nothing is appended here.

## 2026-12-27 — T294 Series view tests, one helper each — done
- Did: `SeriesView.spec.ts` reads the no-match sentence through
  `noMatchSentence(screen, words)` and opens its three *writes …* cases
  through `listedAtTheSeriesAddress()`; no case added, removed or renamed.
- Decided: `listedAtTheSeriesAddress` answers `open`'s result whole, so
  the cases destructure `{ wrapper, screen }` as before.
- Deviations from the brief: the helper's normaliser is typed
  `(text: string) => text`: under a `screen` typed
  `ReturnType<typeof within>` the bare `(text) => text` fails `vue-tsc`
  with TS7006, so the criterion's grep of `normalizer: (text) => text`
  answers 0, and `normalizer: (text` answers 1.
- Left over: `CatalogueView.spec.ts` repeats the same two shapes; not
  proposed, the entry did not name it and the brief left it to judgement.

## 2026-12-27 — T295 Catalogue view tests, one helper each — done
- Did: `CatalogueView.spec.ts` reads the no-match sentence through
  `noMatchSentence(screen, words)` and opens its three *writes …* cases
  through `listedAtTheCatalogueAddress(searchApi)`; no case added, removed or renamed.
- Decided: the helper's normaliser stays the bare `(text) => text`: its
  `screen` is typed `BoundFunctions<typeof queries>`, under which
  `vue-tsc` infers the parameter, unlike T294's `ReturnType<typeof within>`.
  `listedAtTheCatalogueAddress` answers `open`'s result whole, as T294's.
- Deviations from the brief: none.
- Left over: nothing.
