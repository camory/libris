# Libris — Progress log

Append-only. Newest entry last. One entry per loop iteration (or per human
session that changed something a future run must know).

An entry is the story of one task in about twenty-five lines, never more
than forty. It repeats nothing the pull request holds: what was built and
how it was verified are its body, and the diff is the diff. A fact a future
run must know goes in `agent/gotchas/`, not here. The entries of a
finished phase move to `agent/archive/`, one file per phase.

Format:

```
## YYYY-MM-DD — T### short title — status
- Did: what exists now that did not, in three lines at most
- Decided: one item per choice the brief left open, what and why (or "nothing")
- Deviations from the brief: what and why (or "none")
- Left over: what the task leaves to another, and where it is written (or "nothing")
```

---

## 2026-10-07 — Catalogue and covers done, with Tophe
- Did: Tophe checked the *Done* of `specs/catalogue.md` and `specs/covers.md`
  on the Pixel; both specs read done 2026-10-07, and the catalogue, web
  layer and covers sections of `agent/TASKS.md` are one line each under
  *Done*. Their entries moved to `agent/archive/progress-catalogue.md` (T042
  to T050) and `agent/archive/progress-covers.md` (T051 to T071, T068 and
  the sessions with Tophe between them).
- Decided: nothing.
- Deviations from the brief: none; no brief.
- Left over: the backlog is empty; the next feature waits for its spec,
  written with Tophe.

## 2026-10-14 — Bookshelves and the order on the screen done, with Tophe
- Did: Tophe checked the *Done* of `specs/bookshelves.md` on the Pixel on
  staging, the second account reached on a second port of the staging
  proxy. The spec is done; the Order on the screen (T086–T087) and
  Bookshelves (T072–T090) sections of `agent/TASKS.md` are one line each
  under *Done*, and the staging question left with D09's staging bullet.
- Decided: their entries moved to `agent/archive/progress-order.md` and
  `agent/archive/progress-bookshelves.md`, as the phases before them did.
- Left over: the backlog is empty; the next feature needs its spec,
  written with Tophe.

## 2026-10-16 — Series list done, with Tophe
- Did: Tophe checked the *Done* of `specs/series-list.md` on the Pixel on
  staging. The spec is done; the Series list section (T092–T099) of
  `agent/TASKS.md` is one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-series-list.md`, as
  the phases before it did.
- Left over: the backlog is empty; the next feature, the series page, needs
  its spec, written with Tophe.

## 2026-10-16 — Icons done, with Tophe
- Did: Tophe checked the *Done* of T100 on the Pixel on staging. The Icons
  section (T100) of `agent/TASKS.md` is one line under *Done*.
- Decided: its entry moved to `agent/archive/progress-icons.md`, as the
  phases before it did; U07's wording, "the stand-in of a row's missing
  cover", landed with T100's pull request on Tophe's go.
- Left over: the backlog is empty; the next feature, the series page, needs
  its spec, written with Tophe.

## 2026-10-20 — Series aggregate and series page done, with Tophe
- Did: Tophe checked the *Done* of `specs/series-page.md` on the Pixel on
  staging. The spec is done; the Series aggregate (T109–T110) and Series
  page (T101–T108) sections of `agent/TASKS.md` are one line each under
  *Done*.
- Decided: their entries moved to `agent/archive/progress-series-aggregate.md`
  and `agent/archive/progress-series-page.md`, as the phases before them did.
- Left over: the backlog is empty; the next feature, the series details,
  needs its spec, written with Tophe.

## 2026-10-23 — Edition page done, with Tophe
- Did: Tophe checked the *Done* of `specs/edition-page.md` on staging. The
  spec is done; the Edition page section (T111–T115) of `agent/TASKS.md` is
  one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-edition-page.md`, as
  the phases before it did.
- Left over: the backlog is empty; the next feature needs its spec, written
  with Tophe.

## 2026-10-31 — Summary done, with Tophe
- Did: Tophe checked the *Done* of `specs/summary.md` on staging. The
  spec is done; the Summary section (T116–T118) of `agent/TASKS.md` is one
  line under *Done*.
- Decided: its entries moved to `agent/archive/progress-summary.md`, as
  the phases before it did.
- Left over: the backlog is empty; the next feature, the edition form,
  needs its spec, written with Tophe.

## 2026-11-04 — Edition form done, with Tophe
- Did: Tophe checked the *Done* of `specs/edition-form.md` on staging. The
  spec is done; the Edition form section (T119–T129) of `agent/TASKS.md`
  is one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-edition-form.md`,
  as the phases before it did.
- Left over: the backlog is empty; the next feature needs its spec,
  written with Tophe.

## 2026-11-07 — Remove a copy done, with Tophe
- Did: Tophe checked the *Done* of `specs/remove-copy.md` on staging. The
  spec is done; the Remove a copy section (T130–T137) of `agent/TASKS.md`
  is one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-remove-copy.md`,
  as the phases before it did.
- Left over: the backlog is empty; the next feature needs its spec,
  written with Tophe.

## 2026-11-08 — Scan beep done, with Tophe
- Did: Tophe checked the *Done* of `specs/scan-beep.md` on staging. The
  spec is done; the Scan beep section (T138–T141) of `agent/TASKS.md` is
  one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-scan-beep.md`,
  as the phases before it did.
- Left over: the backlog is empty; the next feature needs its spec,
  written with Tophe.

## 2026-11-09 — Authors edit done, with Tophe
- Did: Tophe checked the *Done* of `specs/authors-edit.md` on staging. The
  spec is done; the Authors edit section (T142–T152) of `agent/TASKS.md`
  is one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-authors-edit.md`,
  as the phases before it did.
- Left over: the backlog is empty; the next feature needs its spec,
  written with Tophe.

## 2026-11-10 — Held edition edit done, with Tophe
- Did: Tophe checked the *Done* of `specs/held-edition-edit.md` on
  staging. The spec is done; the Held edition edit section (T153–T163) of
  `agent/TASKS.md` is one line under *Done*.
- Decided: its entries moved to
  `agent/archive/progress-held-edition-edit.md`, as the phases before it
  did.
- Left over: the backlog is empty; the next feature needs its spec,
  written with Tophe.

## 2026-11-12 — Search done, with Tophe
- Did: Tophe checked the *Done* of `specs/search.md` on staging. The spec
  is done; the Search section (T164–T176) of `agent/TASKS.md` is one line
  under *Done*.
- Decided: its entries moved to `agent/archive/progress-search.md`, as
  the phases before it did.
- Left over: the backlog is empty; the next feature needs its spec,
  written with Tophe.

## 2026-11-15 — Tidy done, with Tophe
- Did: T177 to T191 are ticked; the phase *Tidy* of `agent/TASKS.md` is
  one line under *Done*, deployed on staging.
- Decided: its entries moved to `agent/archive/progress-tidy-2026-11-15.md`,
  dated since every Done walk may bring a phase *Tidy* of its own.
- Left over: the backlog is empty; *Promoted* in `agent/PROPOSED.md` is
  empty, its other entries wait for the next Done walk; the next feature
  needs its spec, written with Tophe.

## 2026-12-02 — Reading done, with Tophe
- Did: Tophe walked the *Done* of `specs/reading.md` on the Pixel, on
  staging. The spec is done; the Reading section (T192–T206) of
  `agent/TASKS.md` is one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-reading.md`, as
  the phases before it did. `agent/PROPOSED.md` triaged with Tophe: three
  entries promoted, one split, two moved to *With Tophe*, one deleted.
- Left over: T206 is merged and not on staging, its message's place not
  looked at; a readings find that fails on the card of an ISBN draws
  nothing and S9 names no message for it, Tophe's to say; the phase
  *Tidy* waits for the planner.

## 2026-12-04 — Tidy done, with Tophe
- Did: T207 to T211 are ticked; the phase *Tidy* of `agent/TASKS.md` is
  one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-tidy-2026-12-04.md`.
  `docs/ARCHITECTURE.md` gained, with T207, the composable that takes an
  ask alone where several ports share one method.
- Left over: T206 to T211 are merged and not on staging; the place of
  T211's message on the card is not looked at; whether an add whose
  look-up again does not answer reads as S9 is Tophe's to say; the
  backlog is empty, *Promoted* in `agent/PROPOSED.md` is empty; the next
  feature needs its spec, written with Tophe.

## 2026-12-12 — Tags done, with Tophe
- Did: Tophe walked the *Done* of `specs/tags.md` on the Pixel, on
  staging. The spec is done; the Tags section (T212–T229) of
  `agent/TASKS.md` is one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-tags.md`, as the
  phases before it did. `agent/PROPOSED.md` triaged with Tophe: three
  entries promoted, four added from the reviews and promoted, the commit
  subject entry of *With Tophe* extended.
- Left over: U02's *row title* job covering a list's filter name is
  proposed in #506 and not yet in `docs/DESIGN.md`; a line terminator in
  `?tag=` reads as the catalogue's failure, left as is by Tophe; the
  phase *Tidy* waits for the planner.

## 2026-12-12 — Tidy done, with Tophe
- Did: T230 to T236 are ticked; the phase *Tidy* of `agent/TASKS.md` is
  one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-tidy-2026-12-12.md`.
  With Tophe on T235, the library's one `folded` stays an `internal`
  function, no domain type; on T236, after the review, the two classes'
  setup and helpers moved to `JdbcCatalogueEditionsGivens`.
- Left over: `useSetTags`' `namesOfMine` repeats `domain/Tag.ts`'s
  filter, under *Tidy* in `agent/PROPOSED.md`, to triage at the next Done
  walk; the lookup screen is worth a look by hand after T232; the backlog
  is empty, *Promoted* in `agent/PROPOSED.md` is empty; the next feature
  needs its spec, written with Tophe.

## 2026-12-14 — Home page done, with Tophe
- Did: Tophe walked the *Done* of `specs/home.md` on the Pixel, on
  staging. The spec is done; the Home page section (T237–T243) of
  `agent/TASKS.md` is one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-home.md`, as the
  phases before it did. After T242, by hand with Tophe (#536): a series'
  name and its number flow as one text when they hold on two lines, else
  the name is cut letter by letter by `cutToFit` and the number kept, the
  whole name left in the page for a screen reader; T242's row of two
  boxes is gone. `agent/PROPOSED.md` triaged with Tophe: `namesOfMine`
  promoted, the three `h-[149px]` of T239's review added and promoted.
- Left over: `StripWords` measures once, at mount; the phase *Tidy* waits
  for the planner.

## 2026-12-14 — Tidy done, with Tophe
- Did: T244 and T245 are ticked; the phase *Tidy* of `agent/TASKS.md` is
  one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-tidy-2026-12-14.md`.
- Left over: the covers of the lookup's card, the form and the two
  skeletons are worth a look by hand after T245's deploy; the backlog is
  empty, *Promoted* and *Tidy* in `agent/PROPOSED.md` are empty; the next
  feature needs its spec, written with Tophe.

## 2026-12-21 — Card answers done, with Tophe
- Did: Tophe walked the *Done* of `specs/card-answers.md` on the Pixel, on
  staging. The spec is done; the Card answers section (T250–T254) of
  `agent/TASKS.md` is one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-card-answers.md`,
  as the phases before it did. Between the tasks, by hand with Tophe: the
  tests rebuild no schema, they empty the tables (#556); the reader's
  view of an edition is one read of the library (#558); the cover
  worker's wake goes with the hold (#559); the card tests of reading and
  tags stand on the answers (#560); S4's rating carries its non-breaking
  space (#562); the frontend gate measures no coverage, runs the specs
  that need no DOM without jsdom and shares its workers (#564); a test
  leaves nothing behind it, written in D07 (#565). `agent/PROPOSED.md`
  triaged with Tophe: the lookup's own read of the reader's copies
  promoted, the `Source…` names moved to *With Tophe*, the reader asked
  before each add deleted.
- Left over: the reader's own reading on a scan with no copy stays
  unshown, as reading S6 says; the phase *Tidy* waits for the planner.

## 2026-12-21 — Lookup page done, with Tophe
- Did: Tophe walked the *Done* of `specs/lookup-page.md` on the Pixel, on
  staging. The spec is done; the Lookup page section (T246–T249) of
  `agent/TASKS.md` is one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-lookup-page.md`,
  as the phases before it did. `agent/PROPOSED.md` held nothing to
  triage, the card answers' walk having emptied it the same day.
- Left over: with the beep on, a first scan after opening Libris straight
  on the screen is silent, known and left as is in the spec.

## 2026-12-21 — Tidy done, with Tophe
- Did: T255 and T256 are ticked; the phase *Tidy* of `agent/TASKS.md` is
  two lines under *Done*.
- Decided: its entries moved to `agent/archive/progress-tidy-2026-12-21.md`
  on 2026-12-23, with the rename's.
- Left over: nothing.

## 2026-12-23 — Rename done, with Tophe
- Did: Tophe walked the *Done* of `specs/rename.md` from the phone, on
  staging (`sha-1719b03`, T264 and T265 deployed together). The spec is
  done; the Rename section (T257–T267) of `agent/TASKS.md` is one line
  under *Done*.
- Decided: its entries moved to `agent/archive/progress-rename.md`, as the
  phases before it did. The planner split T259 in three before its run
  (#578): the five named types, the code's other names (T266), the tests'
  names (T267). `agent/PROPOSED.md` triaged with Tophe: the three test
  titles that say ouvrage promoted; the cycle of `ReadersView` with
  `catalogue` and `tag` moved to *With Tophe*; three entries of *With
  Tophe* left, done by the phase: the frontend's `Source…` names, the
  contract's `Book` for a held edition, and `Problem.type`'s description,
  reworded in `v1.0.0`.
- Left over: the phase *Tidy* waits for the planner. D02 and D10 of
  `docs/ARCHITECTURE.md` give the renamed code as their examples
  (`/api/v1/editions`, `AddCopyToBookshelf`, `useAddCopyToBookshelf`,
  `EditionResponse.from`, `NewEditionRequest.validate`), changed with
  Tophe in the same pull request.

## 2026-12-23 — Tidy done, with Tophe
- Did: T268 is ticked; the phase *Tidy* of `agent/TASKS.md` is one line
  under *Done*.
- Decided: its entry moved to `agent/archive/progress-tidy-2026-12-23.md`,
  with the row title's.
- Left over: nothing.

## 2026-12-23 — Row title done, with Tophe
- Did: Tophe walked the *Done* of `specs/row-title.md` from the phone, on
  staging (`sha-de96ca6`). The spec is done; the Row title section (T269)
  of `agent/TASKS.md` is one line under *Done*.
- Decided: its entry moved to `agent/archive/progress-row-title.md`, as
  the phases before it did. Staging holds no *One Piece* titled as its
  series: its rows titled as their series are *Dragon Quest* 16 and 30,
  with a subtitle, and *La gardienne des concubines* 2 and *Les Carnets de
  l'apothicaire* 7, with none. `agent/PROPOSED.md` had no entry to triage.
- Left over: nothing.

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
