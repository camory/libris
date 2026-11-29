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

## 2026-11-29 — T192 readings on v0.20.0, the thinnest answer — done
- Did: the backend pins `v0.20.0`; the ouvrage answers `myReading: null`
  and `readings: []`; `ReadingController` serves the set through
  `SetReading` (no such ouvrage) and the list through `ListReadings` (none).
- Decided: `ReadingResponse` sits in its own `web/reading/ReadingResponse.kt`,
  since step 13 needed the type before the controller existed.
- Decided: `Rating`'s bound is a private companion `STARS = 1..5`, read by
  `init` and `of`, as `CoverName` keeps its `PATTERN`.
- Decided: the list's stub matches the state with `any() ?: READING`, the
  value-class form of `backend.md` needing a non-null fallback.
- Decided: the work ran over two runs, handed off after step 14; the
  second did step 15 alone.
- Deviations from the brief: none in approach. Step 1's red came at the
  call `lea.sets`, not at `answer.refusal`, as `backend.md` says of a path
  no controller maps; the scenario file is untouched beyond the two lines.
- Left over: keeping, forgetting, sharing and listing readings (T193 to
  T197); `HouseholdReadingResponse` gains `from` in T195; the frontend's
  pin moves in T198.

## 2026-11-29 — T193 a reader sets their reading — done
- Did: a reader's reading of an ouvrage of their catalogue is kept in the
  `reading` table (`V019`), inserted the first time and updated after,
  answered by the set and by the ouvrage as `myReading`.
- Decided: `UPDATE_READING` sets `state` and `rating` alone, by id; the
  reader, the edition and `created_at` never change.
- Decided: `BookWithReadingsResponse.from(found)` reads `found.held` field
  by field, its one caller; no private helper beside it.
- Decided: the work ran over two runs, handed off after step 9; the second
  did steps 10 to 14.
- Deviations from the brief: `SetReading` took `ReadingRepository` and the
  `Clock` at step 10 and `BookshelfRepository` and `CopyRepository` at step
  12, the case that reads them, since detekt's `UnusedPrivateProperty`
  fails a constructor argument no case reads yet.
- Deviations from the brief: step 10's red after compilation was
  `List is empty` at `readings.stored.single()`, not the `NoSuchEdition`
  answer, the case reading the store before the result; same cause.
- Left over: forgetting a reading and a set of neither (T194), the
  household's readings (T195), the list (T196, T197).

## 2026-11-29 — T194 a reader clears their reading — done
- Did: a set of neither a state nor a rating forgets the reader's reading
  and answers `Forgotten` (`204`); `Reading` refuses to exist without one
  of the two, asked first through `Reading.holdsAny(state, rating)`.
- Decided: `SetReading` reads as one `when` over the catalogue check, the
  question, and two private steps `forget` and `keep`, which keeps detekt's
  `ReturnCount` quiet; `Reading`'s `init` reads `holdsAny`.
- Decided: `forget` deletes through the finder's reading by its id, so a
  set of neither with nothing stored issues no delete.
- Deviations from the brief: step 3's green is the whole rule, since
  detekt refuses `= true` (`UnusedParameter`, `FunctionOnlyReturningConstant`);
  steps 4 and 5 became guards, each with its mutation run and reverted.
- Deviations from the brief: the subject of the step 9 commit runs to 77
  characters; left as committed, since history is not rewritten.
- Left over: the household's readings (T195), the lists (T196, T197), the
  frontend's clearing (T200).

## 2026-11-29 — T195 the household's readings on an ouvrage — done
- Did: the ouvrage answers in `readings` every other reader's reading of
  it, with their id and display name, read through
  `ReadingRepository.findByEditionId` and `ReaderRepository.findByIds`.
- Decided: the reader's own reading still comes from
  `findByReaderAndEdition`; the household's filter the edition's readings
  by reader, so a single list would save one statement and change nothing
  the tests see.
- Decided: a reading whose reader `findByIds` does not answer is left out
  (`mapNotNull`), as `FindBookshelf` leaves out a member; the foreign key
  on `reading.reader_id` keeps that from happening.
- Decided: the controller's `Found` branch calls a private
  `foundResponseOf`, since the three arguments of
  `BookWithReadingsResponse.from` no longer fit one line of the `when`.
- Decided: the JDBC test's edition helper became `editionOf(title, isbn)`,
  with `romanceDawn()` and `asterixLeGaulois()` (no ISBN) over it, since
  `edition.isbn13` is unique.
- Deviations from the brief: none.
- Left over: the lists (T196, T197); sorting the household's lines by
  name is the screen's (T201).

## 2026-11-29 — T196 the reader's current readings — handoff
- Done: steps 1 to 10 of the test plan, one commit each (step 10 needed no change: S7 green in the fast loop), plus `refactor(backend): T196 one building of held editions for two reads`, which moves the `HeldEdition` building of `BrowseCatalogue` and `ListReadings` to `heldEditionsOf` in `HeldEditionReads.kt` (it takes the reader's bookshelves map, so five parameters, under `LongParameterList`); `BrowseCatalogue` keeps its filter as `.filter { it.copies.isNotEmpty() }`, `ListReadings` has none (T197).
- Start with: step 11, the gate plainly, `tests=` of `ApiContractTest` (57 on `main`, before step 1), tick, diary entry, PR.
- Decided: `FindCatalogueEditionTest` mends its readings with a class property `now = MutableClock().instant()` passed twice, which keeps the lines under 120; `ReadingTest`'s fixtures moved below the class with `LATER` added; `SetReading`'s first set reads the clock once, in a private `firstReading`.
- Guard, step 6: the first set passing `java.time.Instant.EPOCH` as `stateSetAt` red `a first set stores the reading with its state set at the clock's instant` with `expected:<2026-09-30T08:00:00Z> but was:<1970-01-01T00:00:00Z>`; reverted.
- Step 1's red: `expected:<[Book(… L'attaque au clair de lune …), Book(… Romance dawn …), Book(… Aux prises avec Baggy et ses hommes …)]> but was:<[]>` at `ReadingScenarios.kt:192`. Step 8's red: `but was:<[]>`, after the constructor took the five ports. Step 9's red: `Element differ at index: [0, 2]`.
- Two commit subjects run past 72 (74, 75: steps 3 and 6); not amended, history is not rewritten. Say so in the PR body.
