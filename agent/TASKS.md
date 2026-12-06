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

## Tags — specs/tags.md

Contract: release `v0.21.0` of `camory/libris-api`, after `v0.20.0`: the
set of the reader's tags on an ouvrage and the names they can see are
added, the ouvrage answers `BookDetails`, the `BookWithReadings` renamed,
with the household's tags, and the catalogue takes a `tag`. Operations,
a response field and a query parameter are added, so the backend goes
first: its pin moves in T212 with the thinnest answer, then T213 keeps
the reader's tags, T214 answers the household's, T215 the names, T216
keeps the house's one vocabulary, T217 and T218 narrow the catalogue to a
tag and T219 lets the search find a tag's name. The frontend pin moves in
T220, once T219 is deployed: the piece of the ouvrage's page, its
removal, the household's tags, the suggestions, the full row, the
failure, the card of an ISBN, then the catalogue narrowed to a tag. No
other task touches the contract (D04). A tag is a reader's on an edition,
never on a copy, referring to the edition by its id (PRD §3, D12).

- [ ] T212 Backend: tags on `v0.21.0`, the thinnest answer.
      Precondition (human): the tags' backend scenario tests, skipped (D07).
      `ApiContractTest` pins `v0.21.0` (D04). The ouvrage answers no tag,
      the set no such ouvrage whatever the edition, the names none, a
      `tag` on the catalogue an empty page; a text that is not a name,
      eleven names, such a `tag`, are refused `400` naming the field
      (D11), every case verified by Contracteer; another spec's scenario
      comparing the ouvrage whole gains `tags`, declared in the PR (D07).
      Walking skeleton; realises S8; un-skips its two backend tests.

- [ ] T213 Backend: a reader puts and removes their tags.
      Precondition (human): D03 and D12 amended as the spec says, a tag a
      reader's on an edition, no part of the edition's aggregate.
      A reader sets their whole list on an ouvrage of their catalogue, at
      most ten names; Libris answers its tags, theirs `mine`, and answers
      them with the ouvrage from then on (PRD §3, D12). A refused list
      keeps the stored one; an edition outside the catalogue stays not
      found (S8). Realises S1, S2 the tag gone, S7; un-skips those
      backend tests, S7's four cases.

- [ ] T214 Backend: the household's tags on an ouvrage.
      The ouvrage and the set answer, beside the reader's own, the names
      every other reader put on it, each name once, `mine` when the reader
      put it too, in no promised order (D11). The viewer's catalogue
      decides: another reader's tag shows even when the ouvrage has left
      that reader's catalogue (PRD §3). Realises S3, S2 the name another
      reader put; un-skips those backend tests.

- [ ] T215 Backend: the names a reader can see.
      Libris answers the tag names the reader can see, each once, in no
      promised order: theirs, wherever they put them, and those on the
      ouvrages of their catalogue; a name only on an ouvrage outside it,
      put by another reader, is not among them (PRD §3, D11). Realises
      S6; un-skips its backend test.

- [ ] T216 Backend: the house's one vocabulary of tags.
      A name is matched to the house's ignoring case and accents and
      answered under its first spelling; names of one list that match
      count as one, under the house's spelling or else the first of the
      list (PRD §3, D12). A name no reader puts on any edition any more is
      forgotten: no longer among the names, and spelled anew by the next
      reader to put it. Realises S4, S5; un-skips their backend tests,
      S4's two cases.

- [ ] T217 Backend: the catalogue narrowed to a tag.
      The catalogue asked for a tag answers the ouvrages of the reader's
      catalogue carrying it, put by any reader, matched ignoring case and
      accents, in the catalogue's order and pages of fifty; none when no
      ouvrage carries it (D11). An ouvrage whose last copy left the
      reader's bookshelves leaves it, and answers the tag as it was once
      a copy is back (PRD §3). Realises S10 but its words, S9; un-skips
      S10's three backend tests of a tag alone and S9's.

- [ ] T218 Backend: a tag and the search's words at once.
      Asked for a tag and for words, the catalogue searches the words
      among the ouvrages carrying the tag, by the search's rules, `near`
      saying what it says of any search; without words `near` is false
      (D03, D11). Realises S10, a tag and words at once; un-skips that
      backend test.

- [ ] T219 Backend: the search finds a tag's name.
      The names any reader put on an edition are one more field the
      search's words and near matches are found in, rewritten each time a
      tag is put or removed, as the amended D03 says; the search's answer
      is unchanged and carries no tag (D03). Realises S11; un-skips its
      backend tests, the three cases.

- [ ] T220 Frontend: a reader puts a tag on `v0.21.0`.
      Precondition (human): T219 deployed (D04), and the tags' frontend
      scenario tests, skipped, one per case, bearing its title (D07).
      `vitest.global-setup.ts` pins `v0.21.0`; the ouvrage's client reads
      the tags, the set's answers every response of the mock (D05, D07).
      Under the household's readings, *Tags*, the reader's tags with their
      cross, the plus opening the field whose check or key puts the name
      trimmed, a spinner until Libris answers, then closes, as it does
      empty (U04). Walking skeleton; realises S1, a name typed; un-skips it.

- [ ] T221 Frontend: a reader removes their tag.
      A tap on the cross of one of the reader's tags sends their list
      without it at once, with no question, a spinner in the cross's place
      and the tags, the plus and the field accepting nothing until Libris
      answers; the card then shows the tags Libris answers (U04).
      Realises S2; un-skips its frontend test.

- [ ] T222 Frontend: the household's tags on the card.
      The card shows every tag Libris answers, the reader's and the
      household's alike, in the order of their names ignoring case and
      accents, a cross on the reader's alone (U04, D11); an ouvrage with
      none shows the label and the plus alone. Realises S3; un-skips its
      two frontend tests.

- [ ] T223 Frontend: the names suggested in the field.
      Under the field, up to five names Libris answers that contain the
      text, ignoring case and accents, in the order of their names,
      without those the reader has on this ouvrage; a tap on one puts it
      as the check does. Names Libris does not answer suggest nothing and
      say nothing (U04). The names' client answers every response the mock
      declares (D07). Realises S6, S1 a suggested name tapped; un-skips
      S6's three frontend tests and that one of S1.

- [ ] T224 Frontend: ten tags on an ouvrage.
      With ten tags of the reader's on the ouvrage the row ends with no
      plus, and shows it again once one is removed; the household's tags
      do not count (U04). Realises S13; un-skips its frontend test.

- [ ] T225 Frontend: a tag Libris does not answer.
      A put or a removal Libris does not answer, or refuses, says *Erreur
      lors de l'enregistrement, veuillez réessayer plus tard.* last in the
      piece, the tags shown as they were and the field keeping its text
      (U05). Realises S14; un-skips its two frontend tests.

- [ ] T226 Frontend: tags from the card of an ISBN.
      The card of an ISBN carries the tags' piece as the ouvrage's page
      does, put, removed and failing as there, once it shows a copy of the
      reader's catalogue, one already there or the one just added, asking
      Libris for the ouvrage's tags; the card with no such copy carries
      none (U06). Realises S12; un-skips its three frontend tests.

- [ ] T227 Frontend: the catalogue narrowed to a tag.
      A tap on a tag opens the catalogue with the tag in `?tag=`: its
      header unchanged, *Tag : <nom>* with the cross *Tous les ouvrages*,
      and the rows, order and pages of the catalogue for that tag, with
      neither the switch to the series nor the search box; the cross
      shows the whole catalogue again (U03, U04). The catalogue's client
      sends the tag (D07). Realises S10, a tag tapped and the cross;
      un-skips those two frontend tests.

- [ ] T228 Frontend: a tag the catalogue cannot narrow to.
      A tag no ouvrage of the reader's catalogue carries reads *Aucun
      ouvrage ne correspond à « manga ».* in the rows' place, as a search
      that finds nothing; a `?tag=` that is not a name once trimmed,
      empty or over 30 characters, shows the whole catalogue and Libris
      is not asked for it (U05). Realises S10, none carrying it and a
      `?tag=` that is not a name; un-skips those two frontend tests.

*Done (Tophe, on the Pixel, from the installed app on staging): scan a
book the house lacks, add it, and on its card put the tag à prêter; open
One Piece tome 1, type prê and tap à prêter among the names suggested. On
the second account of the family, open the same ouvrage and read à prêter
with no cross; put Manga on it. Back on the first account, read Manga on
the card, tap it and read the ouvrage in the catalogue narrowed to it;
tap the cross, search the catalogue for prê and read the two ouvrages.
Then open one, tap the cross of à prêter: the tag leaves the card.*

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

## Questions for the human

- **The scenario tests of tags are not on `main`.** T212 and T220 open on
  them as a *Precondition (human)* (D07). The tasks need these cases as
  tests of their own, not one parameterized run: on the backend, S2's two
  cases (T213, T214) and S10's case of a tag and words at once (T218)
  apart from its three others (T217); on the frontend, S1's two cases
  (T220, T223) and S10's four in two pairs (T227, T228).
- **D03 and D12 still describe a tag as a value of the edition**, while
  `specs/tags.md` says both change with it: a tag is a reader's on an
  edition, no part of the edition's aggregate, and the names an edition
  is searched by are rewritten each time one is put or removed. The spec
  session amended PRD §3 and DESIGN but not the architecture. T213 opens
  on the amendment as a *Precondition (human)*; it should also say which
  bounded context keeps a reader's tags and the house's names.
- **No spec yet**, so nothing is planned for them: the *Still to spec*
  lines of PRD §4. Seen while specifying and in no PRD line yet: changing
  an edition's cover, adding an ouvrage with no ISBN, a link from the
  edition page to its series, changing a member's role, renaming a series.
