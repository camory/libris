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

## Home page — specs/home.md

Contract: release `v0.22.0` of `camory/libris-api`, after `v0.21.0`: the
reader's latest ouvrages are added, ten at most. An operation is added, so
the backend goes first: its pin moves in T237 with the rule of the latest
copy, then T238 bounds the answer to ten and breaks its ties. The frontend
already pins `v0.22.0`, moved with the home page's scenario tests, and its
client already asks the operation, so no frontend task touches the
contract (D04); its tasks wait for T238 deployed: the strip *Derniers
ajouts*, its words by kind, the reading lists as strips, the latest
ouvrages unavailable, then the series' name cut before its number. The
latest ouvrages are read across the library's copies and memberships and
the bibliography's editions, never kept apart (PRD §3, D12).

- [x] T237 Backend: the latest ouvrages on `v0.22.0`.
      `ApiContractTest` pins `v0.22.0` (D04), the new operation verified
      by Contracteer. Libris answers the ouvrages of the reader's
      catalogue, each once, the one whose latest copy was added last
      first: the latest among the copies sitting now on the bookshelves
      the reader belongs to, whoever added it, at the instant the copy
      records (PRD §3, D12). A copy removed no longer counts; a bookshelf
      joined counts from its copies' own instants, not the joining.
      Walking skeleton; realises S1, S2, S3, S4; un-skips their backend
      tests, S3's and S4's two cases each.

- [x] T238 Backend: ten latest ouvrages, ties in catalogue order.
      Libris answers the ten ouvrages whose latest copies were added
      last, ordered and bounded by the database; ouvrages whose latest
      copies share an instant, as those older than the adding instant
      share the migration's, come in the order of the catalogue
      (`specs/catalogue.md` S1, D11). Realises S5, S6; un-skips their
      backend tests, the last skipped of the home page.

- [x] T239 Frontend: the strip *Derniers ajouts*.
      Precondition (human): T238 deployed (D04).
      The home page asks Libris for the latest ouvrages once, as it
      opens, and shows them in the order answered in the strip *Derniers
      ajouts*, under the reading lists and above *Mes bibliothèques*:
      each ouvrage one link to its page, its cover or the stand-in, under
      it the series' name and the volume number, else the title, on two
      lines at most (U06). No latest ouvrage, or no answer yet: no strip,
      no label, nothing in its place. Realises S1, S9, S8 a series with no
      volume number and an item opening the ouvrage's page; un-skips those
      four frontend tests.

- [ ] T243 Frontend: under a cover, the words go by kind.
      In the strip *Derniers ajouts*, a manga of a series with a volume
      number reads as the series' name and the number, *One piece 1*, with
      no word for the tome; every other ouvrage reads as its title: a BD
      or a livre, of a series or not, *Astérix le Gaulois*, and a manga
      with no series or no volume number, *Color walk* (PRD §3 kind, U06).
      The strip still sorts nothing. Realises S1, S8 the words by kind;
      un-skips S1's frontend test, re-skipped when the spec changed; the
      case of a manga with no volume number stays green.

- [ ] T240 Frontend: the reading lists as strips.
      Precondition (human): `HomeScenarios` S7 expects the two Astérix
      albums of *À lire* as *Astérix 2* and *Astérix 1*, which S8 now
      reads as their titles, *La serpe d'or* and *Astérix le Gaulois*;
      Tophe corrects its expectation.
      *En cours* then *À lire* show as strips of the same items, each
      list whole in the order Libris answers, *Voir tout* gone and
      nothing after the last ouvrage; a list with no ouvrage shows no
      strip (U06). The words under a cover read as in *Derniers ajouts*,
      by kind. The home page's tests of three rows and *Voir tout* leave.
      Realises S7, S8 a manga of a series, a BD of a series and an
      ouvrage with no series; un-skips those four frontend tests.

- [ ] T241 Frontend: the latest ouvrages unavailable.
      When Libris does not answer the latest ouvrages, *Erreur lors du
      chargement, veuillez réessayer plus tard.* takes the place of the
      strip *Derniers ajouts*, the reading strips above it as they are;
      when the readings fail instead, their message stands in their place
      and the strip shows under it; when both fail, the message shows
      once, in the place of the reading strips, nothing in the place of
      the strip (U05). Realises S10; un-skips its three frontend tests,
      the second and the third green already and staying so.

- [ ] T242 Frontend: the series' name cut before its number.
      Under a cover, a manga's series' name too long for its two lines is
      cut and its volume number always shows, *Les Carnets de l'apothi…
      12*, in the three strips; a title too long is cut at its end (U06).
      The cut is the screen's: the page holds the name whole, the number
      kept apart. No test covers the cut: Tophe checks it on the Pixel.
      Realises S8's cut.

*Done (Tophe, on the Pixel, from the installed app on staging): open the
home page and read the three strips in their order, a manga of a series
under its cover as its series and number, every other ouvrage as its
title, an album of Astérix among them. Scroll *Derniers ajouts* sideways
to its tenth ouvrage; tap one and land on its page. Scan a book the house
lacks, add it, go home and find it first in *Derniers ajouts*. On the
second account of the family, add an ouvrage to a bookshelf both belong
to; back on the first account, open the home page and find it first.
Remove the copy added by scan: the ouvrage leaves the strip. Look at the
page in both schemes against the mockups.*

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

## Questions for the human

- **No spec yet**, so nothing is planned for them: the *Still to spec*
  lines of PRD §4. Seen while specifying and in no PRD line yet: changing
  an edition's cover, adding an ouvrage with no ISBN, a link from the
  edition page to its series, changing a member's role, renaming a series.
