# Libris — Proposed

> Changes that could be a task today: a bug with how it is reproduced, or a
> duplication or smell that names its files. One bullet each, three lines
> at most, with the date and where it was found, under *Bugs*, *Tidy* or
> *Loop, CI and gate*. Nothing else goes here: a note that waits for a day
> that has not come is not written, a product question goes to the pull
> request's **Follow-ups**, a fact learned to `agent/PROGRESS.md`, a tool or
> version to watch to `agent/gotchas/`.
>
> At each spec's Done walk, Tophe reads the file with Claude and promotes or
> deletes every entry. A promoted entry moves to *Promoted*; the planner
> plans that section as the phase *Tidy*, each entry prefixed with the ID
> of its task, and the run that ticks a task removes its entries. An entry
> no run may do, the loop, CI and the gate, or Tophe's scenario tests,
> moves to *With Tophe* instead and leaves when it is done in a session.
> Nothing else here is picked up by a run.

## Bugs

## Tidy

## Loop, CI and gate

## Promoted

- Frontend: in `IsbnView`, look up a held edition, then an ISBN no source
  knows, then read photos with no ISBN: the form drops the ISBN typed,
  `startOver` leaving `editionId` as it was (T318, 2026-12-31).
- Frontend: in `EditionPageView`, tap the wish's square, then go to another
  ouvrage's page before Libris answers: the late answer is written on that
  page, `sendWish` and `takeWishBack` not dropping it as `sendAdd` does
  (T332 and its review, 2026-12-31).
- Backend: `WishEdition` answers the clock's instant, nanoseconds on JDK
  25, while `timestamptz` keeps microseconds, so `GET /api/v1/wishes` can
  answer another `wishedAt` for the same wish; cut the instant to
  microseconds where the wish is made, a unit test on a clock with
  nanoseconds (T306's review, 2026-12-31).
- Backend: `failedOn(isbn, cause)` is written twice, private in
  `lookup/BnfSource.kt` and `lookup/OpenLibrarySource.kt`; one copy needs
  a home, `SourceHttp.kt` is at detekt's eleven functions (T304's review,
  2026-12-30).
- Frontend: the empty state's markup, the icon over its sentence, is
  written three times, in `CatalogueView.vue`, `SeriesView.vue` and
  `WishesView.vue`; one component of `ui/components` (T325, 2026-12-31).
- Frontend: the wish's state, `wished`, `sendingWish`, `wishFailed`, the
  take-back and `forgetFailedWish`, is written twice, in `IsbnView.vue`
  and `EditionPageView.vue`; one function taking the two use cases'
  builders (the reviews of T320 and T330, 2026-12-31).
- Frontend: in `IsbnView.vue`, no test motivates
  `coverSource.value = sentCoverSource;` after an add: every spec stays
  green without it; remove it, or add the case that needs it (T329's
  review, 2026-12-31).
- Gotchas: five items stopped being true. `backend.md`: the readers' view
  "a use case hands the reader's copies it answers" (not `WishNewEdition`),
  and the cover worker "after each add answering a copy" (only an edition
  with an ISBN inserted wakes it). `frontend.md`: the card's parts "with no
  spec of their own" lack `WishLine`; chips, stars and tags are on every
  found page with a copy only; the reason of the kept cover index is the
  list of failed indexes (the reviews of T307, T315, T316, T320 and T329,
  2026-12-31).

- Frontend: the message of a docked button stands over it (U05, with
  Tophe, 2027-01-01): the add's, on the lookup's card and under the form,
  and *Enregistrer*'s, under the form of a held ouvrage, are drawn under;
  move them over, 8 apart, docked with the button, as the wish's is.
- Frontend: the roles line reads its values as its description (U04, with
  Tophe, 2027-01-01): the roles line of `AuthorBox.vue` is named *Rôles*
  and a screen reader hears no value; give it the values chosen as
  `aria-describedby`, as `ChoiceLine.vue` does, a unit test on the line,
  the name unchanged.
- Frontend: in `CatalogueView.vue`, reach the end of the list while a
  bookshelf's answer comes, the answer ending on the row already last:
  the next page waits for a scroll away and back, `row === lastRow`
  returning early; observe the last row anew after each answer (T340's
  review, 2027-01-01).
- Frontend: in `CatalogueView.vue`, the watcher of the address mixes three
  levels, taking the address's values, rebuilding the browse for a tag
  and deciding what to ask, through three flags and a reset of
  `askedBookshelfId`; named steps, its cases unchanged (T343's review,
  2027-01-01).
- Frontend: `typeof route.query.x === "string" ? route.query.x : ""` is
  written six times in `ui/router.ts`; one function reading a text from
  the query, called by each route (T345's review, 2027-01-01).

## With Tophe

- Frontend: `LibrisPorts` declares `phoneCamera` and `photoScanApi`
  optional while `IsbnView.vue` takes both with `inject(…)!`; make the two
  required, the port lists of the scenario files change with it, Tophe's
  (T279's review, 2026-12-27).
- Backend: a cycle in `library.application`: the root's
  `PutCopyOnBookshelf` uses `ReadersViewOf`, which uses `tag`, whose
  `SetTags` uses the root's `readersCopiesOf`. The root mixes the bookshelf
  use cases and four shared reads (`CopyOnBookshelf`, `ReaderBookshelf`,
  their `…Reads.kt`); the split and its names are Tophe's. First step:
  `catalogue`'s `ReaderReading` and `readerReadingsOf` have `ReadersView`
  as only user and go beside it (T256, 2026-12-21; read again 2026-12-27).
- Frontend: the ports answer `{ outcome: "problem"; type }`, so a
  `/problems/…` slug crosses into the application layer and every fake and
  view speaks it. The adapter alone should turn the status into an outcome
  in the spec's words (`unknown`, `unavailable`, `refused`…), the views map
  outcomes to messages, and the `Fetch*Api` specs assert outcomes; the
  failure Givens of twenty-one scenario test files change with it, Tophe's
  (found reviewing contract v0.8.0 with Tophe, 2026-09-30; counted
  again 2026-12-27).
- Loop: `sandbox_down` runs `compose down`, which leaves the one-off `run`
  container, so an interrupted loop leaves the agent running and spending.
  Measured on Compose 5.5.1: `down`, `down --remove-orphans` and
  `rm -sf agent` all leave it; remove it by its labels (the project and
  `com.docker.compose.oneoff=True`) with `docker rm -f`, with a case in
  `agent/test-loop.sh` (found 2026-09-08, measured 2026-12-27).
- Gate: nothing runs Prettier, so six files are unformatted on `main` and
  `npm run format` rewrites them: `src/domain/Copy.ts`,
  `src/scenario/CoversScenarios.spec.ts`,
  `src/scenario/ReadingScenarios.spec.ts`,
  `src/ui/components/EditionForm.spec.ts`,
  `src/ui/components/EditionPreviewCard.spec.ts` and
  `src/ui/views/isbn/IsbnView.vue`. Add a `prettier --check` to the
  frontend gate and format the six (found on T032, decided 2026-11-14,
  counted again 2026-12-27).
- Frontend tests: `SearchScenarios` and `SeriesSearchScenarios` each
  write a `later()` of their own and `ScanBeepScenarios` settles two
  promises by hand, while `src/fixture/later.ts` holds the generic; take
  it in the three, a scenario edit, Tophe's (T178, 2026-11-14; read again
  2026-12-27).
- Frontend tests: `EditionFormScenarios`, `AuthorsEditScenarios`,
  `HeldEditionEditScenarios` and `LookupPageScenarios` define and delete a
  `scrollIntoView` that `vitest.setup.ts` defines for every spec file;
  drop theirs, a scenario edit, Tophe's (found on T188, 2026-11-15; four
  files on 2026-12-27).
