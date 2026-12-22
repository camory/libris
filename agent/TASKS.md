# Libris — Task backlog

> Ordered. The loop takes the **first unchecked** task. Keep tasks small enough
> for one PR a human reads in ten minutes. Each task states its acceptance
> criteria; "tests pass" is implied everywhere (see `CLAUDE.md`).
>
> Every phase is one feature spec in `specs/`. The planner derives the tasks
> from the spec's scenarios, each task line citing the scenarios it realises,
> and the phase ends when the spec's *Done* is checked. A done phase is one
> line under *Done* below; its story stays in `specs/`, `agent/briefs/` and
> `agent/PROGRESS.md`.
>
> Human steps are not tasks. A task that needs one states it as
> *Precondition (human)* on its line; Tophe does it between runs, and the
> planner reports `blocked` while it is missing.
>
> Follow-ups go to `agent/PROPOSED.md`; only its *Promoted* entries come
> here, as the phase *Tidy*.

## Rename — specs/rename.md

Contract: release `v1.0.0` of `camory/libris-api`, after `v0.23.0`: names
only, every path, property and schema the spec lists renamed and no old
name kept, so no order of the sides keeps the pair compatible and the
release says both move together (D04). The spec orders its slices: the
frontend's names (T257 to T259, T266, T267, T260) and its addresses
(T261), then the backend's names (T262, T263), all on `v0.23.0`,
changing no byte on the wire, each deployable alone; then the pins, the
backend's in T264, the frontend's in T265, with no deploy between them:
staging takes T264 and T265 together. No other task touches the
contract (D04).

The spec has slices and no scenario, so no task un-skips a scenario test:
each is a foundation, every scenario test running today stays green and
guards it, and only the names, titles and addresses the spec renames
change in them (D07). A slice is realised when its side's gate passes and
none of the names it lists is left in that side's sources; the words on
screen and the database do not change.

- [x] T257 Frontend: the readers and their bookshelves say the glossary's words.
      The reader making the request is a `CurrentReader` with a
      `ReaderRole`, a reader as the others see them a `Reader`, and a
      bookshelf with the reader's role on it a `ReaderBookshelf`, one type
      with the reader's bookshelf a copy already carries, the contract's
      (question below); test names follow (D10). None of the old names of
      those rows of *Names, frontend* is left in the frontend's sources,
      and `npm test` passes. Realises S1 in part; un-skips nothing, the
      spec having no scenario test.

- [x] T258 Frontend: the edition preview says the glossary's words.
      What an edition says of itself is an `EditionPreview`, shown by an
      `EditionPreviewCard`; its place in a series is a `SeriesEntry`, an
      author's part a `Contribution` with a `ContributionRole`, an author
      as shown with their roles an `EditionAuthor`; the draft's volume,
      year and pages say `volumeNumber`, `publicationYear`, `pageCount`
      (D10). None of the old names of those rows of *Names, frontend* is
      left in the frontend's sources, and `npm test` passes. Realises S1
      in part; un-skips nothing, the spec having no scenario test.

- [x] T259 Frontend: a held edition's types say Edition, never Book.
      A held edition is an `Edition`, a page of the catalogue a
      `CataloguePage`, a series with its editions `SeriesWithEditions`,
      an edition's readings `EditionReadings`, the add
      `useAddCopyToBookshelf`, held in a variable of that name; a file
      named after one of those types takes its new name, the fixture of
      the held editions too (D10). None of those five rows of *Names,
      frontend* is left in the frontend's sources, and `npm test` passes.
      Realises S1 in part; un-skips nothing, the spec having no scenario
      test.

- [ ] T266 Frontend: the code's other names say edition, never book.
      Every name the frontend's code declares that says book or ouvrage,
      outside the specs, the fixtures and the scenario files, says
      edition: a field, a parameter, a variable, a function, a type, a
      component, a composable and a key of the messages, the field of a
      domain type taking the name the contract `v1.0.0` gives it
      (`editions`, `editionId`); a test follows where it must to compile
      or to name what it tests. `Bookshelf`, the kind `BOOK` and the icon
      `BookOpen` kept, and so are the hand-written types of the wire and
      the properties they read, as `v0.23.0` names them, which are T265's
      (D04, D10). The words on screen do not change, and `npm test`
      passes. Realises S1 in part; un-skips nothing, the spec having no
      scenario test.

- [ ] T267 Frontend: the tests' names say edition, never book.
      The names the specs, the fixtures and the scenario files alone
      declare say edition where they say book or ouvrage: `theOuvrageOpen`,
      `shownOuvrages` and `noSuchOuvrage` the same with `Edition`, every
      helper, variable and fixture besides; every test name that says book
      or ouvrage says edition, a scenario test's title excepted, which
      bears its scenario's (D07, D10). Apart from the hand-written types
      of the wire, the properties they read and the words on screen, no
      identifier and no test name of the frontend says book or ouvrage,
      and `npm test` passes. Realises S1 in part; un-skips nothing, the
      spec having no scenario test.

- [ ] T260 Frontend: no name says household or house.
      Another reader's reading is a `ReaderReading`, an edition's readings
      hold the reader's own and the `others`, and the fakes say
      `anotherReaderHasSet` and `anotherReaderHasPut`; no identifier and
      no test name says household or house, and the frontend's scenario
      tests of *Scenario titles* bear their new titles (D07, D10). No old
      name of *Names, frontend* is left in the frontend's sources, and
      `npm test` passes. Realises S1; un-skips nothing, the spec having
      no scenario test.

- [ ] T261 Frontend: the pages have English addresses.
      A bookshelf opens at `/bookshelves/:id`, an ouvrage of the catalogue
      at `/catalogue/editions/:id`, every link and navigation leading
      there; `/bibliotheques/:id` and `/catalogue/ouvrages/:id` are known
      no more, nothing redirects from them, and they show what any
      address Libris does not know shows today (D05). The scenario tests
      that open or read an address take the new one, their only change,
      and `npm test` passes. Realises S2; un-skips nothing, the spec
      having no scenario test.

- [ ] T262 Backend: a held edition says Edition, never Book.
      The add is `AddCopyToBookshelf` answering an `AddCopyResult` and sent
      a `NewEdition`, a held edition an `EditionResponse`, with the
      reader's view an `AnnotatedEditionResponse`, a page of the catalogue
      a `CataloguePage`, a series with its editions `SeriesWithEditions`;
      every other identifier and test name that says book says edition,
      `Bookshelf` and the kind `BOOK` kept (D02, D10). None of those rows
      of *Names, backend* is left, and `./gradlew check` passes. Realises
      S3 in part; un-skips nothing, the spec having no scenario test.

- [ ] T263 Backend: no name says household or house.
      Another reader's reading is a `ReaderReading`, read by
      `readerReadingsOf`, a tag the reader sees a `Tag`, read by
      `readersTagsOf`, and the reader role of the web a `ReaderRole`; no
      identifier and no test name says household or house, and the
      backend's scenario tests of *Scenario titles* bear their new titles
      (D07, D10). No old name of *Names, backend* is left, and
      `./gradlew check` passes. Realises S3; un-skips nothing, the spec
      having no scenario test.

- [ ] T264 Backend: Libris answers the contract `v1.0.0`.
      `ApiContractTest` pins `v1.0.0` (D04): its cases are the first red.
      The paths, the properties and the schemas the release renames are
      answered under their new names, a class that carries a schema
      bearing its name followed by `Response` or `Request`; no byte of an
      answer changes but the names, and every case is verified by
      Contracteer (D07). The scenario tests ask the new paths and read the
      new properties, their only change. Realises S4; un-skips nothing,
      the spec having no scenario test. Not deployed before T265.

- [ ] T265 Frontend: the frontend asks the contract `v1.0.0`.
      `vitest.global-setup.ts` pins `v1.0.0` (D04): the clients' tests
      against the mock are the first red. Each client asks the new paths
      and reads the new properties, its hand-written types bearing the
      schemas' new names, every mock response (D05, D07); a domain field
      the contract now names takes its name. Nothing on screen changes,
      and `npm test` passes. Realises S5; un-skips nothing, the spec
      having no scenario test. Deployed with T264.

*Done (Tophe, on staging, once T264 and T265 are deployed together, from
the phone): the home page, the catalogue and a search in it, the page of
an ouvrage at its new address, a bookshelf at its new address, a series;
an ISBN looked up and its copy added, a reading and a tag set on it, its
form saved. Each answers as before. An old address shows the page of an
address Libris does not know.*

## Done

- Phase 0 — Foundations, T001 to T012, done 2026-09-10 with `v0.1.3` on the
  Pixel: `/api/v1/me` deployed behind Authelia, the PWA installable, the
  expired session handled. Reviewed by Tophe on 2026-09-08.
- Phase 1 — Fast entry, T013 to T027, done 2026-09-16 with the build of T027
  (`68154ac`) on the Pixel: a manga and a BD scanned and both cards read, an
  ISBN-10 typed, a wrong ISBN's message, 9782380751673 filled by Open Library
  alone.
- Screen, T030, done 2026-09-17, `docs/DESIGN.md`: the tab bar of U03 every
  screen is reached from, redrawn on Tophe's review and checked on the
  Pixel.
- Update, T028 to T029, done 2026-09-18, `specs/update.md`: the banner of a
  waiting version, the reader's order to install it and the check while the
  app stays open, checked on the Pixel from the installed app.
- Kind, T031 to T032, done 2026-09-19, `specs/kind.md`: the kind read from
  the BnF record and answered on every lookup, the card in the words of its
  kind, checked on the Pixel from the installed app.
- Fast entry, the button beside the field, T042, done 2026-09-25,
  `specs/fast-entry.md`: the button *Chercher* on the field's line, the
  screen checked on the Pixel with its deploy.
- Bookshelf, T033 to T041, done 2026-09-29, `specs/bookshelf.md`: the
  default bookshelf created with the reader, the house's edition stored, the
  ouvrage added from the card and its copies read on it, checked on the Pixel
  from the installed app with the deploy of T049.
- Catalogue, T043 to T050, done 2026-10-07, `specs/catalogue.md`: the
  house's ouvrages listed in the order of a shelf, in pages of fifty ordered
  and paged by the database, the catalogue tab and its empty sentence,
  checked on the Pixel from the installed app.
- Web layer, T068, done 2026-10-03, `docs/ARCHITECTURE.md`: each response
  built by `from` on its companion, the controllers mapping nothing, the
  proxy's headers read by a class of their own; no behaviour changed.
- Covers, T051 to T071, done 2026-10-07, `specs/covers.md`: the lookup
  offers the sources' covers and the card shows the first that loads, its
  dots choosing another; the add keeps the chosen source; the worker fetches
  each awaited cover on its own, normalised, bounded to 5 000 pixels a side,
  a failed fetch waiting a day and one edition never stopping the run; the
  catalogue rows show the stored cover; checked on the Pixel from the
  installed app on staging.
- Order on the screen, T086 to T087, done 2026-10-12,
  `docs/ARCHITECTURE.md`: the card and a catalogue row sort their authors by
  first role then name and their bookshelves by name, in the reader's
  language; the backend promises no order for them (D11). Deployed on
  staging.
- Bookshelves, T072 to T090, done 2026-10-14, `specs/bookshelves.md`: a
  reader creates a bookshelf, an owner adds the readers Libris knows as
  owner or viewer, a member opens it and reads its members, a reader
  chooses the default their one-tap add fills; checked on the Pixel on
  staging, the second account's ouvrage typed, its origin having no camera.
- Creation audit, T091, done 2026-10-14, `docs/ARCHITECTURE.md`: a
  bookshelf records the reader who created it and when, a copy the reader
  who added it and when, set by the use cases from the `Clock`, in the
  database only; the rows already there filled by the migration. Deployed
  on staging.
- Series list, T092 to T099, done 2026-10-16, `specs/series-list.md`: the
  catalogue switches between its ouvrages and the series the reader's
  bookshelves hold, one row per series with the cover of its first edition
  and its count in tomes or albums, the kind every edition shares;
  checked on the Pixel from the installed app on staging.
- Icons, T100, done 2026-10-16, `docs/DESIGN.md`: every icon is Lucide's,
  from `@lucide/vue`, at the size and colour the hand-drawn one had, the
  hand-drawn files deleted; checked on the Pixel on staging.
- Series aggregate, T109 to T110, done 2026-10-18, `docs/ARCHITECTURE.md`:
  the bibliography holds the edition an ouvrage adds, `HoldEdition`, and
  the series is an aggregate there, `Series(id, name)`, found or inserted
  by its name; no behaviour changed. Deployed on staging.
- Series page, T101 to T108, done 2026-10-19, `specs/series-page.md`: a
  series of the series list opens on its page, the band of its lowest
  tome's cover, the owned tomes or albums in runs and the missing ones,
  its authors and publishers, the reader's editions with the gaps between
  them; no such series and Libris unavailable each say so alone; checked
  on the Pixel from the installed app on staging.
- Edition page, T111 to T115, done 2026-10-22, `specs/edition-page.md`:
  a row of the catalogue or of a series' page opens on its ouvrage's
  page, the card of an edition the house holds, its title the screen's
  heading, the reader's bookshelves holding a copy; no such ouvrage and
  Libris unavailable each say so alone; checked on staging.
- Summary, T116 to T118, done 2026-10-31, `specs/summary.md`: the card,
  on the lookup and on an ouvrage's page, shows the summary the BnF gives,
  one paragraph per line, folded after six lines under *Lire la suite*;
  the editions stored before it gained theirs at start; checked on the
  Pixel from the installed app on staging.
- Edition form, T119 to T129, done 2026-11-04, `specs/edition-form.md`:
  an ISBN the house lacks shows its card, whose pencil opens the form
  filled, and an ISBN no source knows opens it empty; the form marks
  each refused field, suggests the house's series and the languages, says
  *Existante* or *Nouvelle*, and adds the ouvrage as edited; checked on
  the Pixel from the installed app on staging.
- Remove a copy, T130 to T137, done 2026-11-07, `specs/remove-copy.md`:
  an owner removes one copy from a row of the card, on the ouvrage's page
  and on the lookup screen, through the row's trash and its question; the
  edition stays the house's, the last copy taking the page back where it
  came from; checked on the Pixel from the installed app on staging.
- Scan beep, T138 to T141, done 2026-11-08, `specs/scan-beep.md`: three
  quick taps on the lookup screen's title turn on a checkout's beep at
  each camera read, the same trick turning it off in silence, the phone
  keeping it as the trick left it; checked on the Pixel from the
  installed app on staging.
- Authors edit, T142 to T152, done 2026-11-09, `specs/authors-edit.md`:
  in the form of an ISBN the house lacks, the reader adds, removes and
  respells the authors and chooses each one's roles, the house's authors
  suggested with *Existant* or *Nouveau* and a name matched to the
  house's ignoring case, accents and end spaces, a row without a role or
  named twice refused; checked on the Pixel from the installed app on
  staging.
- Held edition edit, T153 to T163, done 2026-11-10,
  `specs/held-edition-edit.md`: a reader corrects an ouvrage the house
  holds, from its page with *Enregistrer* or from the card of a scan that
  finds none of their copies, in the add's form, the ISBN and the cover
  fixed; the card shows the edition as Libris stored it, a series or an
  author retyped in other capitals respelled for the house, a name no
  edition carries no longer suggested; checked on the Pixel from the
  installed app on staging.
- Search, T164 to T176, done 2026-11-12, `specs/search.md`: a box over
  the catalogue's ouvrages narrows it, as the reader pauses, to the
  editions whose title, subtitle, series or authors hold every word typed,
  ignoring case and accents, a word of digits also finding the tome it
  numbers, a whole ISBN with or without hyphens its edition; words that
  find nothing show the nearest under *Les plus proches :*, the cross
  empties the box, only the latest search counts, the search stays in the
  address, and no box sits over an empty catalogue; checked on the Pixel
  from the installed app on staging.
- Tidy, T177 to T191, done 2026-11-15, `agent/PROPOSED.md`: the entries
  Tophe promoted on 2026-11-14, five bugs then ten refactors; a lookup
  Libris does not answer no longer hangs, the form suggests the names of
  the latest lookup, a tome of digits alone is read from the BnF's record,
  the proxy's headers are read whole, an add out of the contract's bounds
  is refused; the refactors left behaviour as it was.
- Reading, T192 to T206, done 2026-12-02, `specs/reading.md`: a reader
  says where they are with an ouvrage, *À lire*, *En cours*, *Lu* or
  *Abandonné*, and gives it stars, from its page or from the card of an
  ISBN they hold; a tap on the state or the star held clears it; the card
  shows the household's readings; the home page lists *En cours* then
  *À lire*, three rows of it before *Voir tout*; a reading Libris does not
  answer says so; checked on the Pixel from the installed app on staging.
- Tidy, T207 to T211, done 2026-12-04, `agent/PROPOSED.md`: the entries
  Tophe promoted on 2026-12-02, one bug then four refactors; the card of
  an ISBN whose readings Libris does not answer says so; the refactors
  left behaviour as it was.
- Tags, T212 to T229, done 2026-12-12, `specs/tags.md`: a reader puts
  tags on an ouvrage, from its page or from the card of an ISBN they hold,
  typed or tapped among the names the household already uses, ten at
  most, and removes their own; the card shows the household's tags; a tag
  tapped narrows the catalogue to the ouvrages that carry it, and the
  search finds an ouvrage by a tag's name; a tag Libris does not answer
  says so; checked on the Pixel from the installed app on staging.
- Tidy, T230 to T236, done 2026-12-12, `agent/PROPOSED.md`: the entries
  Tophe promoted on 2026-12-12, one missing case then six refactors; the
  cross of a tag's catalogue is asserted at 22; the refactors left
  behaviour as it was.
- Home page, T237 to T243, done 2026-12-14, `specs/home.md`: the home
  page shows the ten ouvrages last added to the reader's bookshelves,
  whoever added them, and the reading lists as strips of covers; under a
  cover a manga of a series reads as its series and number, a long name
  cut and the number kept, every other ouvrage as its title; the latest
  ouvrages Libris does not answer say so; checked on the Pixel from the
  installed app on staging.
- Tidy, T244 to T245, done 2026-12-14, `agent/PROPOSED.md`: the entries
  Tophe promoted on 2026-12-14, two refactors of the frontend; the
  refactors left behaviour as it was.
- Lookup page, T246 to T249, done 2026-12-21, `specs/lookup-page.md`:
  the page *Ajouter* is one line, the field with its magnifier and the
  scan square beside it; the keyboard's key starts the search, the square
  opens and closes the camera in the card's place; a lookup Libris does
  not answer says so, nothing starts while a lookup or an add runs, and a
  refused camera says why on a tap; checked on the Pixel from the
  installed app on staging.
- Card answers, T250 to T254, done 2026-12-21, `specs/card-answers.md`:
  the lookup of an ISBN and the add answer, with the copies, the reader's
  reading, the household's readings and the tags, so the card shows an
  ouvrage whole from one answer and asks nothing more; an ouvrage with no
  copy on the reader's bookshelves answers none of them; checked on the
  Pixel from the installed app on staging.
- Tidy, T255, done 2026-12-21, `agent/PROPOSED.md`: the entry Tophe
  promoted on 2026-12-21, one refactor of the backend; the lookup of an
  ISBN finds the reader's copies by the library's shared read; the
  refactor left behaviour as it was.
- Tidy, T256, done 2026-12-21, `agent/PROPOSED.md`: the entry Tophe
  promoted on 2026-12-21, one refactor of the backend; the reads of the
  reader's copies and bookshelves sit in the library's application, shared
  by the lookup, the add, the ouvrage's page, a reading and the tags, so
  the lookup and the catalogue no longer import each other; the refactor
  left behaviour as it was.

## Questions for the human

- **Rename, `Membership` and `ReaderBookshelf`**: *Names, frontend* turns
  the frontend's `Membership`, a bookshelf nested with the reader's role
  on it, into `ReaderBookshelf`, a name the frontend already gives the
  contract's flat `ReaderBookshelf` a copy carries. T257 reads it as one
  type, the contract's flat one, the bookshelves' list taking that shape;
  if two types were meant, say which keeps the name before T257 runs.
- **Rename, the architecture's examples**: D02 names `web.catalogue` for
  `/api/v1/books`, and D10 `AddBookToBookshelf`, `BookResponse.from`,
  `NewBookRequest.validate` and `useAddBookToBookshelf`; after T259,
  T262 and T264 they name code that no longer exists. Each of those
  tasks proposes the new wording in its pull request; the document is
  yours to change.
- **Photo scan, not planned**: `specs/photo-scan.md` is still `draft`;
  its *Open* still waits on the card answers, done since 2026-12-21; its
  *Contract* names no release of `camory/libris-api`, which by the
  rename's *Why* comes after `v1.0.0` and on its names; and its scenario
  tests are not committed, so no task has one to un-skip. It is planned
  once *Open* is empty, the release named and the tests committed
  skipped.
- **No spec yet**, so nothing is planned for them: the *Still to spec*
  lines of PRD §4. Seen while specifying and in no PRD line yet: changing
  an edition's cover, a link from the edition page to its series,
  changing a member's role, renaming a series, the camera opening again
  after an add.
