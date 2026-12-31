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

## Wish list — specs/wish-list.md

Contract: release `v1.2.0` of `camory/libris-api`, after `v1.1.0`: five
operations are added, the readers' view gains `myWish` and `wishes`, and
the ouvrage's page answers more often. Every change adds, so on this
feature branch the two sides do not wait for each other and are deployed
together (D04). The backend pin moves in T306 with the thinnest answer,
then each task adds a wish, a view, a page or an add. The frontend pin
moves in T316: the card's line, the square, the wishes' page, then the
two buttons together. No other task touches the contract (D04). S18 and
the words since when are proven by unit tests, as the spec says, so T321
and T322 write them beside the scenario they un-skip. S9's sharing that
ends has no test yet: Libris has no way to end one (PRD §4.3). S20
joined the spec on 2026-12-31: T348 takes it, once T332 has brought the
add by the edition's id.

- [x] T306 Backend: a wish for a held edition on `v1.2.0`, the thinnest answer.
      `ApiContractTest` pins `v1.2.0` (D04). The library keeps a wish, its
      reader, its edition and the instant it was made, one per reader and
      edition (D02, D11, D12): a held edition is wished by its id, not
      found when Libris holds none, and the wishes' page answers the
      reader's own. Every case of the contract is verified (D07); until
      their tasks a take-back ends nothing, the add by the id finds no
      edition, one sent whole is held with no wish, the view names nobody.
      Walking skeleton; realises S1; un-skips its backend test.

- [x] T307 Backend: an edition sent whole is wished.
      The bibliography holds the edition as the add writes it, its cover
      the one chosen, and refuses it as the add does; it gets no copy,
      and the library makes the wish (D02, D12). The lookup and the photo
      scan answer `myWish`, with or without a copy, never with a null
      `id`. Wishing again, by either way, keeps the first instant.
      Realises S2 with an ISBN, S3; un-skips those two backend tests.

- [x] T308 Backend: the ouvrage's page opens through the reader's own wish.
      An edition the reader wishes and has no copy of is answered with
      `myWish`, no copy, no reading and no tag; with neither, not found
      as today (D12). Setting a reading or a tag still asks for a copy.
      Realises S10 the reader's wish, S2 without ISBN; un-skips those two
      backend tests.

- [x] T309 Backend: a reader takes their wish back.
      The reader's own wish goes, another reader's stays, and the edition
      stays held; the answer is the same with no wish there (D11). The
      wish is gone from the wishes' page and from the lookup. Realises
      S4; un-skips its backend test.

- [x] T310 Backend: the readers' view names the others who wish.
      `wishes` carries the wish, with its reader, of every other reader
      who belongs to a bookshelf the reader belongs to, whatever their
      membership role, and nobody else's (PRD §3, D12). It comes wherever
      the view does: the lookup, the photo scan, the page and the add.
      Realises S8 with a copy; un-skips that backend test.

- [x] T311 Backend: the ouvrage's page opens through the wish of a reader who shares.
      With no copy and no wish of the reader's, the edition is answered,
      with no copy, no reading and no tag, when a reader who shares with
      them wishes it, and is not found when only others do (D12).
      Realises S8 without a copy, S10 the wish of a reader who shares and
      of one who does not; un-skips those three backend tests, the last a
      guard, green from the start.

- [x] T312 Backend: the wishes' page answers the readers who share, and their wishes.
      `readers` lists the other readers who share a bookshelf with the
      reader, in no promised order, one with no wish included, and
      `editions` holds what they wish beside the reader's own; a reader
      who shares nothing is named nowhere (D11, D12). Realises S9, S12; un-skips their two
      backend tests.

- [x] T313 Backend: every wished edition once, the latest wish first.
      An edition wished by several is answered once, with every wish the
      reader may see, their own among them, the latest first; the
      editions stand by their latest wish (D11). Each comes with its
      copies on the reader's bookshelves alone, none when they have none.
      Realises S11, S13; un-skips their two backend tests.

- [x] T314 Backend: an add ends its reader's wish.
      Adding a copy, on the default bookshelf or on another the reader
      owns, removes that reader's wish for the edition in the same
      transaction (D12), and the add answers `myWish` null; the others'
      wishes stay. Realises S6 the default bookshelf, another bookshelf,
      a copy added by another reader; un-skips those three backend tests,
      the last a guard, green from the start.

- [x] T315 Backend: a copy is added by the edition's id.
      A held edition, with or without ISBN, gets a copy on a bookshelf
      the reader owns, nothing of the edition sent and no second edition
      held; the reader's wish goes with it, and the answer is the add's.
      Not found for a bookshelf the reader does not own and for an
      edition Libris does not hold (D11). Realises S7, S6 by the
      edition's id; un-skips those two backend tests.

- [x] T316 Frontend: the card names who wishes, on `v1.2.0`.
      `vitest.global-setup.ts` pins `v1.2.0` (D04). The lookup and the
      photo scan give the reader's wish and the others', read over the
      mock (D05). The card says it in one line under its bookshelf rows,
      the gift before the words, in `accent` when the reader is among
      them; the others by name, ignoring case and accents, the reader
      last, and no line for nobody (U06, U07, U08). Walking skeleton;
      realises S8; un-skips its six frontend tests.

- [x] T317 Frontend: a wish from the lookup's card.
      The square stands at the right of the add, on its line, docked
      above the tab bar (U03, U04), under the card of an ouvrage the
      reader has no copy of; with a copy it comes with its question, in
      T328. A tap sends the edition whole, as the add does; the card then
      stands for the edition stored, the square as wished, its line
      saying so, and asks nothing more. A spinner takes the glyph's place
      meanwhile. Realises S1 from the card, S2 from the card; un-skips
      those two frontend tests.

- [x] T318 Frontend: a wish taken back from the lookup's card.
      A tap on the square as wished takes the wish back by the edition's
      id, with no question; the square shows as before a wish and the
      card names the others alone (U04, U06). Realises S4 from the card;
      un-skips that frontend test.

- [x] T319 Frontend: a wish from the form.
      The square stands beside the add under the form (U03, U04) and
      sends the fields as corrected and the cover chosen, with or without
      an ISBN. The form refuses them as it does for the add, each refused
      field marked; once wished, the card of the edition takes the form's
      place. Realises S2 from the form, S2 from a form with no ISBN;
      un-skips those two frontend tests.

- [x] T320 Frontend: the wish on the page of an ouvrage with no copy.
      `/wishes/editions/{id}` shows the same page as the catalogue's
      address. With no copy of the reader's it shows the card, who wishes
      it, and the square, docked (U03, U06), with no reading and no tag;
      the square wishes by the edition's id and takes back. With a copy
      the page stays as today. Realises S1 from the page, S4 from the
      page; un-skips those two frontend tests.

- [x] T321 Frontend: four tabs, and the wishes' page.
      The tab bar shows home, the scan, the catalogue and the wishes, no
      circle, the one of the screen shown in `accent` (U03, U07);
      unit-tested, one case per tab. `/wishes` shows its title and asks
      Libris for the wishes; unanswered, it says to try again later and
      shows no reader's line (U05). The running app is given the wishes'
      client here, its four operations now read over the mock (D05).
      Realises S18, S16 the wishes' page; un-skips the latter's frontend
      test.

- [x] T322 Frontend: the wishes of everyone, newest first.
      One row per ouvrage, a link to its page under `/wishes`, read as a
      row of the catalogue is (row-title): the latest wish first, then
      the line of the gift, who wishes, the reader last as *moi*, and
      since when. The words since when are unit-tested, one case per line
      of the spec's table and its edges, in calendar days of the phone's
      clock (U08). Three skeletons while loading (U05). Realises S11;
      un-skips its frontend test.

- [x] T323 Frontend: a row says the ouvrage is in the catalogue.
      Under who wishes it, one line per bookshelf of the reader's holding
      a copy, by name, the book and *Dans Bibliothèque de Léa*; nothing on
      the other rows (U06). Realises S13; un-skips its frontend test.

- [x] T324 Frontend: the reader in the address chooses whose wishes show.
      The reader's line, named *Lecteur*, reads the reader the address
      names, *Moi* for the reader's own id, *Tous les lecteurs* for none
      or for one who does not share with them. The rows are that reader's
      wishes, each standing at their own wish and saying since when they
      made it, still naming everyone. The tab opens on everyone each time.
      Realises S12 the tab tapped again; un-skips that frontend test.

- [x] T325 Frontend: no wish to show.
      The reader's line stays, and under it the gift and the sentence of
      the case, for everyone, *Moi* or the reader chosen by name (U05).
      Realises S15; un-skips its three frontend tests.

- [ ] T326 Frontend: the reader chooses in the list.
      The reader's line opens a list of one choice over the rows (U04):
      *Tous les lecteurs*, *Moi*, then the readers who share by name, one
      with no wish included, with no count, the check on the chosen one.
      The screen sorts them, ignoring case and accents (D11), which a
      unit test proves.
      A tap chooses, closes the list and writes the address, which the
      phone's back button from an ouvrage's page comes back to. Realises
      S12 Camille, *Moi*, back to *Tous les lecteurs*; un-skips those
      three frontend tests.

- [ ] T327 Frontend: the add names the default bookshelf.
      Under the card and the form, the add reads the default bookshelf's
      name, the library and its plus before it, cut with an ellipsis, and
      is named *Ajouter à* and that name (U04); busy, it reads as today.
      The other specs' frontend scenario tests that find the add as
      *Ajouter à ma bibliothèque* find it by its new name: this run makes
      that rename, the name and nothing else in them, and declares it in
      its pull request, by Tophe's word of 2026-12-31 for this task alone
      (D07). Realises S19; un-skips its frontend test.

- [ ] T328 Frontend: wishing an ouvrage of the catalogue asks first.
      The card of an ouvrage with a copy has the square too. Its tap puts
      the question in the place of the two buttons (U04), nothing asked
      of Libris: the check makes the wish, the cross makes none, and the
      buttons come back. Taking a wish back asks nothing. Realises S5;
      un-skips its two frontend tests.

- [ ] T329 Frontend: the card after an add shows the wish gone.
      The add's answer gives who wishes, read over the mock (D05): the
      card shows the copy and names the others alone, and the two buttons
      stay under it, the square as before a wish, with nothing more asked
      of Libris. The tests of bookshelf S2 and edition-form S5, already
      rewritten with Tophe to the add staying, are skipped until this
      task (D07). Realises S6; un-skips its frontend test and those two.

- [ ] T330 Frontend: a wish Libris does not answer.
      A wish or a wish taken back that fails, from the card, the form or
      the page, says *Erreur lors de l'enregistrement, veuillez réessayer
      plus tard.* over the line of buttons (U05); the square and the
      card's line stay as they were. The sentence leaves with its lookup
      and never shows under the next card. Realises S16 a wish, a wish
      taken back; un-skips those two frontend tests.

- [ ] T331 Frontend: nothing starts while a wish or an add is sent.
      While a wish or a take-back is on its way, the add, the square, the
      magnifier and the ways in start nothing, as while an add runs
      (lookup-page S4); an add on its way holds the square too, its
      question included (U04). Realises S17; un-skips its two frontend
      tests.

- [ ] T332 Frontend: a wish becomes a copy from the ouvrage's page.
      With no copy of the reader's, the page shows the add beside the
      square; its form shows *Enregistrer* alone, the two back once it is
      saved or closed (U03, U04). The add is asked by the edition's id,
      nothing of the edition sent, read over the mock (D05), and neither
      button starts anything while one is on its way (U04). The page then
      shows the copy's row and who still wishes, no button under the
      card; an add that fails says so as on the lookup. Realises S7, S10
      the page and its form; un-skips those three frontend tests.

- [ ] T348 Frontend: what follows a wish from the lookup is the same ouvrage.
      Once a wish has made Libris hold the edition, the lookup's card
      stands for it, with or without an ISBN: the add from that card asks
      for a copy by the edition's id, and a wish taken back then made
      again is asked by the same id, nothing of the edition sent again.
      The first wish still sends the edition whole (S1, S2). The card
      then shows the copy, the square as before a wish. Realises S20;
      un-skips its two frontend tests.

- [ ] T334 Frontend: a row opens the ouvrage's page.
      From a row, the page shows with the wishes' tab in `accent` (U03):
      the two buttons with no copy of the reader's, the square alone, at
      the right of its line, with a copy and their wish (U04), nothing
      with a copy and no wish, the card naming who wishes each time. A
      wish taken back beside a copy, the line of buttons leaves and the
      card names the others alone. Coming back to the wishes' page asks
      the wishes anew. Realises S14; un-skips its three frontend tests.

*Done (Tophe, on the Pixel, from the installed app on staging, with the
second account, which shares a bookshelf): the walk of the spec's* Done:
*the four tabs; an unknown ouvrage wished from its scan and first on the
wishes' page; each account reading the other's wish; a reader chosen,
kept on the way back and dropped by the tab; a reader with no wish; a
wish taken back, then made a copy from the ouvrage's page; the question
for an ouvrage of the catalogue; a book with no ISBN wished, then added,
held once. And the add's name cut, with* Bibliothèque de Christophe *at
360 (S19).*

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

- **No spec yet**, so nothing is planned for them: the *Still to spec*
  lines of PRD §4. Seen while specifying and in no PRD line yet: changing
  an edition's cover, a link from the edition page to its series,
  changing a member's role, renaming a series, the camera opening again
  after an add.

- **The form reopened after a wish** (wish-list S20). After a wish from
  the lookup, the pencil can still open the form, and S20 speaks of the
  card alone. For a book with no ISBN, an add or a wish sent whole from
  that form makes a second edition; asked by the edition's id, it loses
  the corrections. Which should it do? T348 leaves the form as it is.

- **A wish after an add** (wish-list S6, S20). From T329 the square stays
  under the card of an ouvrage just added. For a book with no ISBN, a
  wish there, sent whole, makes a second edition, and S20 covers only
  what follows a wish. Should it go by the edition's id too?
