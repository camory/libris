# Libris — Progress log

Append-only. Newest entry last. One entry per loop iteration (or per human
session that changed something a future run must know).

An entry is the story of one task in about twenty-five lines, never more
than forty. It repeats nothing the pull request holds: what was built and
how it was verified are its body, and the diff is the diff. A fact a future
run must know goes in `agent/gotchas/`, not here. The entries of a
finished phase move to `agent/archive/`, one file per phase.

Format:

```
## YYYY-MM-DD — T### short title — status
- Did: what exists now that did not, in three lines at most
- Decided: one item per choice the brief left open, what and why (or "nothing")
- Deviations from the brief: what and why (or "none")
- Left over: what the task leaves to another, and where it is written (or "nothing")
```

---

## 2026-10-07 — Catalogue and covers done, with Tophe
- Did: Tophe checked the *Done* of `specs/catalogue.md` and `specs/covers.md`
  on the Pixel; both specs read done 2026-10-07, and the catalogue, web
  layer and covers sections of `agent/TASKS.md` are one line each under
  *Done*. Their entries moved to `agent/archive/progress-catalogue.md` (T042
  to T050) and `agent/archive/progress-covers.md` (T051 to T071, T068 and
  the sessions with Tophe between them).
- Decided: nothing.
- Deviations from the brief: none; no brief.
- Left over: the backlog is empty; the next feature waits for its spec,
  written with Tophe.

## 2026-10-14 — Bookshelves and the order on the screen done, with Tophe
- Did: Tophe checked the *Done* of `specs/bookshelves.md` on the Pixel on
  staging, the second account reached on a second port of the staging
  proxy. The spec is done; the Order on the screen (T086–T087) and
  Bookshelves (T072–T090) sections of `agent/TASKS.md` are one line each
  under *Done*, and the staging question left with D09's staging bullet.
- Decided: their entries moved to `agent/archive/progress-order.md` and
  `agent/archive/progress-bookshelves.md`, as the phases before them did.
- Left over: the backlog is empty; the next feature needs its spec,
  written with Tophe.

## 2026-10-16 — Series list done, with Tophe
- Did: Tophe checked the *Done* of `specs/series-list.md` on the Pixel on
  staging. The spec is done; the Series list section (T092–T099) of
  `agent/TASKS.md` is one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-series-list.md`, as
  the phases before it did.
- Left over: the backlog is empty; the next feature, the series page, needs
  its spec, written with Tophe.

## 2026-10-16 — Icons done, with Tophe
- Did: Tophe checked the *Done* of T100 on the Pixel on staging. The Icons
  section (T100) of `agent/TASKS.md` is one line under *Done*.
- Decided: its entry moved to `agent/archive/progress-icons.md`, as the
  phases before it did; U07's wording, "the stand-in of a row's missing
  cover", landed with T100's pull request on Tophe's go.
- Left over: the backlog is empty; the next feature, the series page, needs
  its spec, written with Tophe.

## 2026-10-20 — Series aggregate and series page done, with Tophe
- Did: Tophe checked the *Done* of `specs/series-page.md` on the Pixel on
  staging. The spec is done; the Series aggregate (T109–T110) and Series
  page (T101–T108) sections of `agent/TASKS.md` are one line each under
  *Done*.
- Decided: their entries moved to `agent/archive/progress-series-aggregate.md`
  and `agent/archive/progress-series-page.md`, as the phases before them did.
- Left over: the backlog is empty; the next feature, the series details,
  needs its spec, written with Tophe.

## 2026-10-23 — Edition page done, with Tophe
- Did: Tophe checked the *Done* of `specs/edition-page.md` on staging. The
  spec is done; the Edition page section (T111–T115) of `agent/TASKS.md` is
  one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-edition-page.md`, as
  the phases before it did.
- Left over: the backlog is empty; the next feature needs its spec, written
  with Tophe.

## 2026-10-31 — Summary done, with Tophe
- Did: Tophe checked the *Done* of `specs/summary.md` on staging. The
  spec is done; the Summary section (T116–T118) of `agent/TASKS.md` is one
  line under *Done*.
- Decided: its entries moved to `agent/archive/progress-summary.md`, as
  the phases before it did.
- Left over: the backlog is empty; the next feature, the edition form,
  needs its spec, written with Tophe.

## 2026-11-04 — Edition form done, with Tophe
- Did: Tophe checked the *Done* of `specs/edition-form.md` on staging. The
  spec is done; the Edition form section (T119–T129) of `agent/TASKS.md`
  is one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-edition-form.md`,
  as the phases before it did.
- Left over: the backlog is empty; the next feature needs its spec,
  written with Tophe.

## 2026-11-07 — Remove a copy done, with Tophe
- Did: Tophe checked the *Done* of `specs/remove-copy.md` on staging. The
  spec is done; the Remove a copy section (T130–T137) of `agent/TASKS.md`
  is one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-remove-copy.md`,
  as the phases before it did.
- Left over: the backlog is empty; the next feature needs its spec,
  written with Tophe.

## 2026-11-08 — Scan beep done, with Tophe
- Did: Tophe checked the *Done* of `specs/scan-beep.md` on staging. The
  spec is done; the Scan beep section (T138–T141) of `agent/TASKS.md` is
  one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-scan-beep.md`,
  as the phases before it did.
- Left over: the backlog is empty; the next feature needs its spec,
  written with Tophe.

## 2026-11-09 — Authors edit done, with Tophe
- Did: Tophe checked the *Done* of `specs/authors-edit.md` on staging. The
  spec is done; the Authors edit section (T142–T152) of `agent/TASKS.md`
  is one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-authors-edit.md`,
  as the phases before it did.
- Left over: the backlog is empty; the next feature needs its spec,
  written with Tophe.

## 2026-11-10 — Held edition edit done, with Tophe
- Did: Tophe checked the *Done* of `specs/held-edition-edit.md` on
  staging. The spec is done; the Held edition edit section (T153–T163) of
  `agent/TASKS.md` is one line under *Done*.
- Decided: its entries moved to
  `agent/archive/progress-held-edition-edit.md`, as the phases before it
  did.
- Left over: the backlog is empty; the next feature needs its spec,
  written with Tophe.

## 2026-11-12 — Search done, with Tophe
- Did: Tophe checked the *Done* of `specs/search.md` on staging. The spec
  is done; the Search section (T164–T176) of `agent/TASKS.md` is one line
  under *Done*.
- Decided: its entries moved to `agent/archive/progress-search.md`, as
  the phases before it did.
- Left over: the backlog is empty; the next feature needs its spec,
  written with Tophe.

## 2026-11-15 — Tidy done, with Tophe
- Did: T177 to T191 are ticked; the phase *Tidy* of `agent/TASKS.md` is
  one line under *Done*, deployed on staging.
- Decided: its entries moved to `agent/archive/progress-tidy-2026-11-15.md`,
  dated since every Done walk may bring a phase *Tidy* of its own.
- Left over: the backlog is empty; *Promoted* in `agent/PROPOSED.md` is
  empty, its other entries wait for the next Done walk; the next feature
  needs its spec, written with Tophe.

## 2026-12-02 — Reading done, with Tophe
- Did: Tophe walked the *Done* of `specs/reading.md` on the Pixel, on
  staging. The spec is done; the Reading section (T192–T206) of
  `agent/TASKS.md` is one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-reading.md`, as
  the phases before it did. `agent/PROPOSED.md` triaged with Tophe: three
  entries promoted, one split, two moved to *With Tophe*, one deleted.
- Left over: T206 is merged and not on staging, its message's place not
  looked at; a readings find that fails on the card of an ISBN draws
  nothing and S9 names no message for it, Tophe's to say; the phase
  *Tidy* waits for the planner.

## 2026-12-04 — Tidy done, with Tophe
- Did: T207 to T211 are ticked; the phase *Tidy* of `agent/TASKS.md` is
  one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-tidy-2026-12-04.md`.
  `docs/ARCHITECTURE.md` gained, with T207, the composable that takes an
  ask alone where several ports share one method.
- Left over: T206 to T211 are merged and not on staging; the place of
  T211's message on the card is not looked at; whether an add whose
  look-up again does not answer reads as S9 is Tophe's to say; the
  backlog is empty, *Promoted* in `agent/PROPOSED.md` is empty; the next
  feature needs its spec, written with Tophe.

## 2026-12-12 — Tags done, with Tophe
- Did: Tophe walked the *Done* of `specs/tags.md` on the Pixel, on
  staging. The spec is done; the Tags section (T212–T229) of
  `agent/TASKS.md` is one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-tags.md`, as the
  phases before it did. `agent/PROPOSED.md` triaged with Tophe: three
  entries promoted, four added from the reviews and promoted, the commit
  subject entry of *With Tophe* extended.
- Left over: U02's *row title* job covering a list's filter name is
  proposed in #506 and not yet in `docs/DESIGN.md`; a line terminator in
  `?tag=` reads as the catalogue's failure, left as is by Tophe; the
  phase *Tidy* waits for the planner.

## 2026-12-12 — Tidy done, with Tophe
- Did: T230 to T236 are ticked; the phase *Tidy* of `agent/TASKS.md` is
  one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-tidy-2026-12-12.md`.
  With Tophe on T235, the library's one `folded` stays an `internal`
  function, no domain type; on T236, after the review, the two classes'
  setup and helpers moved to `JdbcCatalogueEditionsGivens`.
- Left over: `useSetTags`' `namesOfMine` repeats `domain/Tag.ts`'s
  filter, under *Tidy* in `agent/PROPOSED.md`, to triage at the next Done
  walk; the lookup screen is worth a look by hand after T232; the backlog
  is empty, *Promoted* in `agent/PROPOSED.md` is empty; the next feature
  needs its spec, written with Tophe.

## 2026-12-14 — Home page done, with Tophe
- Did: Tophe walked the *Done* of `specs/home.md` on the Pixel, on
  staging. The spec is done; the Home page section (T237–T243) of
  `agent/TASKS.md` is one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-home.md`, as the
  phases before it did. After T242, by hand with Tophe (#536): a series'
  name and its number flow as one text when they hold on two lines, else
  the name is cut letter by letter by `cutToFit` and the number kept, the
  whole name left in the page for a screen reader; T242's row of two
  boxes is gone. `agent/PROPOSED.md` triaged with Tophe: `namesOfMine`
  promoted, the three `h-[149px]` of T239's review added and promoted.
- Left over: `StripWords` measures once, at mount; the phase *Tidy* waits
  for the planner.

## 2026-12-14 — Tidy done, with Tophe
- Did: T244 and T245 are ticked; the phase *Tidy* of `agent/TASKS.md` is
  one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-tidy-2026-12-14.md`.
- Left over: the covers of the lookup's card, the form and the two
  skeletons are worth a look by hand after T245's deploy; the backlog is
  empty, *Promoted* and *Tidy* in `agent/PROPOSED.md` are empty; the next
  feature needs its spec, written with Tophe.

## 2026-12-21 — Card answers done, with Tophe
- Did: Tophe walked the *Done* of `specs/card-answers.md` on the Pixel, on
  staging. The spec is done; the Card answers section (T250–T254) of
  `agent/TASKS.md` is one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-card-answers.md`,
  as the phases before it did. Between the tasks, by hand with Tophe: the
  tests rebuild no schema, they empty the tables (#556); the reader's
  view of an edition is one read of the library (#558); the cover
  worker's wake goes with the hold (#559); the card tests of reading and
  tags stand on the answers (#560); S4's rating carries its non-breaking
  space (#562); the frontend gate measures no coverage, runs the specs
  that need no DOM without jsdom and shares its workers (#564); a test
  leaves nothing behind it, written in D07 (#565). `agent/PROPOSED.md`
  triaged with Tophe: the lookup's own read of the reader's copies
  promoted, the `Source…` names moved to *With Tophe*, the reader asked
  before each add deleted.
- Left over: the reader's own reading on a scan with no copy stays
  unshown, as reading S6 says; the phase *Tidy* waits for the planner.

## 2026-12-21 — Lookup page done, with Tophe
- Did: Tophe walked the *Done* of `specs/lookup-page.md` on the Pixel, on
  staging. The spec is done; the Lookup page section (T246–T249) of
  `agent/TASKS.md` is one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-lookup-page.md`,
  as the phases before it did. `agent/PROPOSED.md` held nothing to
  triage, the card answers' walk having emptied it the same day.
- Left over: with the beep on, a first scan after opening Libris straight
  on the screen is silent, known and left as is in the spec.

## 2026-12-21 — Tidy done, with Tophe
- Did: T255 and T256 are ticked; the phase *Tidy* of `agent/TASKS.md` is
  two lines under *Done*.
- Decided: its entries moved to `agent/archive/progress-tidy-2026-12-21.md`
  on 2026-12-23, with the rename's.
- Left over: nothing.

## 2026-12-23 — Rename done, with Tophe
- Did: Tophe walked the *Done* of `specs/rename.md` from the phone, on
  staging (`sha-1719b03`, T264 and T265 deployed together). The spec is
  done; the Rename section (T257–T267) of `agent/TASKS.md` is one line
  under *Done*.
- Decided: its entries moved to `agent/archive/progress-rename.md`, as the
  phases before it did. The planner split T259 in three before its run
  (#578): the five named types, the code's other names (T266), the tests'
  names (T267). `agent/PROPOSED.md` triaged with Tophe: the three test
  titles that say ouvrage promoted; the cycle of `ReadersView` with
  `catalogue` and `tag` moved to *With Tophe*; three entries of *With
  Tophe* left, done by the phase: the frontend's `Source…` names, the
  contract's `Book` for a held edition, and `Problem.type`'s description,
  reworded in `v1.0.0`.
- Left over: the phase *Tidy* waits for the planner. D02 and D10 of
  `docs/ARCHITECTURE.md` give the renamed code as their examples
  (`/api/v1/editions`, `AddCopyToBookshelf`, `useAddCopyToBookshelf`,
  `EditionResponse.from`, `NewEditionRequest.validate`), changed with
  Tophe in the same pull request.

## 2026-12-23 — Tidy done, with Tophe
- Did: T268 is ticked; the phase *Tidy* of `agent/TASKS.md` is one line
  under *Done*.
- Decided: its entry moved to `agent/archive/progress-tidy-2026-12-23.md`,
  with the row title's.
- Left over: nothing.

## 2026-12-23 — Row title done, with Tophe
- Did: Tophe walked the *Done* of `specs/row-title.md` from the phone, on
  staging (`sha-de96ca6`). The spec is done; the Row title section (T269)
  of `agent/TASKS.md` is one line under *Done*.
- Decided: its entry moved to `agent/archive/progress-row-title.md`, as
  the phases before it did. Staging holds no *One Piece* titled as its
  series: its rows titled as their series are *Dragon Quest* 16 and 30,
  with a subtitle, and *La gardienne des concubines* 2 and *Les Carnets de
  l'apothicaire* 7, with none. `agent/PROPOSED.md` had no entry to triage.
- Left over: nothing.

## 2026-12-27 — Series search done, with Tophe
- Did: Tophe walked the feature from the phone, on staging
  (`local-429b5bb`, the head of `feature/series-search` built on the
  staging box). The spec is done; the Series search section (T288 to
  T293) of `agent/TASKS.md` is one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-series-search.md`,
  as the phases before it did. Two of the reviewers' suggestions, both in
  `SeriesView.spec.ts`, are one entry of `agent/PROPOSED.md`, promoted by
  Tophe; the fold shared by `Series.ts` and `Suggestion.ts`, suggested on
  T288, was done by T293.
- Left over: nothing.

## 2026-12-27 — Tidy done, with Tophe
- Did: T294 is ticked; the phase *Tidy* of `agent/TASKS.md` is one line
  under *Done*.
- Decided: its entry moved to `agent/archive/progress-tidy-2026-12-27.md`.
- Left over: nothing.

## 2026-12-27 — Tidy done a second time, with Tophe
- Did: T295 is ticked; the phase *Tidy* of `agent/TASKS.md` is one line
  under *Done*.
- Decided: its entry moved to `agent/archive/progress-tidy-2026-12-27.md`,
  with T294's. What its reviewer asked of the gotcha on a spec helper's
  `screen` is in `agent/gotchas/frontend.md`.
- Left over: nothing.

## 2026-12-27 — Photo scan done, with Tophe
- Did: Tophe walked the *Done* of `specs/photo-scan.md` from the phone, on
  staging (`local-7f96626`, the head of `feature/photo-scan` built on the
  staging box, a key set). The spec is done and the feature is on `main`
  (#616); the Photo scan section (T270 to T287) of `agent/TASKS.md` is
  one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-photo-scan.md`,
  as the phases before it did. What the runs left over was decided one
  note at a time on #616 and done there. `agent/PROPOSED.md` was triaged
  in a pull request of its own (#676): three entries promoted, the
  lookup's sentence left under the camera, the `Language` value and the
  held half of the lookup `ScanPhotos` repeats, the last two with their
  model decided with Tophe.
- Left over: nothing.

## 2026-12-27 — Tidy done a third time, with Tophe
- Did: T296, T297 and T298 are ticked; the phase *Tidy* of
  `agent/TASKS.md` is one line under *Done*. Staging runs `sha-9cec7f8`,
  an image of `main`, `V024` applied there.
- Decided: their entries moved to
  `agent/archive/progress-tidy-2026-12-27.md`, with T294's and T295's.
  T296's line was amended before its run (#680): the sentence comes back
  when the camera closes, as the photo block does.
- Left over: the library's `seriesEntryOf` repeating the bibliography's,
  an entry under *Tidy* of `agent/PROPOSED.md`; the field's `danger`
  outline under the open camera after *ISBN invalide*, the follow-up of
  T296's pull request (#681).
## 2026-12-30 — Bookshop cover done, with Tophe
- Did: Tophe walked the *Done* of `specs/bookshop-cover.md` on staging
  (`sha-b96aa5a`, an image of `main`): an edition no catalogue has a
  picture for, removed then added again, had its cover from
  leslibraires.fr six seconds after the add. The spec is done and the
  feature is on `main` (#694, then #703 for S4); the Bookshop cover
  section (T299 to T302) of `agent/TASKS.md` is one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-bookshop-cover.md`,
  as the phases before it did. S4, a refused page asked again, was added
  to the spec after the first walk (#699), when the site refused about
  three requests in ten and half the attempts failed.
- Left over: the walk met no refusal that the log could show, since no
  source logs yet: the entry of the sources' warnings under *Promoted* of
  `agent/PROPOSED.md`.
## 2026-12-30 — Tidy done, with Tophe
- Did: T303, T304 and T305 are ticked; the phase *Tidy* of
  `agent/TASKS.md` is one line under *Done*. Staging runs `sha-cb26f52`,
  an image of `main`.
- Decided: their entries moved to
  `agent/archive/progress-tidy-2026-12-30.md`. T304's entry was reworded
  before its plan and on it (#705, #706): each ask of a page
  leslibraires.fr refuses logs a warning, and so does an error status
  that throws nothing, the 404 excepted. On T304's pull request (#708)
  the gotcha of the logger's name was put right, and `FetchedCover`, a
  cover with the source that gave it, was accepted as a value of the
  domain.
- Left over: `failedOn` written twice, an entry under *Tidy* of
  `agent/PROPOSED.md`. The photo scan still swallows its failures in
  silence, by T304's line: what it may log is to decide with Tophe, and
  is in no entry. The new log lines were not yet seen on staging, where
  no cover was awaited.

## 2027-01-01 — Wish list done, with Tophe
- Did: Tophe walked the *Done* of `specs/wish-list.md` on staging
  (`sha-7764986`, an image of `main`), with the second account. The spec
  is done and the feature is on `main` (#728); the Wish list section
  (T306 to T332, T334 and T348) of `agent/TASKS.md` is one line under
  *Done*.
- Decided: its entries moved to `agent/archive/progress-wish-list.md`, as
  the phases before it did. S20 was added to the spec while the tasks ran
  (#743, #746): once a wish or an add has made Libris hold an edition, the
  lookup's card goes by its id and loses its pencil. The wishes' readers
  come in no promised order and the screen sorts them; an order by a date
  is the backend's (#734).
- Left over: eight entries under *Promoted* of `agent/PROPOSED.md`, for a
  phase *Tidy*. The description of `Wishes.readers` in the contract still
  says "by display name", to reword at its next release, with Tophe.

## 2027-01-02 — Bookshelf filter done, with Tophe
- Did: Tophe walked the *Done* of `specs/bookshelf-filter.md` on staging
  (`sha-6db6dd7`, an image of `main`). The spec is done and the feature is
  on `main` (#764); the Bookshelf filter section (T335 to T347) of
  `agent/TASKS.md` is one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-bookshelf-filter.md`,
  as the phases before it did. The selector stands over the switch, as the
  mockups draw it. An id that names no bookshelf, or one that is not the
  reader's, is answered `200` with nothing, as the contract's `v1.3.0`
  says. `searchOf` stays above `pageOf` in `JdbcCatalogueEditions.kt`
  until the class is next touched, with no entry.
- Left over: three entries of this feature under *Promoted* of
  `agent/PROPOSED.md`, 13 in all, for a phase *Tidy* (#777).
  `specs/catalogue.md` still writes *Les ouvrages de toutes vos
  bibliothèques.* as the catalogue's line, Tophe's to reword.

## 2027-01-02 — T349 the names of the series with their kinds — done
- Did: the backend pins `v1.4.0`; `GET /api/v1/series-name-kinds` answers
  each name of a carried series once with its kinds, through
  `ListSeriesNameKinds`; every series answers `sharesName`, false.
- Decided: nothing the brief left open.
- Deviations from the brief: none.
- Left over: on this feature branch a series of mixed kinds still answers
  `kind` null, which `v1.4.0` refuses, until T350; `sharesName` is a
  constant of the two web answers until T352.

## 2027-01-02 — T350 one series per name and kind — done
- Did: a `Series` has a kind, and an add or a save lands on the series of
  its name and its kind; `V026` splits the series of mixed kinds; every
  series answers its own `kind`, never null, and the names alone answer a
  name once.
- Decided: nothing the brief left open. `V026` mints the ids of the new
  series with PostgreSQL's `uuidv7()`, its first use here.
- Deviations from the brief: the red of S1 *a kind the house holds* under
  the mutation of `HoldEdition` shows only after step 9, once a listed
  series answers its own kind, so that mutation was run again there.
- Left over: the one spelling of a name whatever the kind is T351's: until
  then an add under a lacking kind keeps the spelling it was sent, and a
  respelling touches the edition's own series alone. `sharesName` stays
  false until T352. The three mixed series of staging are checked by Tophe
  after the deploy.

## 2027-01-02 — T351 a name spelled one way whatever the kind — done
- Did: an add or a save that names a series under a kind the house lacks
  creates it under the spelling the house holds; a save that names the
  edition's own series otherwise spelled respells every series of that
  name. `SeriesRepository` has `findByName` and `respell`.
- Decided: `EditEdition` reads the spelling held after the respelling, so
  the name sent is then the one held, and one line serves the three
  outcomes at the price of a second read by name.
- Deviations from the brief: none.
- Left over: `sharesName` stays false until T352.

## 2027-01-02 — T352 a series says whether its name is shared — done
- Did: the series list and the page of a series answer `sharesName` true
  when the reader's catalogue, every bookshelf they belong to, holds the
  name under another kind, whatever bookshelf is asked. The rule is
  `Series.sharesNameWith`.
- Decided: the page reads the series it is about and those it compares it
  with in one `findByIds`, in place of its `findById`.
- Deviations from the brief: none.
- Left over: nothing on the backend; the screens read `sharesName` from
  T353 on.

## 2027-01-02 — T353 the series of one name listed by kind — done
- Did: the frontend pins `v1.4.0`; a series always has a kind, and the
  words and the cases for none are gone; the series of one name are listed
  livre, BD, then manga, one row each, the rows keyed by the series' id.
- Decided: nothing the brief left open.
- Deviations from the brief: none.
- Left over: `sharesName` is read by no adapter until T354.
  `specs/series-list.md` S2 still has the series of mixed kinds and the
  word *none*, Tophe's to reword.

## 2027-01-02 — T354 the kind on the row of a shared name — done
- Did: `sharesName` is read from every series Libris answers; the row of a
  series that shares its name reads its kind before its count, *Manga · 3
  tomes*, any other its count alone.
- Decided: nothing the brief left open.
- Deviations from the brief: none.
- Left over: the page of a series does not say its kind until T355, which
  has `sharesName` from the adapter and `series.kind` and
  `series.kindAndCount` in the catalogue.

## 2027-01-02 — T355 the kind in the hint of a series' page — done
- Did: the hint of a series that shares its name opens with its kind,
  *Manga · 3 tomes dans vos bibliothèques.*, any other says its count
  alone; the row of the list and the hint take their words from one
  function, `countLineOf` of `ui/components`.
- Decided: nothing the brief left open.
- Deviations from the brief: none.
- Left over: the look of the page on the Pixel is Tophe's to check. The
  series field of the form reads the kinds with T356.

## 2027-01-02 — T356 the series field read with the kind of the form — done
- Did: the form, on the lookup and on an ouvrage's page, asks the names of
  the series with their kinds; *Existante* when the house holds the name
  under the form's kind, *Nouvelle* otherwise, read again when the kind
  changes; each name is suggested once, whatever its kinds.
- Decided: nothing the brief left open.
- Deviations from the brief: its `grep "series-names"` still finds the
  `:series-names` bindings of the two views, the prop whose name the brief
  keeps; `/series-names`, the address, is found nowhere in the frontend.
- Left over: no frontend code reads `GET /api/v1/series-names` any more; its
  removal from the contract and the backend is a task of its own, as the
  spec says. The walk of the spec's *Done* is Tophe's.
