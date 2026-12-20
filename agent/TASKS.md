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

## Lookup page — specs/lookup-page.md

Contract: none, the page is the frontend's alone, so no task moves a pin
(D04). The line of the field comes first, with the go key it gives the
magnifier; then Libris not answering, the guard of a lookup or an add
running, and the refused camera. Every task is the frontend's and checked
over the fakes; the look of each state against the mockups is Tophe's, on
the Pixel.

- [x] T246 Frontend: the go key starts the search.
      The field holds the magnifier *Chercher* at its right, a spinner
      *Recherche en cours…* in its place while a lookup runs; the scan
      square stands beside the field, off or on, its barcode the same in
      both, absent without a barcode detector (U04). The keyboard's go key
      does all the magnifier does, a text that is no ISBN getting
      fast-entry S3's message and no request, and asks nothing while a
      lookup runs. Realises S1, S4 the go key during a lookup; un-skips
      those two frontend tests, the second green today and staying so.

- [x] T247 Frontend: Libris does not answer the lookup.
      When the lookup comes back with no answer, *Erreur lors de la
      recherche, veuillez réessayer plus tard.* shows as a message under
      the line of the field, the sentence and look of fast-entry S7, and
      the field keeps its text (U05). Realises S2; un-skips its frontend
      test.

- [x] T248 Frontend: nothing starts while a lookup or an add runs.
      While an add runs, the magnifier, the go key and the scan square
      accept nothing; while a lookup runs, the scan square accepts nothing
      either: no lookup starts, the camera does not open, and what runs
      goes on, the card under *Ajout en cours…* unchanged (U04). Realises
      S4 the magnifier, the go key and the scan square during an add, the
      scan square during a lookup; un-skips those four frontend tests, all
      red once T246 gives the go key.

- [x] T249 Frontend: a refused camera says why on a tap.
      Libris tells a camera the reader refused from a camera closed. On
      arrival a refusal says nothing, as today; on a tap of the scan
      square, *Caméra refusée. Autorisez-la dans les réglages du
      navigateur.* stands under the line of the field, over what was there
      as the reader left it, a form's typed title kept; the field keeps its
      outline, the square stays off, a search replaces the sentence, and a
      tap once the camera is allowed opens it, the sentence gone (U05).
      Realises S3; un-skips its three frontend tests.

*Done (Tophe, on the Pixel, from the installed app on staging): tap
*Ajouter*: the camera opens and the scan square is filled. Tap the square:
the camera closes and nothing is filled in teal; tap it again: the camera
is back. Scan *One Piece* 1 and read its card; tap the square, see the
camera in the card's place, tap it again and read the card. Type
9782723488525 and press the keyboard's key: the card. Open the camera,
type an ISBN, tap the magnifier: the camera closes and the card shows. Cut
the network and search: *Erreur lors de la recherche, veuillez réessayer
plus tard.* Put it back, block the camera for the site and come back to
*Ajouter*: no camera, no message. Tap the square: *Caméra refusée.
Autorisez-la dans les réglages du navigateur.* Search an ISBN no source
knows, change the form's title, tap the square: the sentence over the
form, the title still changed. Allow the camera again, tap the square: the
camera opens.*

## Card answers — specs/card-answers.md

Contract: release `v0.23.0` of `camory/libris-api`, after `v0.22.0`: the
lookup's answer gains the reader's reading, the household's readings and
the tags, and the add answers an `AddedCopy`, its copy with the id of the
edition stored and the same three. Response fields are added, so the
backend goes first: its pin moves in T250 with the thinnest answer, then
T251 fills the lookup's and T252 the add's. The frontend pin moves in
T253, once T252 is deployed: the card of a lookup, then the card after an
add. No other task touches the contract (D04). The readings and the tags
come with the reader's copies, under the gate of the ouvrage's page
(PRD §3).

- [x] T250 Backend: the card answers on `v0.23.0`, the thinnest answer.
      `ApiContractTest` pins `v0.23.0` (D04). The lookup answers no
      reading and no tag; the add answers its copy, the id of the edition
      stored, which the ouvrage's page then answers, and no reading and no
      tag; every case verified by Contracteer (D07). The steps of the whole
      card and of the add fold into the card's and the add's, as pull
      request #551 says; another spec's scenario comparing a lookup or an
      add whole gains the fields, declared in the PR (D07). Walking
      skeleton; realises S2, S3; un-skips their backend tests.

- [ ] T251 Backend: the lookup of a held edition answers its readings and tags.
      When the lookup lists a copy on a bookshelf the reader belongs to,
      it answers the reader's reading or none, the other readers'
      readings and the edition's tags, the reader's `mine`, as the
      ouvrage's page answers them; when it lists none, none of them, as
      T250 left it (PRD §3). The library answers them beside the copies;
      the bibliography never asks it (D02). Realises S1, S2 kept; un-skips
      S1's backend test.

- [ ] T252 Backend: the add of a held edition answers its readings and tags.
      The add answers, with its copy and the edition's id, the reader's
      reading kept from a copy since removed (reading S6), the other
      readers' readings and the edition's tags, as the lookup answers
      them once the copy is there (PRD §3, D02). An edition new to the
      house still answers none (S3). Realises S4; un-skips its backend
      test.

- [ ] T253 Frontend: the card of a lookup whole from its answer, on `v0.23.0`.
      Precondition (human): T252 deployed (D04); reading S8 and S9 and tags
      S12's frontend tests of the card of an ISBN rewritten to these answers.
      `vitest.global-setup.ts` pins `v0.23.0`; the lookup's client reads the
      reading, the household's readings and the tags, every mock response
      (D05, D07). The card shows them from the lookup alone, as the
      ouvrage's page does, asking nothing more (U06); another spec's Given
      of a whole lookup gains them, declared in the PR (D07). Walking
      skeleton; realises S1; un-skips its test, its directive removed (#552).

- [ ] T254 Frontend: the card after an add whole from the add's answer.
      The add's client reads the edition's id, the reader's reading, the
      household's readings and the tags, every mock response (D07). After
      an add the card shows the copy and them from the add's answer alone,
      no longer looking its ISBN up again; a state, stars or a tag chosen
      there are set on the id answered (U06). Another spec's Given of a
      whole add gains them, declared in the PR (D07). Realises S3, S4;
      un-skips their three frontend tests, S3's directive removed (#552).

*Done (Tophe, on the Pixel, from the installed app on staging): scan an
ouvrage on one of your bookshelves, rated, tagged and read by the second
account: the copy, your stars, their line and the tags show at once. Scan
an ISBN the house does not hold and add it: the copy; choose *En cours*,
open the ouvrage from the catalogue and read *En cours*. Scan it again,
remove the copy from the card, scan once more: *Dans aucune de vos
bibliothèques*, no state; add it: *En cours* is back. On the second
account, add an ouvrage you do not have, rate it and tag it; on yours,
scan its ISBN: no stars, no tag; add it: their line and the tag show.*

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

## Questions for the human

- **Photo scan, not planned**: `specs/photo-scan.md` keeps under *Open*
  that the card answers ship before it is planned (its S13 stands on the
  add's id), and its scenario tests are not committed yet. It is planned
  once T254 is done and the point leaves *Open*.
- **Reading S9 on the card of an ISBN**: once the card asks once (S1),
  no request is left whose failure reading S9's case *the readings of the
  card of an ISBN* describes. Does the case leave reading S9, or become
  the lookup's own failure? Tophe's rewrite of that test, with reading S8
  and tags S12 whose Givens put the readings and tags on the ouvrage or
  look the ISBN up again after an add, is T253's precondition.
- **Other specs' frontend Givens**: some twenty lookup answers and nine
  add answers in other specs' scenario tests lack the fields T253 and
  T254 make required. The plan treats them gaining the fields, empty, as
  D07's exception for a whole answer, declared in the PR; if they are
  Tophe's instead, they join T253's precondition.
- **No spec yet**, so nothing is planned for them: the *Still to spec*
  lines of PRD §4. Seen while specifying and in no PRD line yet: changing
  an edition's cover, a link from the edition page to its series,
  changing a member's role, renaming a series, the camera opening again
  after an add.
