# Libris — Progress log, Series search

The entries of `agent/PROGRESS.md` of the series search, T288 to T293,
done 2026-12-27, moved here on 2026-12-27 once what a run needs of them
was in `agent/gotchas/`. Nothing is appended here.

## 2026-12-27 — T288 A word typed narrows the series listed — done
- Did: `seriesFoundBy(text, series, locale)` in `domain/Series.ts`, the
  series' box in `SeriesView` narrowing on its model; `SearchField` takes
  its `label` and `placeholder`; U04 names the series' box.
- Decided: the view's text is `searchText`, as `CatalogueView`'s, and the
  computed list `seriesFound`, which replaces `seriesByName`. The fold of
  `seriesFoundBy` is its own, one character at a time like
  `suggestionsFor`'s, `folded` of `Suggestion.ts` staying private; the cut
  into words folds first, so *Astérix* stays one word.
- Deviations from the brief: none.
- Left over: the no-match sentence (T289), `?q=` (T290), the box over the
  loading rows and the failure (T291). The two folds, `Series.ts` and
  `Suggestion.ts`, are alike: the reviewer's to judge.

## 2026-12-27 — T289 Words that find no series say so — done
- Did: `SeriesView` draws `series.search.nothing` in the list's place when
  the words find no series, and no list; U05's *No match* quotes the
  series' sentence beside the ouvrages'.
- Decided: the listed branch of the view is a `<template>` holding the
  `ul` while `seriesFound` holds a series and the sentence otherwise, so
  the chain's last `v-else`, the empty state, stays as it was. The view
  spec types through one helper, `type(screen, text)`, below `open`.
- Deviations from the brief: none.
- Left over: `?q=` (T290), the box over the loading rows and the failure
  (T291).

## 2026-12-27 — T290 The words survive a visit to a series page — done
- Did: `SeriesView` takes the `query` prop `router.ts` reads from `?q=` on
  `series`, starts its box from it, and replaces the address with the
  box's words, trimmed, at each change of its text, no `q` for a blank box.
- Decided: the view writes the address from a `watch` on `searchText`, so
  the field's cross, which empties the model, writes it too. The box
  follows a new `query` unless it is the box's text trimmed, the words the
  view itself just wrote. The view spec's `routerAt` and `address` sit
  below `under`, the order the file reaches them.
- Deviations from the brief: none.
- Left over: the box over the loading rows and over the failure (T291).

## 2026-12-27 — T291 The box over the loading rows and the failure — done
- Did: `SeriesView` draws the series' box in every state but `empty`: over
  the five skeleton rows from the arrival, over the list and the no-match
  sentence, and over the failure's sentence; the empty state alone has none.
- Decided: nothing beyond the brief; the condition is `state.status !==
  'empty'`, as `CatalogueView`'s box. The new view cases sit beside the
  cases of their state: the skeleton's, the empty state's, the address's
  words and the failure's.
- Deviations from the brief: none.
- Left over: nothing; the spec's *Done* is Tophe's, on the Pixel.

## 2026-12-27 — T292 The series search reads ø, ł, œ and æ — done
- Did: the fold of `seriesFoundBy` in `domain/Series.ts` reads *ø* as
  *o*, *ł* as *l*, *œ* as *oe* and *æ* as *ae*, in the series' name and
  in the text typed alike, before the cut into words.
- Decided: the four are read after the case is folded, so one small
  letter each serves the capitals (*Łódź*, *Œdipe*); they sit in a map,
  `plainSpellingOf`, below `folded`, its one user. The shared fold with
  `Suggestion.ts` is not proposed: it waits on the suggestions' spec,
  which no run can write.
- Deviations from the brief: none.
- Left over: nothing; the spec's *Done* is Tophe's, on the Pixel.

## 2026-12-27 — T293 The form's suggestions read ø, ł, œ and æ — done
- Did: `domain/foldOf.ts` holds the one fold of a character, case and
  accents, then *ø*, *ł*, *œ*, *æ* read as *o*, *l*, *oe*, *ae*;
  `suggestionsFor` and `seriesFoundBy` both fold through it.
- Decided: the green of step 1 and the move of `Series.ts` onto `foldOf`
  are two commits, a `feat` then a `refactor`, so the fold reached both
  rules within the cycle. `foldOf` folds the case before it reads the
  letters, as `Series.ts` did.
- Deviations from the brief: none.
- Left over: nothing; the spec's *Done* is Tophe's, on the Pixel.

## 2026-12-27 — T293 The form's suggestions read ø, ł, œ and æ — reworked
- Did: `suggestionOf` ends the matched part at the first non-empty fold
  that starts at or after the end of the text, so a letter read as two
  that the text ends inside is matched whole (*co* over *Cœur*, `Cœ`);
  `Suggestion.spec.ts` gains that case after the one of the beginning.
- Decided: the reviewer's verdict on #664 (2026-12-27) amended nothing; it
  found S7's "matched whole" unmet at the end of the text, which the
  brief's risks claimed and its plan never tested. With the start of a
  fold as the test, `index > first` can never fail, and it went in a
  refactor of its own.
- Deviations from the brief: none.
- Left over: nothing; the spec's *Done* is Tophe's, on the Pixel.
