# Libris — Progress log, Tidy of 2026-12-04

The entries of `agent/PROGRESS.md` of the phase *Tidy*, T207 to T211,
planned from the entries of `agent/PROPOSED.md` Tophe promoted on
2026-12-02 and the bug found that day, done 2026-12-04, moved here on
2026-12-04 once what a run needs of them was in `agent/gotchas/`. Nothing
is appended here.

## 2026-12-02 — T211 The card of an ISBN whose readings fail says so — pr_opened
- Did: the card of an ISBN showing a copy of the reader's draws
  *Erreur lors du chargement, veuillez réessayer plus tard.*
  (`isbn.readingsError`) in its reading slot when the find of its readings
  fails, on the lookup's card and on the card of the copy just added.
- Decided: one `computed`, `readingsFailed`, beside `ouvrage` in
  `IsbnView`, read by a `v-else-if` template of the `reading` slot after
  `CardReading`'s; it names `unavailable` and `notFound`, so `loading`
  draws nothing.
- Deviations from the brief: none.
- Left over: the message's place on the card is Tophe's to look at (no
  browser here); whether an add whose look-up again fails reads as S9 is
  a follow-up of the PR.

## 2026-12-03 — T207 The house's names listed by one composable — pr_opened
- Did: `useListNames(ask)` holds the names of the ask it is given, the
  latest-call guard written and tested once; `IsbnView` and
  `EditionPageView` list the series' and the authors' names through it.
- Decided: the in-turn cases hand the composable `answeringInTurn(...)`, a
  spec helper answering the next of its promises at each call, in place of
  the `LibrisAnsweringInTurn` subclass of a port; `later()` kept as it was.
- Deviations from the brief: none.
- Left over: T208's entry in `agent/PROPOSED.md` still names the specs of
  `useListSeriesNames` and `useListAuthorNames`, now one,
  `useListNames.spec.ts`; the planner's to reword.

## 2026-12-03 — T208 The promise settled by hand written once — pr_opened
- Did: `later<T>()` in `src/fixture/later.ts` gives `{ answer, arrives,
  fails }`; `useListNames.spec.ts` and `useSearchCatalogue.spec.ts` take it
  in place of their own copies, still 4 and 27 cases.
- Decided: nothing; the brief settled the name, the field and the two
  moves.
- Deviations from the brief: none.
- Left over: `SearchScenarios`' own `later()` stays, Tophe's (its entry
  under *With Tophe*); the other promises settled by hand in the view
  specs were not looked at, out of scope.

## 2026-12-03 — T209 A bookshelf's failure drawn as a find's — pr_opened
- Did: `BookshelfView` draws an unknown bookshelf and Libris unavailable
  through `FindFailureMessage`, as the series and ouvrage pages do; its
  `failure` computed, its `switch` and its `FailureMessage` import are gone.
- Decided: nothing; the brief settled the place of the tag (first, its
  `v-if` naming `notFound` and `unavailable`) and `pt-5` on it.
- Deviations from the brief: none.
- Left over: nothing.

## 2026-12-03 — T210 The edge's refusals asserted by their field — pr_opened
- Did: the three blank cases of `EditionDetailsRequestTest` and the first
  five of `NewBookRequestTest` assert `Refused` and its fields' list; no
  test names `blank`, `not-an-isbn` or `ValidationErrorResponse` any more.
- Decided: nothing; the brief settled the form, the kept order of
  *every refused field has its error* and the markers.
- Deviations from the brief: none.
- Left over: nothing.
