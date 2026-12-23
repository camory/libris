# Libris — Progress log, Rename

The entries of `agent/PROGRESS.md` of the rename, T257 to T267, done
2026-12-23, moved here on 2026-12-23 once what a run needs of them was in
`agent/gotchas/`. Nothing is appended here.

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
