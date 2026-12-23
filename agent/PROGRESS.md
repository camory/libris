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

## 2026-12-21 — T255 The lookup finds the reader's copies by the shared read — done
- Did: `LookupIsbnForReader` answers a held edition's copies from
  `readersCopiesOf`, in `HeldEditionReads.kt`, as the ouvrage's page, the
  save, a reading and the tags do; its own walk over the copies is gone.
- Decided: the private `copiesVisibleTo(readerId, answer)` stays, now one
  line calling the shared read for a held answer and none otherwise, so
  `invoke` reads as its four steps; inlined, the line would fit in
  detekt's 120 columns. The copies come in the copy repository's order,
  no longer grouped by bookshelf; no test reads the order, and none is
  promised.
- Deviations from the brief: none.
- Left over: the import from `library.application.lookup` to
  `catalogue` closes a cycle between two sub-packages of one layer,
  green under `ArchitectureTest`; whether D02's rule 4 should read it
  more strictly is Tophe's, raised in the pull request. *Promoted* in
  `agent/PROPOSED.md` is empty.

## 2026-12-21 — T256 The reads of the reader's copies shared — done
- Did: `CopyOnBookshelf` and the reads `readersCopiesOf` and
  `readersBookshelvesOf` sit in `library.application`, beside
  `ReaderBookshelf`; the lookup and the catalogue no longer import each other.
- Decided: nothing the brief left open; `./gradlew detekt --auto-correct`
  sorted the imports each move added.
- Deviations from the brief: after the review, with Tophe,
  `readersBookshelvesOf` left `CopyOnBookshelfReads.kt` for its own
  `ReaderBookshelfReads.kt`, the file named after the type it answers.
- Left over: the root of `library.application` still imports `catalogue`
  and `tag` through `ReadersView` and `ReadersViewOf`, which import the root
  back; written under *Tidy* in `agent/PROPOSED.md`.

## 2026-12-22 — T257 The readers and their bookshelves say the glossary's words — done
- Did: the frontend calls the reader asking a `CurrentReader` with a
  `ReaderRole`, a reader as the others see them a `Reader`, and lists the
  home page's bookshelves as the flat `ReaderBookshelf` a copy carries.
- Decided: `domain/CurrentReader.ts` declares `CurrentReader` first and
  `ReaderRole` below it, as the stepdown rule reads; the client still maps
  `ReaderBookshelfResponse` field by field, as every client of the tree
  does, rather than handing the body on. Imports keep the alphabetical
  order of their files, the moved ones put back in it.
- Deviations from the brief: the criterion's
  `git grep -n "interface ReaderBookshelf"` answers two lines, the second
  `interface ReaderBookshelfResponse` of `FetchBookshelvesApi.ts`, the
  wire's hand-written type, which no row renames; with `-w` it answers the
  one line of `domain/ReaderBookshelf.ts`.
- Left over: nothing; T258 to T260 take the other rows of *Names,
  frontend*.

## 2026-12-22 — T258 The edition preview says the glossary's words — done
- Did: the frontend calls what an edition says of itself an
  `EditionPreview`, drawn by `EditionPreviewCard`, with `SeriesEntry`,
  `Contribution`, `ContributionRole` and `EditionAuthor`; the draft says
  `volumeNumber`, `publicationYear` and `pageCount`.
- Decided: `EditionForm`'s index `volumeAt` follows its field as
  `volumeNumberAt`. The wire types of `bookOf` and `FetchIsbnApi` keep
  their inline `{ name; role }`, which now names `ContributionRole`, and
  do not become `Contribution`: the wire types belong to T265. In a file
  whose imports were not in order on `main` (`IsbnView.spec.ts`), a moved
  import went to its place among its neighbours and nothing else moved.
- Deviations from the brief: none in the approach. Two commit subjects
  run past D10's 72 characters: the fourth has 73 and the sixth 80. They
  were not amended, since the rule is never to rewrite history. The
  squash takes the PR title.
- Left over: nothing; T259 and T260 take the other rows of *Names,
  frontend*, T265 the wire's `contributions`.

## 2026-12-22 — T259 A held edition's types say Edition, never Book — done
- Did: the frontend calls a held edition an `Edition`, a page of the
  catalogue a `CataloguePage`, a series with its editions
  `SeriesWithEditions`, an edition's readings `EditionReadings` and the add
  `useAddCopyToBookshelf`, held by `IsbnView` in `addCopyToBookshelf`.
- Decided: a moved import goes to its place among the imports of its
  directory, compared without case, so `../fixture/Editions` follows
  `../fixture/EditionPreviews` and precedes `../fixture/FakeAppUpdate`, as
  `../domain/Edition` precedes `../domain/EditionPreview`; named imports
  keep values before types, `CatalogueApi` before `CataloguePage`.
- Deviations from the brief: none.
- Left over: nothing; T266 and T267 take the other names that say book,
  T260 the household, T265 the wire's types.

## 2026-12-22 — T266 The code's other names say edition, never book — done
- Did: no name the frontend's code declares says book any more: the
  domain, the ports, the use cases, the clients' mappings, the components,
  the views and the key `catalogue.switch.editions` say edition.
- Decided: nothing the brief left open. The ten moves were made by
  following `vue-tsc`'s errors, each renamed field changed at the line and
  column the checker named, never by a blind replace over the tests; a
  shorthand `{ book }` the checker then refused became `edition: book`.
  The expectations `toEqual` reads, which the checker does not reach
  (the browse's, the search's, the find's and the add's states), were
  found by the suite's red and follow the field.
- Deviations from the brief: none in the approach. The brief counted 427
  lines added and 427 removed; the frontend's diff adds 489 and removes
  427, the extra lines being Prettier's wraps of the thirteen files whose
  lines grew. The last commit's subject has 76 characters, past D10's 72;
  it was not amended, history is not rewritten, and the squash takes the
  PR title.
- Left over: nothing; T267 takes the tests' own names (the fakes' `asked`
  records and `bookId` parameters, `latestAre(books)`, the `it` titles),
  T265 the wire's types, T261 the routes, T260 the household.

## 2026-12-22 — T267 The tests' names say edition, never book — done
- Did: no name the specs, the fixtures and the scenario files declare,
  and no test title but a scenario's or one quoting the screen, says book
  or ouvrage: `anEdition`, the fakes' `editionId`, `latestAre(editions)`,
  `theEditionOpen`, `shownEditions`, `noSuchEdition`, `heldEdition`.
- Decided: nothing the brief left open. The renames of steps 4 and 5 were
  made by a small script that renames an identifier only outside string
  literals, comments and template text, and never after a `.`, so the
  routes, the screen's words and the wire's reads stayed; the five wire
  bodies `{ books: [] … }` it reached in `FetchCatalogueApi.spec.ts` were
  put back by hand, and `vue-tsc`, the suite and the criteria's greps
  proved the rest. The titles were renamed by a script over the title
  command's own pattern, scenario files excluded, the brief's exceptions
  (`BookOpen icon`, `BOOK`, the quoted screen) written in it.
- Deviations from the brief: none. The frontend's diff adds 375 lines and
  removes 356 where the brief counted 376 and 357, the same 44 files.
- Left over: nothing; T260 takes the household, T261 the routes, T265 the
  wire's names (`{ books: … }`, `{ bookId }`, `/api/v1/books…`).

## 2026-12-23 — T260 No name says household or house — done
- Did: no identifier and no test title of the frontend says household or
  house, `AppTabBar`'s `House` aside: `ReaderReading`, the readings'
  `others`, `ReaderReadings`, the fakes' `anotherReaderHasSet` and
  `anotherReaderHasPut`, the Givens `librisHolds…`; the fifteen scenario
  tests of the seven renamed scenarios bear their new titles.
- Decided: nothing the brief left open. The renames were made name by name
  with word-bounded `sed` and checked by `vue-tsc`, the suite and the
  criteria's greps; the 37 other titles by a script over the brief's
  phrase table, applied to the spec files but `AppTabBar.spec.ts`.
- Deviations from the brief: none in the approach. Of the five specs the
  brief names red when the field is renamed alone, four went red;
  `useAddCopyToBookshelf.spec.ts` stayed green, its expectation reading the
  same literal as its Given, and `vue-tsc` reds it instead on its typed
  constant. The brief counted 40 other titles; the title command found 37
  besides `AppTabBar`'s. The brief's title command prints the file and an
  empty title, its `$1` reset by the inner match; it counts right, and the
  item went to `agent/gotchas/every-run.md`. The frontend's diff is the
  prototype's: 45 files, 260 lines added, 262 removed.
- Left over: nothing; T261 takes the routes, T265 the wire's names.

## 2026-12-23 — T261 The pages have English addresses — done
- Did: a bookshelf opens at `/bookshelves/:id` and an edition's page at
  `/catalogue/editions/:id`, every link of `BookshelfRow`, `CatalogueRow`
  and `EditionStrip` leading there; the two French routes are gone.
- Decided: nothing the brief left open. The seven steps ran as planned,
  each address added beside the old one, its links moved, then the old
  route removed under its own red case in `AppTabBar.spec.ts`; every red
  count matched the brief's (7, 1, 1, 42, 4, 7, 1).
- Deviations from the brief: none. The scenario files' diff is the 36
  lines the brief counted, each an address alone; `ReadingScenarios.spec.ts`
  keeps the one line Prettier would rewrite on `main`.
- Left over: nothing; T265 takes the wire's names (`/api/v1/books…`).

## 2026-12-23 — T262 A held edition says Edition, never Book — done
- Did: no identifier and no test title of the backend says book, but the
  wire (`/api/v1/books…`, `{bookId}`, `books`, `bookId`), the kind `BOOK`
  and `KindScenarios`' `S3 A book`: `AddCopyToBookshelf`, `AddCopyResult`,
  `NewEditionRequest`, `EditionResponse`, `AnnotatedEditionResponse`,
  `CataloguePageResponse`, `SeriesWithEditionsResponse`, the DSL's
  `Edition`, `CataloguePage`, `SeriesWithEditions`, `NewEdition`.
- Decided: nothing the brief left open. The seven moves ran as planned,
  one commit each, with word-bounded `sed` and `perl` that skipped the
  backticked titles; the renamed DSL imports were put back in order by a
  small sort, since `detekt --auto-correct` does not reorder them here.
  The three guards went red as the brief measured: `GET /api/v1/books ->
  200 (generated)`, the six `PUT /api/v1/me/readings/{bookId}` cases, and
  `SeriesPageScenarios`' S1 on a missing `editions`.
- Deviations from the brief: none in the approach. The second criterion's
  `grep -E "AddBook|NewBook"` still answers `NewBookshelfRequest.kt`, which
  it answered on `main` too: `Bookshelf` is kept, and the file was left.
  The backend's diff is the prototype's: 39 files, 373 lines added, 370
  removed.
- Left over: T263 takes household and house, T264 the wire's names and
  the pin; the ouvrage titles of `HoldEditionTest` and `SaveEditionTest`
  went to `agent/PROPOSED.md`; the PR proposes D10's new examples.

## 2026-12-23 — T263 No name says household or house — done
- Did: no identifier and no test title of the backend says household or
  house: `ReaderReading` read by `readerReadingsOf`, `ReaderReadingResponse`,
  `Tag` read by `readersTagsOf`, the web's `ReaderRole`, the DSL's
  `ReaderReading`, and the 16 scenario titles of `specs/rename.md`.
- Decided: nothing the brief left open. The eight moves ran as planned,
  one commit each, with word-bounded `sed`, the four files moved with
  `git mv`, and two small Python scripts acting on `fun \`` lines only (an
  exact old→new table for the scenario titles, the brief's phrases for the
  others); the renamed imports were put back in order by a sort of the
  import block. Both measured guards went red as the brief said: a renamed
  `readings` turns `GET /api/v1/books/{id} -> 200 (generated)` red
  (`'readings': is required`), a renamed `READER` turns `GET /api/v1/me ->
  200 (generated)` red (`Invalid value 'MEMBER'`); a scenario title left
  behind brings the title count from 32 to 30.
- Deviations from the brief: none in the approach. The brief's title table
  files `S5 The ouvrage is added as edited, a series Libris knows` under
  `Catalogue`; that test lives in `EditionFormScenarios.kt` and was renamed
  there. The backend's diff is the prototype's: 46 files, 154 lines added,
  154 removed.
- Left over: T264 takes the wire's names (`/api/v1/books…`, `bookId`) and
  the pin; the ouvrage titles stay in `agent/PROPOSED.md`, and so does the
  cycle between `library.application` and `catalogue`/`tag`.

## 2026-12-23 — T264 Libris answers the contract v1.0.0 — done
- Did: the backend pins `v1.0.0` and answers `/api/v1/editions…`,
  `/api/v1/me/latest-editions`, `{editionId}` and `POST …/copies`, with
  `editions`, `editionId`, `contributions` and `editionCount`; the five
  classes carrying a schema bear its name (`IsbnLookupResponse`,
  `ContributionResponse`, `SeriesEntryResponse`, `ContributionRequest`,
  `SeriesEntryRequest`), and `CatalogueSeries.volumeCount` is `editionCount`.
- Decided: nothing the brief left open. The eleven steps ran as planned,
  one commit each, the pin alone and red first; every red count matched
  the brief's (21, 15, 15, 12, 7, 4, 3, 2, 0). In `EditionDetailsRequest`
  the local list of checked contributions is `checkedContributions`.
- Deviations from the brief: none in the approach. The guard's mutation
  renamed `ReadingController`'s `@PathVariable("editionId")` back to
  `bookId`, the mapping kept: the pair is broken either way, and the six
  `PUT /api/v1/me/readings/{editionId}` cases went red with 403. The
  backend's diff is the prototype's: 37 files, 191 lines added, 191
  removed; the scenario files' word diff counts 51, 47 and 2.
- Left over: T265 moves the frontend to `v1.0.0`; the two deploy
  together. The DSL's type `Author` keeps its name (a follow-up for
  Tophe in the PR), and the PR proposes D02's `web.catalogue` example
  as `/api/v1/editions`.

## 2026-12-23 — T265 The frontend asks the contract v1.0.0 — done
- Did: the frontend pins `v1.0.0` and asks `/api/v1/editions…`,
  `/api/v1/me/latest-editions` and `POST …/copies`, reading `editions`,
  `editionId`, `contributions` and `editionCount`; each wire type bears its
  schema's name, and `Edition`, `EditionPreview` and `Series` take
  `contributions` and `editionCount`.
- Decided: nothing the brief left open. The ten steps ran as planned, one
  commit each, the pin alone and red first; every red count matched the
  brief's (18, 22, 15, 14, 13, 5, 4, 9, 2, 1, 0). `contributions` was
  renamed on the lines `vue-tsc` named, then on the brief's list of
  untyped objects; `SeriesPageScenarios`' `owns()` held one more such
  object, which `vue-tsc` named once the first ones were fixed.
  `volumeCount` took a word-bounded `sed` over every file, each use being
  the series' count.
- Deviations from the brief: none in the approach. The self-review added
  a commit renaming the item of `contributionsWithNameAndRole`'s predicate
  from `author` to `contribution`. The scenario files' word diff counts
  14/15 and 10/10, as the prototype's.
- Left over: nothing of the spec; T264 and T265 deploy together, and
  Tophe's *Done* walk closes `specs/rename.md`.
