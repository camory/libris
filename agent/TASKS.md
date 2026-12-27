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

## Photo scan — specs/photo-scan.md

Contract: release `v1.1.0` of `camory/libris-api`, after `v1.0.0`: the
current reader gains `photoScanEnabled`, and `POST /api/v1/photo-scans`
is added. Both are additions, so on this feature branch the two sides do
not wait for each other and are deployed together (D04). The backend pin
moves in T270 with the thinnest answer, then each task adds a refusal,
the reading, a rule or an answer. The frontend pin moves in T277: the
photo square, its block and its photos, then each answer of a photo scan
on the screen. No other task touches the contract (D04). S15 and S16 run
green on the backend since #597, the add already storing an edition
without ISBN, so no backend task realises them; S13's proof is unit
tests on recorded answers, as the spec says, so its tasks un-skip no
scenario test.

- [x] T270 Backend: the photo scan on `v1.1.0`, the thinnest answer.
      `ApiContractTest` pins `v1.1.0` (D04). `photoScanEnabled` is true
      when Libris is given the photo scan's key, which the production
      compose hands it, false without one (D09, D13). Every case of the
      contract is verified (D07): with no key the not-found problem; more
      than four photos the validation problem, the service not asked;
      until T272 reads them, other photos the photo scan unavailable.
      Walking skeleton; realises S1, S14 more than four photos and a
      Libris with no key; un-skips those four backend tests.

- [x] T271 Backend: photos Libris cannot read are refused.
      No photo, a photo over 3 MB and a file that is no JPEG each answer
      the validation problem on `photos`, the photo scan service not
      asked; four photos up to 13 MB reach Libris, the size refused as a
      validation problem, never by the framework's own limit (D11).
      Realises S14 no photo, a photo over 3 MB, a file that is no JPEG;
      un-skips those three backend tests.

- [x] T272 Backend: Libris reads the photos.
      The bibliography reads the photos through Anthropic's Messages
      API with the request as measured in the spec, the model
      `claude-haiku-5-5` unless set, its settings in the production
      compose (D09, D13): each field read but the page count, the ISBN
      read, a null `id`, no source asked, nothing kept; a BD
      titled as its series takes its subtitle (S13's first rule); the
      service failing or late is the photo scan unavailable. Realises
      S10, S14 the service failing and late; un-skips those three tests.

- [x] T273 Backend: the values read are put right by rule.
      The domain answers what the service read by its rules, unit-tested
      on recorded answers without the model (D07, D13): an ISBN of ten
      digits as its ISBN-13, its check digit *X* included, as a typed one
      (fast-entry S3); a wrong check digit, of ten or thirteen, not read;
      a value of the wrong shape left out and the rest answered, a year,
      a kind, a role or a language Libris does not know, the text
      `"null"` for a number (#597); an empty text or a zero not read.
      Realises S13 the rules of the ISBN, the shape and the empty value.

- [x] T274 Backend: the titles, series and names read are put right by rule.
      By the domain's rules, unit-tested on recorded answers (D07, D13):
      a livre titled as its series, with a subtitle, takes the subtitle
      as title, as a BD does since T272; a manga keeps its series' name
      as title and its volume's title as subtitle; a volume number read
      with no series makes the title the series' name; a name is
      answered as read, a surname alone staying alone. Realises S13 the
      rules of the title, the series and the name.

- [x] T275 Backend: a read ISBN Libris holds is answered by the held edition.
      When the ISBN read, ten digits through its ISBN-13 (T273), is a
      held edition's, Libris answers that edition as the lookup of its
      ISBN does, with its `id`, and nothing of what the photos say: the
      copies on the reader's bookshelves, their reading, the others'
      readings and the tags, none of them with no copy there
      (card-answers S1, S2, PRD §3). Realises S11; un-skips its two
      backend tests.

- [x] T276 Backend: a read ISBN Libris does not hold comes with the cover on offer.
      With a read ISBN Libris does not hold, the answer carries the cover
      inventaire.io offers for it, as the lookup hands it out; none when
      it has no picture, fails or is late, the photo scan answered all
      the same (D02). No other source is asked, and photos with no ISBN
      ask inventaire.io nothing, proved by the use case's test (D07).
      Realises S12; un-skips its four backend tests.

- [x] T277 Frontend: the photo square shows when Libris can read photos.
      `vitest.global-setup.ts` pins `v1.1.0`; the current reader's client reads `photoScanEnabled`,
      now required (D05, D07). With it true the photo square stands at the
      right of the scan square, as tall as the field, a camera named
      *Photographier l'ouvrage*, drawn off as the scan square is (U04);
      false, no square. The header's line reads *Saisissez l'ISBN de
      l'ouvrage.* in both. Walking skeleton; realises S1; un-skips its
      two frontend tests.

- [x] T278 Frontend: the photo square opens its block.
      A tap on the photo square closes the camera and opens the photo
      block under the field in the answer's place, the square on and
      named *Fermer les photos*; a second tap gives the card back as it
      was left. Empty, the block holds the advice, the *+* tile *Ajouter
      une photo*, *Lire les photos* accepting nothing and the line on the
      external service (U04). The scan square, a search or a barcode read
      close it, the last two looking up. Realises S2; un-skips its five
      frontend tests.

- [x] T279 Frontend: one to four photos in tiles.
      The *+* tile takes a photo through the phone's camera into a tile
      with its cross *Retirer la photo*; no *+* at four; *Lire les
      photos* ready from one. The phone's camera is a port whose real
      adapter shrinks each photo to 2000 px on its longest side and
      writes it again as a JPEG, built with the application's real ports
      (D05); the *+* opening the camera is checked by hand on the Pixel.
      Realises S3, its case, no photo, a fourth photo, a photo removed by
      its cross; un-skips those four frontend tests.

- [x] T280 Frontend: the photos stay until an add.
      The photos stay when the block closes, by its square, the scan
      square, a search or a barcode read, and show again when it opens;
      an add empties the block, and leaving the screen drops them.
      Realises S3 the block closed in its four ways then opened again,
      an add; un-skips those five frontend tests.

- [x] T281 Frontend: photos of an ISBN Libris does not hold give the form filled.
      The photo scan's client sends each photo as a part `photos`, every
      mock response read, built with the real ports (D05, D07). *Lire
      les photos* sends them; what the photos say with an ISBN puts it in
      the field and shows edition-form S2's form with it, the fields read
      filled, the others empty, the kind read else Livre, no lookup; the
      cover on offer shows and the add sends its source, as from a card;
      none, the stand-in. Realises S6; un-skips its two frontend tests.

- [x] T282 Frontend: nothing else starts while a photo scan runs.
      While a photo scan runs, *Lire les photos* reads *Lecture en
      cours…* and accepts nothing, nor do the magnifier, the scan square,
      the photo square, a tile and its cross: no lookup, no camera, the
      photos as they were, the photo scan going on; during a lookup or an
      add the photo square accepts nothing either, lookup-page S4
      extended to the third way in (U04). Realises S4; un-skips its seven
      frontend tests.

- [x] T283 Frontend: photos with no ISBN give the form filled.
      An answer with no ISBN shows the form with what the photos say and
      no lookup: over nothing or a card, the field emptied and no ISBN
      line in the form; over a form with an ISBN, the new form keeping
      that ISBN. Realises S7; un-skips its two frontend tests.

- [x] T284 Frontend: an edition without ISBN is added.
      *Ajouter à ma bibliothèque* on a form with no ISBN asks the add of
      edition-form S5 with none; the screen then shows the card of what
      the add answered, its copy, its reading and its tags, the field
      empty and the stand-in cover, no lookup asked (card-answers S3,
      U06). Realises S15; un-skips its frontend test.

- [x] T285 Frontend: photos of an ISBN Libris holds give its card.
      An answer of a held edition puts the ISBN read in the field and
      shows the lookup's card of a held edition, pencil, copies, readings
      and tags included, and nothing of what the photos say; *Cet ouvrage
      existe déjà dans Libris.* stands between the field's line and the
      card in the tone of a hint, and goes when what is under the field
      changes (U05). Realises S5; un-skips its two frontend tests.

- [x] T286 Frontend: a photo scan replaces what the form held.
      Over a form the reader edited, a photo scan's form holds what the
      photos say alone, a field they say nothing of empty whatever was
      typed; a photo scan that succeeds empties the block, which opens
      again with no photo. Realises S8; un-skips its frontend test.

- [x] T287 Frontend: a photo scan that fails says why.
      Under *Lire les photos*: *Erreur lors de la lecture, veuillez
      réessayer plus tard.* when Libris does not answer or the photo scan
      is unavailable; *Photos refusées. Reprenez-les et réessayez.* when
      refused; *Rien n'a pu être lu sur ces photos.* when nothing was
      read. The photos stay, and what was under the field shows again
      when the block closes (U05). The screen gives up after 25 s, proved
      by a test of what holds the wait (#598). Realises S9; un-skips its
      four frontend tests.

*Done (Tophe, on the Pixel, from the installed app on staging, a key
set): tap *Ajouter*: three squares on the field's line. Tap the photo
square: the camera closes, the block shows with its advice. Photograph
*Murena* 14's cover, title page, legal page and back, tap *Lire les
photos*: within a few seconds the form with its ISBN, title, authors,
series and volume number, publisher and year; correct what is wrong and
add it. Do the same with *Le Cadeau de César* of 1974: the form carries
no ISBN; add it, find it in the catalogue, its page with no ISBN line,
and correct its title from its page. Photograph a book the BnF knows and
Libris does not hold: the form filled from the photos, with its cover
when inventaire.io has one; add it, photograph it again: its card under
*Cet ouvrage existe déjà dans Libris.* Cut the network and read: *Erreur
lors de la lecture, veuillez réessayer plus tard.*, the photos still
there. On a Libris with no key: no photo square.*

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

## Questions for the human

- **No spec yet**, so nothing is planned for them: the *Still to spec*
  lines of PRD §4. Seen while specifying and in no PRD line yet: changing
  an edition's cover, a link from the edition page to its series,
  changing a member's role, renaming a series, the camera opening again
  after an add.
