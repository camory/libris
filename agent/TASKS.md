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

## Series by kind — specs/series-by-kind.md

Contract: release `v1.4.0` of `camory/libris-api`, after `v1.3.0`:
`sharesName` on a series, its `kind` never null, and the names of the
series with their kinds. The backend pin moves in T349, the frontend's in
T353; no other task touches the contract, and on this feature branch the
two sides do not wait for each other (D04). T349 is the backend's walking
skeleton: it answers `sharesName` false for every series until T352. A
test called a guard passes before its task.

- [ ] T349 Backend: the names of the series with their kinds.
      `ApiContractTest` pins `v1.4.0` (D04). The bibliography answers each
      name of a series some held edition carries, once, with the kinds of
      the editions that carry it, whatever the series they are in; a name
      no edition carries is not answered. Every series answers
      `sharesName`, false until T352. Realises S9 the names; un-skips S9's
      backend test and S5's of a name not shared.

- [ ] T350 Backend: one series per name and kind.
      Precondition (human): D12 says a name and a kind keep two series
      apart. The bibliography matches a series by both, on an add and on a
      save. The migration splits each mixed series: the kind with the most
      editions keeps the id, on a tie the first of livre, BD, manga, so a
      series no edition carries is a livre, its spelling kept. Each series
      answers its `kind`, never null, its count and its cover; the names
      alone still answer a name once. Realises S1, S2, S4, S10; un-skips
      the backend tests of S1, S2 and S4.

- [ ] T351 Backend: a name spelled one way whatever the kind.
      An add under a kind the house lacks creates the series under the
      spelling the house holds. A save that names the edition's own series
      in other capitals, other accents or with spaces at the ends respells
      every series of that name, also when it changes the kind; any other
      name the house holds keeps its spelling (D12). Realises S3; un-skips
      its two backend tests.

- [ ] T352 Backend: a series says whether its name is shared.
      The library answers `sharesName` true when the reader's catalogue,
      every bookshelf they belong to, holds the name under another kind,
      on the list and on the page of a series. The `bookshelf` asked never
      changes it, nor does an edition out of the reader's sight. The page
      answers the editions of its series alone. Realises S5, S8; un-skips
      the backend tests of S5 shared, S5 shared and filtered, and S8.

- [ ] T353 Frontend: the series of one name listed by kind.
      `vitest.global-setup.ts` pins `v1.4.0` (D04). The series are listed
      by name as before, those of one name as livre, BD, then manga, by a
      unit test of the order. A series always has a kind: the words for
      none go, and with them the mixed case in the tests of series-list
      S2, which the spec ends. Realises S4, S7; un-skips S4's frontend
      test.

- [ ] T354 Frontend: the kind on the row of a shared name.
      `sharesName` is read from every series Libris answers, over the mock
      (D04, D05). The row of a series that shares its name reads *Manga · 3
      tomes*, *Livre · 3 tomes* or *BD · 6 albums* under its name, the
      whole line in `muted`; any other row reads its count alone, as today.
      Realises S6 the list; un-skips that frontend test.

- [ ] T355 Frontend: the kind in the hint of a series' page.
      The hint of a series that shares its name reads *Manga · 3 tomes dans
      vos bibliothèques.*, any other its count alone; the title and the
      band's *Couverture de* keep the name alone. The gaps and the missing
      tomes are read over the editions of the page. Realises S6 the page,
      S8; un-skips S6's two frontend tests of the page, the one of a name
      alone a guard, and S8's two cases, guards.

- [ ] T356 Frontend: the series field read with the kind of the form.
      The form, on the lookup and on an ouvrage's page, asks Libris for the
      names with their kinds, over the mock (D04), in place of the names
      alone. Every name is suggested once, whatever its kinds. *Existante*
      when the house holds the name under the form's kind, *Nouvelle*
      otherwise, read again when the kind changes; neither when the names
      fail. The scenario tests of edition-form S7 and S8 stay as written.
      Realises S9; un-skips its four frontend tests, two of them guards.

*Done (Tophe, on the phone, on staging): the walk of the spec's* Done:
*the series list with* Les Carnets de l'apothicaire *twice,* Livre · 3
tomes *and* Manga · 3 tomes, *each row with its cover and its own page; an
album of* Les Aventures de Tintin *kept as a livre, saved as a BD, leaving
one row for the other, and one row left, its count alone, once the last
has moved; a new livre named as a manga the house holds, suggested and
reading* Nouvelle. *With it, the three mixed series of S10 split as the
spec says,* Les Carnets *keeping its address for the livres.*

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

- Wish list, T306 to T332, T334 and T348, done 2027-01-01,
  `specs/wish-list.md`: a reader wishes an ouvrage from the lookup's card,
  from the form or from the ouvrage's page, and takes the wish back; the
  wishes' page, a fourth tab, lists the wishes of the readers who share a
  bookshelf, the latest first, one reader's alone when chosen; the add
  names the default bookshelf and ends its reader's wish; once a wish or an
  add has made Libris hold an edition, the lookup's card goes by its id;
  contract `v1.2.0` on both sides; checked on staging.

- Bookshelf filter, T335 to T347, done 2027-01-02,
  `specs/bookshelf-filter.md`: a reader of several bookshelves narrows the
  catalogue and the series to one of them, from a selector over the
  switch; the words searched, the tag and the pages narrow with it, the
  choice is kept in the address and follows the reader across the switch;
  a series is counted and covered on the bookshelf; the sentences of
  nothing found name it; a bookshelf that is not the reader's answers
  nothing; contract `v1.3.0` on both sides; checked on staging.

## Questions for the human

- **No spec yet**, so nothing is planned for them: the *Still to spec*
  lines of PRD §4. Seen while specifying and in no PRD line yet: changing
  an edition's cover, a link from the edition page to its series,
  changing a member's role, renaming a series, the camera opening again
  after an add.
- **D12 before T350** (`specs/series-by-kind.md`): `docs/ARCHITECTURE.md`
  D12 still says that no two series share a name, and that a respelling
  reaches the edition's own series alone. Will you write the amendment the
  spec announces, with PRD §3 and *Series* in `docs/GLOSSARY.md`? T350
  waits for D12.
- **Two adds at the same moment** (S3): two readers add the same new name
  at once, under two kinds and in two spellings. Must Libris still keep one
  spelling? An index on the name and the kind does not see it. T351 does
  not guard against it; the next respelling of the name would put it right.
