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

## 2026-11-29 — T196 the reader's current readings — done
- Did: a reading keeps `stateSetAt`, moved by `Reading.setTo` on a change
  of state; `GET /api/v1/me/readings?state=` answers the reader's readings
  of that state as `Book`s, the last state set first (S7 green).
- Decided: `heldEditionsOf` in `HeldEditionReads.kt` builds the
  `HeldEdition`s of both `BrowseCatalogue` and `ListReadings`, from the
  reader's bookshelves map, so five parameters, under `LongParameterList`;
  `BrowseCatalogue` keeps its filter as `.filter { it.copies.isNotEmpty() }`,
  `ListReadings` has none, which is T197's red.
- Decided: `SetReading`'s first set reads the clock once, in a private
  `firstReading`, so creation and state set share one instant.
- Decided: `FindCatalogueEditionTest` mends its readings with a property
  `now` passed twice; `ReadingTest`'s fixtures moved below the class, with
  `LATER` added.
- Decided: step 2 is a new JDBC case beside the existing insert case,
  which keeps its creation instant for both.
- Deviations from the brief: two commit subjects run past 72 characters
  (steps 3 and 6, 74 and 75); not amended, history is not rewritten.
- Deviations from the brief: the run handed off after step 10 and the
  next one did step 11; step 10 needed no commit.
- Left over: leaving out the ouvrages with no copy of the reader's (T197);
  the home page's lists (T204).

## 2026-11-29 — T197 a reading kept out of the catalogue — done
- Did: the reader's lists of readings leave out an ouvrage none of whose
  copies sits on a bookshelf they belong to; the reading stays stored and
  answers again once a copy is back (S6 green, every reading scenario runs).
- Decided: the filter moved into `heldEditionsOf` in a refactor commit,
  since both its callers, `BrowseCatalogue` and `ListReadings`, filtered
  alike; it stays `internal`.
- Decided: step 4 needed no commit: S6 passed once step 2's filter was in,
  `RemoveCopy` and the add of a held edition unchanged.
- Deviations from the brief: the guard's mutation ran in `ListReadings`
  as the brief says, with `heldEditionsOf`'s filter removed in the same
  mutation, since the refactor had moved step 2's filter there.
- Deviations from the brief: the guard's commit subject runs to 76
  characters; not amended, history is not rewritten.
- Left over: the frontend's pin and the lists' screens (T198 on).

## 2026-11-30 — T198 the state of a reading on v0.20.0 — done
- Did: the frontend pins `v0.20.0` and holds the readings' port
  (`FetchReadingsApi`); the ouvrage's card shows the four chips of the
  reader's state, saving a tap whole, and the summary sits over the fields.
- Decided: `useSetReading`'s state type is `ReadingShown`; `choose` keeps
  the reading shown on a problem or a `null` answer, left to T200 and T202.
- Decided: the chip's word stays `text-transparent` under the spinner;
  `invisible` would drop the chip's accessible name.
- Decided: a `style(frontend)` commit formats the view after step 26.
- Deviations from the brief: *shows the stored cover as the house's, with
  no button* and *offers the pencil on the card whatever the reader's
  role* count every button of the page, so they give a
  `FakeReadingsApi` that `doesNotAnswer()`; assertions as on `main`.
- Deviations from the brief: step 27's commit subject runs to 77
  characters; not amended, history is not rewritten.
- Deviations from the brief: the run handed off after steps 1, 10, 21 and
  27; the last run did the finish alone.
- Left over: a new `id` on a mounted page keeps the last reading until the
  new one answers (`find` sets no `loading`); a refused `set` leaves the
  chips disabled until T202; the stars (T199) and the rest of the reading
  scenarios (T200 to T206).

## 2026-11-30 — T198 the state of a reading on v0.20.0 — reworked
- Did: `useSetReading`'s verb is `set(bookId, state)`, the verb of its
  name, `find(bookId)` beside it; the page's stand-in for the reading moved
  below its cases; two gotchas sentences made exact (`choosing`, the slot).
- Decided: the reviewer's verdict of 2026-11-30 settled that D10 wins over
  the brief's `find` and `choose`: the verb is `set`. `find` stays beside
  it, as `refresh` and `show` sit beside `useFindCatalogueEdition.find`,
  since the brief rejected one composable to find and one to set; the
  PR body asks Tophe to confirm or amend D10.
- Decided: `choosing` keeps its name, and the chips keep emitting `choose`:
  the review named the use case's verb alone.
- Deviations from the brief: the verb is `set`, not `choose` (the review).
- Left over: T199's planned `rate` meets the same question of one verb;
  named in the PR body for Tophe.

## 2026-11-30 — the readings of an ouvrage come with it — done, with Tophe
- Did: `CatalogueApi.find` answers the ouvrage with its readings, and the
  edition page asks `GET /books/{id}` once, where it asked twice;
  `ReadingsApi` keeps `set` and `list`, its `of` is gone.
- Decided: `Book` stays without readings, the found answer and the found
  state carrying `readings` beside it, so a saved edition shown keeps them.
- Decided: `useSetReading` holds `null` before `show(mine)`; its `loading`
  and `unavailable` went with its `find`.
- Decided: `useFindCatalogueEdition`'s `show(book)` does nothing before an
  ouvrage is found, where it made the state `found`.
- Decided: a test gives `FakeCatalogueApi` a `FindGiven`, without readings,
  and the fake reads them from the `FakeReadingsApi` it is built over.
- Left over: after a `set` the found state keeps the reading found, the
  one answered held by `useSetReading` alone; the household's readings
  (S5) or the stars (T199) may want one holder.

## 2026-11-30 — T199 the stars of a reading — done
- Did: the ouvrage's card shows the reader's five stars under the chips,
  saving a tap whole through `useSetReading.set(bookId, change)`; chips and
  stars lock each other while either is sent.
- Decided: the view wraps chips and stars in one plain `div` in the
  `reading` slot, since the card's `gap-3.5` would otherwise fall between
  them; the stars carry `-ml-2.75`.
- Decided: an unfilled `Star` takes `text-muted` on the icon, with no case:
  jsdom draws no colour, so it goes to Tophe with the layout.
- Decided: a test commit typed step 10's helper, whose
  `ReturnType<typeof within>` parameter left `vue-tsc` on TS7006.
- Deviations from the brief: step 15 was green on its first run, step 13
  having wired `:sending="reading.giving"`; proven by mutation, in the PR.
- Deviations from the brief: the run handed off after step 17; the next
  run did the finish alone.
- Left over: a refused `set` or a `reading` `null` leaves chips and stars
  disabled until T200 and T202; clearing a star or a chip (T200); the
  household's stars (T201); the card of an ISBN (T203).

## 2026-11-30 — T200 a reader clears their reading — done
- Did: a tap on the pressed chip or on the star of the shown rating clears
  that value, saved whole through `set`; a `reading` `null` answered shows
  no chip pressed and five empty stars, chips and stars accepting taps again.
- Decided: `ReadingChange` and `readingToggled` came to the domain in one
  `refactor` commit before step 2, `readingToggled` then answering the change
  over the reading and `set` already sending it, so the move stood alone.
- Decided: `set` holds any `200` through `show(answer.reading)`, a `null`
  answer included, which `show` already reads as no reading.
- Deviations from the brief: step 5 was green on its first run, since the
  refactor commit had wired `readingToggled` into `set`; proven by mutation
  (the overlay without the toggle), in the PR.
- Deviations from the brief: steps 9 and 10 as worded stayed green under
  their mutation, `fireEvent.click` running a disabled button's `@click`
  in jsdom; each case also asserts the tapped button is not `disabled`
  (step 9 reworded in a commit of its own, step 10 written so).
- Left over: a refused or unanswered save leaves chips and stars disabled
  (T202); the household's lines (T201); the card of an ISBN (T203).

## 2026-12-01 — T201 the household's readings on the card — done
- Did: the ouvrage's page draws, under the reader's stars, one line per
  other reader with a reading, in the order of their names: the name, the
  state word, the rating as one image of five stars at 16.
- Decided: in `HouseholdReadings` the filled stars take `text-accent` from
  their `span` and the outlined ones `text-muted` on the icon, as
  `RatingStars` does; jsdom draws no colour, so it goes to Tophe with the
  layout.
- Deviations from the brief: step 8 drew the image under
  `v-if="reading.rating !== null"`, since `t`'s plural takes a number and
  `vue-tsc` refuses a `null` rating; step 10 was then green on its first
  run, proven by mutation (`v-if="true"`), in the PR.
- Deviations from the brief: step 13 asserts the number of lines before
  reading the first, so its red is the case's assertion and not a
  `within(undefined)`.
- Left over: the layout of the lines (spacing, the stars 2 apart and their
  colours) against the mockup *The household's*, for Tophe; the lines on
  the card of an ISBN (T203); a failed save (T202).

## 2026-12-02 — T202 a reading Libris does not answer — done
- Did: a tap on a chip or a star that Libris refuses or does not answer
  shows *Erreur lors de l'enregistrement, veuillez réessayer plus tard.*
  under the stars, the reading as it was, chips and stars accepting taps.
- Decided: `set` reads the port's rejection as no answer through
  `.catch(() => null)`, one branch holding the failure for a problem and a
  rejection alike.
- Decided: the message carries no spacing class; its spacing against the
  mockup *Unavailable* goes to Tophe, the sandbox having no browser.
- Deviations from the brief: none; step 4, the guard, was green on its
  first run as the brief says, proven by its mutation, in the PR.
- Left over: the card of an ISBN (T203); the home page's readings (T206);
  the message's spacing, for Tophe.

## 2026-12-02 — T203 a reading set from the card of an ISBN — done
- Did: the card of an ISBN showing a copy of the reader's, the lookup's or
  the one just added, carries the chips, the stars, the household's lines
  and the failed save's message, drawn by `CardReading` as on the page.
- Decided: the card sends to `ouvrage.book.id`, the id of the book the find
  answered, held by a `computed` that also gates the draw, with no id ref
  of its own; it reads `shownCopies` too, so the last copy removed takes
  the reading away.
- Decided: `send` captures its add, find and reading holders before the
  add, and the re-lookup writes only to them, as `search()` does with the
  holders it rebuilds, taken before the lookup's await (since the rework).
- Deviations from the brief: `openCard`'s option is `catalogueApi?` (the
  find of `heldBook` by default), not `catalogue`, so step 10 hands its
  hand-held double there.
- Deviations from the brief: step 8 as worded stayed green under its
  mutation, the bookshelf's one row then reading *2 exemplaires*; the case
  also asserts that count is absent (own commit).
- Deviations from the brief: step 10 was green on its first run, the
  holders being rebuilt per lookup since step 2; proven by mutation, in
  the PR.
- Left over: a readings find that fails on the card draws nothing, and S9
  names no message for it: a question for Tophe. The card's spacing
  against *Card added*, for Tophe (no browser in the sandbox). The home
  page's readings (T206).

## 2026-12-02 — T203 a reading set from the card of an ISBN — reworked
- Did: `search()` takes its find and reading holders right after
  rebuilding them, before the lookup's await, so a lookup answered after a
  later scan writes to its own holders; a case holds the first lookup until
  the second ISBN is scanned. Both cards' events go through `chooseOnCard`.
- Decided: the reviewer's verdict of 2026-12-02 amended nothing; its
  blocking finding was the brief's step 10 unmet for a held lookup, and its
  suggestions (the gotcha and diary claims, the duplicated listeners) are
  applied. The second search starts from the camera, the one control the
  reader has while a lookup runs: the search button is disabled then.
- Deviations from the brief: `openCard` takes a `scanner` too, for that
  case.
- Left over: a lookup answered after the next one still writes the card's
  edition and copies, as on `main` before T203: noted in `PROPOSED.md`.
  The rest as in the entry above.

## 2026-12-02 — T203 a reading set from the card of an ISBN — fixed up
- Did: with Tophe, after the second review. A lookup answered after a
  later search began returns at once, so it writes neither edition, copies
  nor `searching`, and asks no find. `send` asks no find once the copy it
  added is removed before its re-lookup answers. One case each, red first.
- Decided: the case of the rework no longer answers the first lookup's
  find, which is never asked now.
- Left over: the bug noted in `PROPOSED.md` by the rework is fixed here and
  its item removed. The rest as in the first entry.

## 2026-12-02 — T204 the current readings on the home page — done
- Did: the home page draws, between its header and *Mes bibliothèques*,
  the block *En cours* then *À lire*, catalogue rows in Libris's order, a
  block with no ouvrage left out; the three cited S7 scenarios run.
- Decided: `list()` asks both states through `Promise.all`, so both
  requests leave at once and the blocks appear together.
- Decided: the view draws the blocks from one `v-for` over the two states,
  a `template` around each `section` carrying its `v-if`, since a `v-if`
  beside a `v-for` on one element cannot read the loop's variable.
- Decided: `HomeView.spec.ts`' order of labels reads the `h2`s of the page
  by role, rather than the document position of three texts.
- Deviations from the brief: none; step 4 was red on its first run, step 3
  drawing every block whatever its list.
- Left over: *Voir tout* and the three first rows (T205); the readings'
  failure and its message (T206); the blocks' spacing against *Home with
  readings*, for Tophe, the sandbox having no browser.

## 2026-12-02 — T204 the current readings on the home page — reworked
- Did: `HomeView.spec.ts`' helper `titlesIn` moves to the end of the
  helpers, below `nameNewBookshelf`, the last one an earlier case reaches;
  the fixture `ouvrages` moves below the `describe`. No case changed.
- Decided: the reviewer's verdict of 2026-12-02 amended nothing; its
  blocking finding was the stepdown of the brief's *Rules in play* unmet
  by `titlesIn`, and its suggestion on `ouvrages` is applied, as the
  `application/` specs already keep their fixtures below the `describe`.
  `etagere`, `atelier` and the helpers already out of order on `main`
  stay where they are, outside the diff. The 75-character subject of
  `df221973` stays: history is never rewritten.
- Deviations from the brief: none.
- Left over: as in the entry above.

## 2026-12-02 — T205 Voir tout on the home page — done
- Did: the block *À lire* of the home page shows the first three ouvrages
  Libris answers and, past three, the text button *Voir tout* under its
  box, whose tap draws every row in place; *En cours* stays whole. The
  cited S7 scenario, five ouvrages *À lire*, runs.
- Decided: the limit is two functions of `HomeView`, `booksShown` and
  `hidesSome`, over the books and the state, with the constant
  `firstToRead`; the flag `allToRead` lives in the view's setup, so it
  dies with the view, as the brief asks.
- Decided: the key is `home.readings.seeAll`, in a `readings` block of
  `home` placed before `bookshelves`, the order the blocks are drawn.
- Decided: the parameter type of the state is the domain's `ReadingState`,
  no narrower type of the two current states being named anywhere.
- Deviations from the brief: the block's `section` takes `flex flex-col`,
  so that the button's `self-start` has a flex parent to act in; the
  `h2` and the box stretch as they did in block flow. Steps 4 and 5 were
  red on their first run; step 6, a guard, was proven by its mutation.
- Left over: the readings' failure and its message (T206); the button's
  place against *Home with more*, for Tophe, the sandbox having no
  browser.

## 2026-12-02 — T206 the home page's readings unavailable — done
- Did: when Libris does not answer the current readings, the home page
  says *Erreur lors du chargement, veuillez réessayer plus tard.* in the
  place of *En cours* and *À lire*, above *Mes bibliothèques*. S9, the home
  page's readings, runs; the reading spec's scenarios all run on the
  frontend.
- Decided: nothing the brief left open: one `unavailable` for the two
  lists, the key `home.readings.error`, the message a block of the `gap-5`
  parent, all as the brief decided.
- Deviations from the brief: none. Step 3, a guard, was proven by its
  mutation; steps 1, 2 and 4 were red first.
- Left over: the message's place against *Home unavailable*, for Tophe,
  the sandbox having no browser; the reading spec's *Done* on the Pixel.
