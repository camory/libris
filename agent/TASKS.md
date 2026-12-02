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

## Reading — specs/reading.md

Contract: release `v0.20.0` of `camory/libris-api`, after `v0.19.0`: the
set of the reader's reading of an edition and the list of their readings
of one state are added, and the ouvrage answers `BookWithReadings` in
place of `Book`, the reader's reading and the household's. Operations and
response fields are added, so the backend goes first: its pin moves in
T192 with the thinnest answer, then T193 keeps a reading, T194 forgets
one, T195 answers the household's, T196 lists the current readings and
T197 keeps them out of the lists while the ouvrage is out of the
catalogue. The frontend pin moves in T198, once T197 is deployed: the
state on the ouvrage's page, then the stars, the clearing, the
household's lines, the failure, the card of an ISBN and the home page.
No other task touches the contract (D04). A reading is the library's,
one per reader and edition, referring to the edition by its id (PRD §3,
D02, D12).

- [x] T192 Backend: readings on `v0.20.0`, the thinnest answer.
      Precondition (human): the backend tests of the reading scenarios,
      skipped, one per scenario or case, bearing its exact title (D07).
      `ApiContractTest` pins `v0.20.0`, the backend's one bump (D04). The
      ouvrage answers no reading of the reader's and none of the
      household's; the set is served by a use case answering, for now,
      no such ouvrage whatever the edition, the list by one answering
      none (D02, D11). A rating outside 1 to 5 or a state Libris does not
      know is refused `400` `/problems/validation` naming the field
      (D11); Contracteer verifies every case of the three operations
      (D07). A scenario of another spec comparing the ouvrage whole gains
      the two fields, declared in the PR (D07).
      Walking skeleton; realises S4; un-skips its backend tests, both cases.

- [x] T193 Backend: a reader sets their reading.
      A reader sets their reading of an ouvrage of their catalogue: a
      state among `TO_READ`, `READING`, `FINISHED`, `ABANDONED` and a
      rating from 1 to 5 whole stars, each optional, the body holding the
      whole reading; Libris answers it, and answers it as the reader's
      with the ouvrage from then on (PRD §3). One reading per reader and
      edition, whichever copy, stored as text values (D11, D12); an
      edition no copy of which sits on a bookshelf of the reader's stays
      not found (S4). A refused reading leaves the one stored as it was.
      Realises S1, S3; un-skips their backend tests, S3's two cases.

- [x] T194 Backend: a reader clears their reading.
      A set holding no state and no rating forgets the reader's reading
      and answers `204`: the ouvrage is then answered with no reading of
      theirs, and a reading with neither is never stored (PRD §3, D12).
      A set clearing one of the two keeps the other, as in T193.
      Realises S2; un-skips its backend test.

- [x] T195 Backend: the household's readings on an ouvrage.
      The ouvrage answers, beside the reader's own, the readings of every
      other reader of it, each with its reader's id and display name, in
      no promised order (D11); the reader's own is never among them. The
      viewer's catalogue decides: another reader's reading shows even
      when the ouvrage has left that reader's catalogue (PRD §3). A read
      across the readings and the readers, each through its own
      repository (D12). Realises S5; un-skips its backend test.

- [x] T196 Backend: the reader's current readings.
      The reader's list of a state answers the ouvrages whose reading has
      that state, each as the catalogue's `Book`, the last state set
      first, whole, with no limit (D11); only a change of state moves an
      ouvrage up, a rating does not. When a state is set is the reading's,
      from the `Clock`, set by the use case (D11). Proven on a fixed
      clock. Realises S7; un-skips its backend test.

- [x] T197 Backend: a reading kept out of the catalogue.
      An ouvrage none of whose copies sits on a bookshelf the reader
      belongs to leaves their lists, while their reading of it stays:
      removing its last copy deletes no reading, and once a copy of it is
      added again the ouvrage answers the reading as it was (PRD §3, D11:
      an edition is never deleted). Realises S6; un-skips its backend
      test.

- [x] T198 Frontend: the state of a reading on `v0.20.0`.
      Precondition (human): T197 deployed (D04), and the frontend tests of
      the reading scenarios, skipped, one per scenario or case, bearing
      its exact title (D07). `vitest.global-setup.ts` pins `v0.20.0`, the
      frontend's one bump; the ouvrage's client reads the readings and the
      set's and the list's clients answer every response the mock
      declares (D05, D07). The ouvrage's card shows, under the
      bookshelves' rows, the four chips *À lire*, *En cours*, *Lu*,
      *Abandonné* (U04): a tap sends the whole reading, a spinner in the
      chip and no chip answering until Libris does, then the chosen one
      pressed; the summary moves above the publisher's fields on the card
      of an ouvrage and of an ISBN (U06). Walking skeleton; realises S1,
      the state; un-skips that frontend test.

- [x] T199 Frontend: the stars of a reading.
      Under the chips, five stars named *Note : 1 étoile* to *Note : 5
      étoiles*, filled up to the rating (U04, U07): a tap sends the whole
      reading, the state as it stands, a spinner in the star's place and
      neither stars nor chips answering until Libris does. Realises S1,
      the stars; un-skips that frontend test.

- [x] T200 Frontend: a reader clears their reading.
      A tap on the pressed chip clears the state, a tap on the star of the
      shown rating clears the rating, each saved on its own as in T198;
      the save that leaves neither is answered with no reading, and the
      card then shows no chip pressed and five empty stars. Realises S2;
      un-skips its two frontend tests, the state and the stars.

- [x] T201 Frontend: the household's readings on the card.
      Under the stars, one line per other reader with a reading: their
      name, then their state and their stars, each when it has one, the
      stars read only at 16 (U04), the lines in the order of the names
      ignoring case and accents (D11); no line for a reader without a
      reading. An edit's answer, which carries no reading, leaves the
      reading and the lines as shown. Realises S5; un-skips its two
      frontend tests.

- [x] T202 Frontend: a reading Libris does not answer.
      A state or stars Libris does not answer, or refuses, say *Erreur
      lors de l'enregistrement, veuillez réessayer plus tard.* under the
      stars, above the household's lines, the reading shown as it was
      (U05). Realises S9, choosing a state and choosing the stars;
      un-skips those two frontend tests.

- [x] T203 Frontend: a reading set from the card of an ISBN.
      The card of an ISBN carries the chips, the stars and the household's
      lines as the ouvrage's page does, set, cleared and failing as there,
      once it shows a copy of the reader's catalogue, one already there or
      the one just added, asking Libris for the ouvrage's readings; the
      card of an ISBN with no such copy carries none of them (U06).
      Realises S8; un-skips its three frontend tests.

- [ ] T204 Frontend: the current readings on the home page.
      Between the header and *Mes bibliothèques*, the block *En cours*
      then the block *À lire*, each with its label and one catalogue row
      per ouvrage in Libris's order, a row opening the ouvrage's page
      (U03); a block with no ouvrage is not shown, and with neither the
      home page is as today. Realises S7, both blocks, the block *À lire*
      alone and a row opening the ouvrage's page; un-skips those three
      frontend tests.

- [ ] T205 Frontend: *Voir tout* on the home page.
      *À lire* shows its first three rows, then the text button *Voir
      tout* under them, its word on the label's left edge (U04): a tap
      shows every row and the button goes, for as long as the reader
      stays on the home page. Realises S7, five ouvrages *À lire*;
      un-skips that frontend test.

- [ ] T206 Frontend: the home page's readings unavailable.
      Readings Libris does not answer say *Erreur lors du chargement,
      veuillez réessayer plus tard.* in the place of the two blocks, above
      *Mes bibliothèques*, which shows as it does without them (U05).
      Realises S9, the home page's readings; un-skips that frontend test.

*Done (Tophe, on the Pixel, from the installed app on staging): scan a
book the house lacks, add it, and on its card choose À lire; go home and
read it under À lire. Open One Piece tome 1, choose En cours and give four
stars; go home and read it under En cours. On the second account of the
family, open the same ouvrage and read the first account's reading under
the stars; choose À lire and read it on the home page. Back on the first
account, choose Lu: the ouvrage leaves En cours. Then tap Lu again and the
fourth star: the card shows no reading.*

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

## Questions for the human

- **The scenario tests of reading are not on `main`.** The spec came with
  its contract `v0.20.0` but without its skipped scenario tests (D07), so
  T192 and T198 open on them as a *Precondition (human)*. The plan splits
  the frontend cases of S1 (T198, T199), S7 (T204, T205) and S9 (T202,
  T206) over two tasks each: those cases need a test each, not one
  parameterized run. Every other scenario is un-skipped whole by one task.
- **Tags, `specs/tags.md`, is not planned**: its status says not before
  its contract `v0.21.0` is released, and `camory/libris-api` has no such
  release yet.
- **No spec yet**, so nothing is planned for them: the *Still to spec*
  lines of PRD §4. Seen while specifying and in no PRD line yet: changing
  an edition's cover, adding an ouvrage with no ISBN, a link from the
  edition page to its series, changing a member's role, renaming a series.
- **A refusal the bookshelves screens never provoke.** The spec says what
  each form shows when Libris does not answer (S9), and the taken name
  (S3), not what it shows when Libris refuses otherwise: a blank name the
  screen never sends, an add of a member answered `400`, `404` or `409`, a
  default answered `400` or `404`, all reachable only by a race with
  another reader. T081, T088 and T084 read such a refusal as no answer and
  show their S9 sentence; say if one should read otherwise. T135 reads
  the removal's `400`, which the screen never provokes, the same way.
