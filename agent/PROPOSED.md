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

- T296 Frontend: `IsbnView` leaves a lookup's sentence under the camera: after
  a failed lookup, a tap on the scan square opens the camera with *Erreur
  lors de la recherche…* still under it; a component test (T278, 2026-12-26).
- T298 Backend: `Language`, a value in `bibliography.domain` beside `Isbn`:
  two lower-case letters, `Language.of(text)` answering it or nothing. The
  regex leaves `EditionDetailsRequest` (still `not-a-language`) and
  `ScannedPreview` (still no language). `Edition`, `EditionDetails`,
  `EditionPreview` and `ScannedPreview` hold a `Language?`, text only in
  the web answers and `JdbcEditionRepository`. A migration empties a stored
  `language` of another shape, with its test, and the read is strict
  (T273; the model decided with Tophe, 2026-12-27).
- T297 Backend: `ScanPhotos` repeats the held half of `LookupEditionByIsbn`:
  the private `held` and `seriesEntryOf`, and `Held(id, preview,
  coverName)` in both results. One read in `bibliography.application.lookup`,
  the held edition under an ISBN, answers a `HeldPreview` (id, preview,
  cover name) or nothing; both use cases call it and both `Held` carry it.
  `LookupIsbnForReader` and `ScanPhotosForReader` stay as they are
  (T275; the model decided with Tophe, 2026-12-27).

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
