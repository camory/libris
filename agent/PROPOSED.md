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

- T305 Backend: `seriesEntryOf(seriesRepository, edition)` is written twice,
  private in `bibliography/application/lookup/HeldPreviewReads.kt` and
  `internal` in `library/application/catalogue/HeldEditionReads.kt`. One
  copy, in the bibliography, which holds all it reads; the library's
  `SaveEdition` and `FindCatalogueEdition` call it (T297, 2026-12-27).
- T303 Backend: `PagePace.waitForNextPage` waits five seconds less the time
  since the last page, so a clock set back makes the wait longer than
  five seconds; it never waits more than five (T301's review, 2026-12-28).
- T304 Backend: a source's failure is swallowed in silence by `nullOnFailure`
  (`lookup/SourceHttp.kt`) and the catches of `BnfSource.kt` and
  `OpenLibrarySource.kt`. Each logs a warning with the source, the ISBN and
  the cause, an unknown ISBN excepted; each ask of a page leslibraires.fr
  refuses logs one too, with which ask of the five it was, the ones a
  later ask repairs included, and so does a picture or a page answered
  with an error status that throws nothing, the 404 excepted;
  `FetchAwaitedCovers` logs each cover stored with its source. No test of
  a log line (Tophe, 2026-12-28 and 2026-12-30).

## With Tophe

- Frontend: `LibrisPorts` declares `phoneCamera` and `photoScanApi`
  optional while `IsbnView.vue` takes both with `inject(…)!`; make the two
  required, the port lists of the scenario files change with it, Tophe's
  (T279's review, 2026-12-27).
- Backend: a cycle in `library.application`: the root's
  `AddCopyToBookshelf` uses `ReadersViewOf`, which uses `tag`, whose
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
