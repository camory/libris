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

## Bookshelf filter — specs/bookshelf-filter.md

Contract: release `v1.3.0` of `camory/libris-api`, after the wish list's
`v1.2.0`: the optional query parameter `bookshelf` on the catalogue and on
the series, and no other change. It only adds, so on this feature branch
the two sides do not wait for each other and are deployed together (D04).
The backend pin moves in T335, the frontend's in T339; no other task
touches the contract. The backend's verifier covers every operation of the
release it pins, the wish list's included, so T335 waits for that phase to
be in this branch. T335 is the backend's walking skeleton: until T336 and
T337, the words, the tag and the series are answered as without
`bookshelf`. T339 is the frontend's: its choice narrows nothing until T340,
and it writes in U04 of `docs/DESIGN.md` what the wish list's list of one
choice does not say yet. A test called a guard passes before its task.

- [ ] T335 Backend: the catalogue narrowed to a bookshelf.
      Precondition (human): the wish list is in this branch.
      `ApiContractTest` pins `v1.3.0` (D04). The library answers the
      editions with a copy on `bookshelf`, in the catalogue's order and
      pages (D11), each with its copies on every bookshelf of the reader;
      an empty page for an id that is not a bookshelf of theirs. Both
      operations refuse with `400` a value that is not an id. Realises S1,
      S4 the catalogue; un-skips S1's three backend tests, S4's first two.

- [ ] T336 Backend: the search within a bookshelf.
      With `q`, the library answers the editions of the bookshelf the words
      or the ISBN find; the nearest matches are looked for there alone, and
      only when the words find nothing there, whatever the rest of the
      catalogue holds. `tag` and `after` narrow together with them (D11).
      Realises S2; un-skips its backend test.

- [ ] T337 Backend: the series of a bookshelf.
      The library answers the series with an edition on `bookshelf` and no
      other, `editionCount` and `kind` read over its editions there; none
      for an id that names no bookshelf or one the reader does not belong
      to. The page of a series still shows every tome of the catalogue.
      Realises S3, S4 the series; un-skips S3's backend tests of the series
      left out and of the kind, and S4's two on the series.

- [ ] T338 Backend: the cover of a series on its bookshelf.
      `coverUrl` is the cover of the first of the series' editions on the
      bookshelf, as a shelf reads (series-list S3), whatever tome comes
      first in the whole catalogue; without `bookshelf`, and on the page of
      a series, it is the one of today. Realises S3 the count and the
      cover; un-skips that backend test.

- [ ] T339 Frontend: the selector lists the reader's bookshelves.
      `vitest.global-setup.ts` pins `v1.3.0` (D04). Over the ouvrages'
      switch, a list of one choice named *Bibliothèque* (U04) offers every
      bookshelf, the choice made, then the default, then the others by
      name, ignoring case and accents; none for a reader of one bookshelf,
      while the bookshelves come, or among a tag. The header reads *Les
      ouvrages de vos bibliothèques.* on both sides. Realises S5; un-skips
      its frontend tests of the order and of one bookshelf, a guard.

- [ ] T340 Frontend: the ouvrages of the bookshelf chosen.
      A choice asks Libris for the ouvrages of that bookshelf, the next
      pages too, over the mock (D04, D05); *Toutes les bibliothèques* asks
      for the whole catalogue again. The rows shown stay, with no skeleton,
      until the answer replaces them, and a late answer to an earlier
      choice changes nothing. A row still names every bookshelf. Libris not
      answering reads as the catalogue's own (U05). Realises S1, S5 the
      rows staying; un-skips S1's frontend tests of a bookshelf chosen and
      of every bookshelf chosen again, and S5's of the rows staying.

- [ ] T341 Frontend: the address keeps the bookshelf.
      A choice writes `?bibliotheque=` in place of the address shown,
      beside the words when there are some, and nothing for every
      bookshelf. An address with a bookshelf of the reader opens narrowed
      to it, once the bookshelves have arrived; an id that is not theirs,
      or bookshelves not answered, gives the whole catalogue, and Libris is
      never asked with that id. The *Catalogue* tab opens every bookshelf.
      Realises S6, S5 the bookshelves not answered; un-skips S6's four
      frontend tests and that one of S5, a guard that passes before.

- [ ] T342 Frontend: a bookshelf with no copy.
      In the rows' place, the empty state reads *Les ouvrages de Bureau
      apparaîtront ici.*, the bookshelf's name in it, under the selector,
      the switch and the search box, which all stay; a reader with no
      ouvrage at all reads today's sentence. The empty state paragraph of
      U05 in `docs/DESIGN.md` gains the sentence. Realises S1 a bookshelf
      with no copy; un-skips that frontend test.

- [ ] T343 Frontend: the words searched in the bookshelf.
      Words typed with a bookshelf chosen are searched there, their next
      pages too, over the mock (D04), and the address carries both; an
      address with both opens on the words searched there. The box emptied
      shows the ouvrages of the bookshelf. Realises S2; un-skips its
      frontend test of words typed with a bookshelf chosen.

- [ ] T344 Frontend: the search's sentence names the bookshelf.
      Words that find nothing on the bookshelf read *Aucun ouvrage ne
      correspond à « prince » dans Salon.*, over the nearest matches too;
      with every bookshelf chosen, the sentence is the search's own.
      Choosing another bookshelf keeps the words in the box and searches
      them there. The no match paragraph of U05 in `docs/DESIGN.md` gains
      the sentence. Realises S2 the sentence, another bookshelf chosen;
      un-skips those two frontend tests.

- [ ] T345 Frontend: the series narrowed to a bookshelf.
      The selector stands on the series as on the ouvrages, its choice in
      the address beside the box's words, and Libris is asked for the
      series of the bookshelf, over the mock (D04); the rows shown stay
      until the answer. An id that is not theirs reads as none, as in T341.
      A bookshelf with no series reads *Les séries de Bureau apparaîtront
      ici.*, the box staying (U05, which gains the sentence). Realises S3 a
      bookshelf with no series; un-skips that frontend test.

- [ ] T346 Frontend: the switch keeps the bookshelf.
      From the ouvrages to the series and back, the switch leads to the
      bookshelf chosen, and still leaves the words behind (series-search
      S5). Each series reads the count and the cover Libris answers for the
      bookshelf; a row leads to the series' page, every tome in it.
      Realises S3; un-skips its frontend test of the switch.

- [ ] T347 Frontend: words that find no series of the bookshelf.
      The series' box narrows the rows of the bookshelf; words that find
      none read *Aucune série ne correspond à « gaston » dans Salon.* (U05,
      which gains the sentence), and the box's own sentence with every
      bookshelf chosen. Realises S3 words that find none; un-skips that
      frontend test.

*Done (Tophe, on the Pixel, from the installed app on staging, as a reader
of two bookshelves): the walk of the spec's* Done: *every bookshelf shown
as the choice; one chosen, its ouvrages alone, one still naming the other
bookshelf; a title of the other bookshelf searched, and the sentence naming
the one chosen; the series counted on the bookshelf, one opened with every
tome, and the phone's button back to them; the* Catalogue *tab back to the
whole catalogue. As a reader of one bookshelf, no selector.*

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
- Rename, T257 to T267, done 2026-12-23, `specs/rename.md`: the contract
  `v1.0.0`, the backend and the frontend say the glossary's words, an
  edition, a copy, a reader, never book or household in a name; a
  bookshelf's page and an edition's page have English addresses, and an
  old one is an address Libris does not know; nothing else on screen
  changed; checked from the phone on staging, both sides deployed together.
- Tidy, T268, done 2026-12-23, `agent/PROPOSED.md`: the entry Tophe
  promoted on 2026-12-23, one refactor of the backend's tests; the three
  titles that said ouvrage say edition; the refactor left behaviour as it
  was.
- Row title, T269, done 2026-12-23, `specs/row-title.md`: in the
  catalogue, its search results and a series' page, the row of an edition
  titled as its series says the subtitle where the title stood, and the
  title when it has no subtitle; every other row reads as before; checked
  from the phone on staging.

- Series search, T288 to T293, done 2026-12-27, `specs/series-search.md`:
  a box over the series of the catalogue narrows them by the words of
  their names as the reader types, says when none is found and keeps its
  words in the address; the series search and the form's suggestions read
  *ø*, *ł*, *œ* and *æ* through one fold; checked from the phone on
  staging.

- Tidy, T294, done 2026-12-27, `agent/PROPOSED.md`: the entry Tophe
  promoted on 2026-12-27, one refactor of the frontend's tests; the
  series view's tests read the no-match sentence and open on the series'
  address through one helper each; the refactor left behaviour as it was.

- Tidy, T295, done 2026-12-27, `agent/PROPOSED.md`: the entry Tophe
  promoted on 2026-12-27 after T294, one refactor of the frontend's
  tests; the catalogue view's tests read the no-match sentence and open
  on the catalogue's address through one helper each, the sentence read
  with its non-breaking spaces in every case.

- Photo scan, T270 to T287, done 2026-12-27, `specs/photo-scan.md`: on a
  Libris given the photo scan's key, a reader photographs a book, one to
  four photos, and gets its form filled from what the photo scan service
  read, put right by rule; a read ISBN Libris holds gives its card, an
  edition without ISBN is added, and a photo scan that fails says why and
  keeps the photos; on contract `v1.1.0`; checked from the phone on
  staging.

- Tidy, T296 to T298, done 2026-12-27, `agent/PROPOSED.md`: the three
  entries Tophe promoted on 2026-12-27 after the photo scan; a failed
  lookup's sentence leaves when the camera opens and comes back when it
  closes; the held edition under an ISBN is read once for the lookup and
  the photo scan; an edition's language is a value of the bibliography's
  domain, a stored language of another shape emptied; the two refactors
  left behaviour as it was.

- Bookshop cover, T299 to T302, done 2026-12-30,
  `specs/bookshop-cover.md`: the cover worker asks leslibraires.fr second,
  after inventaire.io, for the cover the first source lacks; a page that
  gives no cover sends it on to Open Library; two pages are asked five
  seconds apart, and a page the site refuses with a 503 is asked again,
  five times in all at most; backend only, no contract release; checked
  on staging.

- Tidy, T303 to T305, done 2026-12-30, `agent/PROPOSED.md`: the three
  entries Tophe promoted on 2026-12-27 and 2026-12-28; the wait between two
  pages of leslibraires.fr never exceeds five seconds, a clock set back
  included; a source's failure logs a warning, each refused ask of a page
  and an error status that throws nothing included, and each cover stored
  logs its source; an edition's series entry is read in one place, a
  refactor that left behaviour as it was.

## Questions for the human

- **Bookshelf filter, the wish list first** (T335). `v1.3.0` carries the
  wish list's operations and required fields, and the backend's verifier
  checks the whole release: pinned on this branch as it stands, 19 of its
  cases fail on the wish list alone. T335 states the wish list in this
  branch as its precondition. Do you merge it here, through `main`, before
  this phase starts?
- **Bookshelf filter, where the selector stands** (T339). The spec's *Done*
  reads *Toutes les bibliothèques* under the switch; its *Screen* section
  and the mockups put the selector over it. T339 follows the mockups. Is
  *Done* the one to correct?
- **No spec yet**, so nothing is planned for them: the *Still to spec*
  lines of PRD §4. Seen while specifying and in no PRD line yet: changing
  an edition's cover, a link from the edition page to its series,
  changing a member's role, renaming a series, the camera opening again
  after an add.
