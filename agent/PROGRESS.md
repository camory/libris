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

## 2026-12-31 — T306 a wish for a held edition on v1.2.0 — done
- Did: the backend pins `v1.2.0` and serves its five new operations. A
  reader wishes a held edition by its id and reads the wish on
  `GET /api/v1/wishes`, copy or not; S1 of the wish list passes.
- Decided: `WishResponse` and `ReaderWishResponse` have a file each in
  `web.wish`, since four other controllers' responses import them, as
  `ReadingResponse` and `TagResponse` do.
- Deviations from the brief: the pin was changed for step 2, its 19 reds
  read, and committed only with step 14, so that the un-skip is the one
  commit left red.
- Left over: wishing the same edition again is a `500`, the `UNIQUE` of
  `wish`, until T307. `TakeBackWish` and `AddCopyOfHeldEdition` answer a
  constant and carry `@Suppress("UnusedParameter")`, which T309 and T315
  remove. `myWish` is null and `wishes` empty in the readers' view until
  T307 and T310, `readers` empty on the page until T312.

## 2026-12-31 — T307 an edition sent whole is wished — done
- Did: `POST /api/v1/me/wishes` holds the edition and makes the wish in
  one transaction, and wishing again keeps the first instant. The lookup
  and the photo scan answer `myWish`; S2 with an ISBN and S3 pass.
- Decided: `ReadersViewOf` takes the reader's copies and answers the wish
  alone when there are none; `LookupIsbnForReader` and
  `ScanPhotosForReader` still write the empty view, for an answer Libris
  does not hold.
- Deviations from the brief: `CatalogueController`'s `foundResponseOf`,
  left with one expression, is inlined where it was called.
- Left over: the ouvrage's page and the add answer `myWish` too, and an
  add ends no wish until T314. The ouvrage's page of an edition with no
  copy is still a `404` until T308. `wishes` stays empty until T310.

## 2026-12-31 — T308 the ouvrage's page opens through the reader's own wish — done
- Did: `GET /api/v1/editions/{id}` answers an edition the reader wishes
  and has no copy of, with its series and `myWish`, no copy, no reading
  and no tag. S10 the reader's wish and S2 without ISBN pass.
- Decided: nothing; `FindCatalogueEdition` decides on the copies and on
  the wish of `ReadersViewOf`'s view, as the brief says.
- Deviations from the brief: none.
- Left over: another reader's wish opens nothing until T311, and `wishes`
  stays empty on the page until T310.

## 2026-12-31 — T309 a reader takes their wish back — done
- Did: `DELETE /api/v1/me/wishes/{editionId}` ends the reader's own wish,
  another reader's stays and the edition stays held; with no wish there it
  answers the same. S4 passes.
- Decided: nothing; the wish is found by its reader and its edition, then
  deleted by its id, as the brief says.
- Deviations from the brief: none.
- Left over: an add ends its reader's wish with T314, through the same
  `WishRepository.delete`. `AddCopyOfHeldEdition` keeps its `@Suppress`
  until T315.

## 2026-12-31 — T310 the readers' view names the others who wish — done
- Did: `ReadersView` carries the wishes of the other readers who share a
  bookshelf with the reader, whatever the roles, with or without a copy;
  the lookup, the photo scan, the page, the add and the wish made send
  them. S8 with a copy passes.
- Decided: `ReadersViewOf` reads the edition's wishes and keeps the
  others' in one private function; the reader's own is read apart.
- Deviations from the brief: `EVES_WISH` in `ApiContractTest` sits below
  `CONTRACTEERS_WISH`, not beside `EVES_READING`: it is reached there, and
  it reads `WISHED_AT`, declared in between.
- Left over: the page is still not found for a reader with neither a copy
  nor a wish of their own until T311. `readers` and the others' wishes on
  the wishes' page wait for T312.

## 2026-12-31 — T311 the page opens through a sharer's wish — done
- Did: `GET /api/v1/editions/{id}` answers an edition the reader has no
  copy of when a reader who shares a bookshelf with them wishes it, with
  its series and that wish, no copy, no reading and no tag. S8 without a
  copy and the last two cases of S10 pass.
- Decided: nothing; `FindCatalogueEdition` decides on the copies and on
  the wishes of `ReadersViewOf`'s view, as the brief says.
- Deviations from the brief: none.
- Left over: `readers` and the others' wishes on the wishes' page wait
  for T312.

## 2026-12-31 — T312 the wishes' page answers the readers who share — done
- Did: `GET /api/v1/wishes` names in `readers` the other readers who share
  a bookshelf with the reader, one with no wish included, and holds in
  `editions` their wishes beside the reader's own. S9 and S12 pass.
- Decided: nothing; who shares is one read, `readersSharingWith`, that
  `ReadersViewOf` and `ListWishes` both call, as the brief says.
- Deviations from the brief: none.
- Left over: an edition wished by several is answered once already, with
  each wish; T313 has the two orders left, the editions' and their
  wishes', the latest first.

## 2026-12-31 — T313 every wished edition once, the latest wish first — done
- Did: `GET /api/v1/wishes` answers the editions by their latest wish and
  the wishes of each edition the latest first. S11 and S13 pass.
- Decided: nothing; `ListWishes` orders the wishes it has read before it
  groups them by edition, which gives both orders, as the brief says.
- Deviations from the brief: none.
- Left over: an add ends its reader's wish with T314.

## 2026-12-31 — T314 an add ends its reader's wish — done
- Did: adding a copy, on any bookshelf the reader owns, ends their wish
  for the edition in the transaction that inserts the copy, and the add
  answers `myWish` null; the others' wishes stay. S6 on the default
  bookshelf, on another, and by another reader pass.
- Decided: nothing; `AddCopyToBookshelf` calls `TakeBackWish` inside its
  block, as the brief says.
- Deviations from the brief: none.
- Left over: the add by the edition's id ends the wish with T315, which
  also decides what the two adds share, `AddCopyToBookshelf` being at
  seven constructor arguments, suppressed.

## 2026-12-31 — T315 a copy is added by the edition's id — done
- Did: `POST /api/v1/bookshelves/{id}/editions/{editionId}/copies` puts a
  copy of a held edition, with or without ISBN, on a bookshelf the reader
  owns, ends their wish and answers as the add from the lookup. S7 and S6
  by the edition's id pass.
- Decided: nothing; the two adds share `PutCopyOnBookshelf`, which checks
  nothing and runs in its caller's transaction, as the brief says.
- Deviations from the brief: none.
- Left over: the backend of the wish list is complete; the page's add
  button is the frontend's, T332.

## 2026-12-31 — T316 the card names who wishes — done
- Did: the frontend is on `v1.2.0`; the lookup and the photo scan answer
  the reader's wish and the others', and the card says them in one line
  under its bookshelf rows. S8 of the frontend passes.
- Decided: nothing; the wishes read before an add are forgotten once the
  add is made, as the brief says.
- Deviations from the brief: none.
- Left over: how the line looks, in light and in dark, is not seen in the
  sandbox and waits for Tophe's eye. The card has no way yet to wish.

## 2026-12-31 — T317 a wish from the lookup's card — done
- Did: under the lookup's card of an ouvrage the reader has no copy of, a
  square beside the add wishes the edition whole; the card then stands for
  a held edition, says the wishes answered and shows the square as wished.
  S1 and S2 from the card pass.
- Decided: `IsbnView` holds one `useWishEdition` for the screen, not one
  per lookup as the add's: nothing shown is read from its state but the
  spinner.
- Deviations from the brief: step 16, a guard there, was a red of its own,
  step 15 having sent no cover's source first; the red is the one its
  mutation gives.
- Left over: a tap on the square as wished does nothing until T318; the
  running app has no client for the wish until T321, a tap there fails in
  silence until T330 gives it its sentence. A lookup started while a wish
  is sent can receive its answer until T331. The look of the square, light
  and dark, waits for Tophe's eye.

## 2026-12-31 — T318 a wish taken back from the lookup's card — done
- Did: a tap on the square as wished, under the lookup's card, takes the
  wish back by the edition's id with no question; the square offers to
  wish again and the card names the others alone. S4 from the card passes.
- Decided: `IsbnView` holds `editionId`, the id of the edition its card
  stands for, and `held` is read from it, so the two cannot disagree; the
  add's answer gives it too, once the copy it added is removed.
- Deviations from the brief: none.
- Left over: a take-back that fails says nothing until T330; the add, the
  magnifier and the ways in stay open while one is sent until T331; the
  running app has no client for the wishes until T321. A bug of `held`
  after a second lookup, older than this task, is in `agent/PROPOSED.md`.

## 2026-12-31 — T319 a wish from the form — done
- Did: under the lookup's form, a square beside the add wishes the edition
  as corrected, with the cover chosen, with or without an ISBN; the card
  then takes the form's place. On the form of an ouvrage already wished it
  takes the wish back, the form staying. S2 from the form and from a form
  with no ISBN pass.
- Decided: nothing; the add and the wish share the form's one check,
  `checkedEdition`, as the brief says.
- Deviations from the brief: none.
- Left over: a wish that fails leaves the form in silence until T330; the
  add, the magnifier and the ways in stay open while one is sent until
  T331. On the lookup's card of a held edition with no ISBN, an add or a
  new wish sends the edition whole and Libris holds it twice: a question
  for Tophe, in the pull request.

## 2026-12-31 — T320 the wish on the page of an ouvrage with no copy — done
- Did: the page answers at `/wishes/editions/{id}` too. With no copy of
  the reader's it names who wishes, shows neither reading nor tags, and
  docks a square that wishes the edition by its id and takes the wish
  back. S1 and S4 from the page pass.
- Decided: nothing; the page keeps the wishes it found in a ref of its own
  and changes it on an answer, so a save leaves them as they are.
- Deviations from the brief: steps 5 and 6 are one commit. Step 17's commit
  holds its test alone: two shell batches ran at once and the `git checkout`
  of a mutation took its implementation away; it is the `fix` commit after
  the guards. The branch was red on that one test in between.
- Left over: the running app has no client for the wishes until T321; a
  wish that fails says nothing until T330; nothing else is held while one
  is sent until T331; the add beside the square is T332. With a copy the
  page has neither line nor square, T334. The place of the square and its
  hairline wait for Tophe's eye.

## 2026-12-31 — T321 four tabs, and the wishes' page — done
- Did: the tab bar holds four tabs alike, the wishes' last and no circle;
  `/wishes` shows its title and says to try again later when Libris does
  not answer; the running app has the wishes' client, so the squares drawn
  since T317 reach Libris. S16 on the wishes' page passes, S18 is proven.
- Decided: nothing.
- Deviations from the brief: none.
- Left over: the page shows its title alone while the wishes come and once
  they have come, until T322 draws the rows and their skeletons and T325
  the empty state. The four columns and `accent` against `muted`, light
  and dark, wait for Tophe's eye.

## 2026-12-31 — T321 four tabs, and the wishes' page — reworked
- Did: `FetchWishesApi.spec.ts` covers the `400` of the wish by the id, the
  last response of its operations with no case; `AppTabBar` draws its four
  tabs from one list and one `v-for`.
- Decided: nothing of ours. The reviewer's verdict on #747 held that every
  response an operation declares has its case, the shared `problemOf` or
  not, where the brief had left that `400` out; the gate counts 1649.
- Deviations from the brief: that case, which its *Not to be written*
  excluded; green at once, proven by a mutation.
- Left over: nothing new.

## 2026-12-31 — T322 the wishes of everyone, newest first — done
- Did: `/wishes` shows one row per ouvrage wished, the latest wish first, a
  link to its page under `/wishes`, with who wishes it, the reader last as
  *moi*, and since when; three skeletons stand while it loads. S11 passes.
- Decided: the gift is centred against words that wrap, as the mockup D8
  draws it.
- Deviations from the brief: none.
- Left over: nothing stands under the title when nobody wishes anything,
  until T325; the *Dans …* lines are T323, the reader's line T324. A page
  left open past midnight keeps its words until it is opened again. The
  row, the gift against a line that wraps and the skeletons, light and
  dark, wait for Tophe's eye.

## 2026-12-31 — T323 a row says the ouvrage is in the catalogue — done
- Did: under who wishes it, a row of `/wishes` says *Dans* and the name of
  each bookshelf of the reader's holding a copy, by name, the book before
  the words; a row with no copy says nothing of it. S13 passes.
- Decided: nothing.
- Deviations from the brief: none.
- Left over: the reader's line and the rows of one reader are T324, the
  empty state T325. The lines, light and dark, and a long bookshelf's name
  that wraps wait for Tophe's eye.

## 2026-12-31 — T324 the reader in the address chooses whose wishes show — done
- Did: `/wishes?reader={id}` shows the wishes of that reader alone, their
  latest first, and a line under the title reads whose they are, *Moi* or
  *Tous les lecteurs* included. S12 the tab tapped again passes.
- Decided: a name too long for the line is cut with an ellipsis, the box
  keeping its height; no document says it.
- Deviations from the brief: the case of the view that counts no skeleton
  is renamed *shows neither message nor skeleton once the wishes have
  come*, its old title saying the message alone.
- Left over: a tap on the line does nothing until T326 brings the list; a
  chosen reader with no wish shows the line alone until T325. The line's
  name, *Lecteur*, does not tell a screen reader who is chosen: a question
  for Tophe, in the pull request. The line, light and dark, waits for
  Tophe's eye.

## 2026-12-31 — T325 no wish to show — done
- Did: when nobody whose wishes show wishes anything, `/wishes` keeps the
  reader's line and says under it, below a gift, what will fill the page:
  for everyone, *Moi* or the reader chosen by name. S15 passes.
- Decided: nothing.
- Deviations from the brief: none in the approach. The commit of *Moi*'s
  sentence also wrote the new sentences under `catalogue` and `series` in
  `i18n.ts`, a replace too wide; the `fix` commit two later takes them out.
- Left over: *de* stays whole before a vowel, *Les souhaits de Alice*, a
  question for Tophe in the pull request. The markup of the empty state,
  written a third time, is in `agent/PROPOSED.md`. The gift and the
  sentence on two lines, light and dark, wait for Tophe's eye.

## 2026-12-31 — T326 the reader chooses in the list — done
- Did: the line *Lecteur* opens over the rows the list of readers, *Tous
  les lecteurs*, *Moi*, then those who share by name, the chosen one
  checked; a tap chooses and writes the address. S12 passes whole.
- Decided: a name too long for its row is cut with an ellipsis, as on the
  line; no document says it.
- Deviations from the brief: none.
- Left over: what a row of the wishes opens and the wishes asked anew on
  the way back are T334. U07 does not name this list among the uses of 22:
  words are proposed in the pull request. The list over the rows, its
  scroll past eight readers, a long name, the outline and the chevron,
  light and dark, wait for Tophe's eye.

## 2026-12-31 — T327 the add names the default bookshelf — done
- Did: on `/isbn`, under the card and under the form, the add reads the
  name of the reader's default bookshelf after the library and its plus,
  and is named *Ajouter à* and that name. S19 passes.
- Decided: nothing.
- Deviations from the brief: the case on the glyph also asserts that the
  library stands before the name. The other specs' scenario tests find the
  add by its new name, 29 lines, by Tophe's word for this task alone.
- Left over: *Enregistrer* and the add without a name have 12 of side
  padding too, which shows on neither. The name cut with an ellipsis,
  *Bibliothèque de Christophe* at 360 beside the wish's square, and the
  mark, light and dark, wait for Tophe's eye. The sentences of the other
  specs still say *Ajouter à ma bibliothèque*.

## 2026-12-31 — T328 wishing an ouvrage of the catalogue asks first — done
- Did: on `/isbn`, the card of an ouvrage with a copy has the wish's square
  too, and its tap puts *Vous avez déjà cet ouvrage. L'ajouter à vos
  souhaits ?* in the place of the two buttons, the cross and the check at
  its right. S5 passes, the check and the cross.
- Decided: nothing.
- Deviations from the brief: none in the approach. A `style` commit moves
  the question's words below the other fixtures of `IsbnView.spec.ts` and
  formats them, two commits after they came in.
- Left over: a tap during an add, and a lookup or an add while the wish is
  sent, are T331; the sentence of a wish that fails is T330. The question
  at 360, its sentence on two lines and its cross and check on the first,
  light and dark, waits for Tophe's eye.

## 2026-12-31 — T329 the card after an add shows the wish gone — done
- Did: on `/isbn`, the card of an ouvrage just added names who still wishes
  it, as the add's answer says, and keeps the add and the wish's square
  under it, whose tap asks first. S6, bookshelf S2 and edition-form S5 pass.
- Decided: `IsbnView` holds one card, whose edition, cover, copies and
  wishes become those of the add, in place of a second state beside it. A
  second add from it sends what the first sent and counts one more copy.
- Deviations from the brief: none in the approach. The mutation of step 8
  reds its own case alone, not the removal's too.
- Left over: for a book with no ISBN, a second add from that card, as a
  wish there, makes a second edition; and once the copy added is then
  removed, taking that wish back goes to the edition of the add. Both wait
  for Tophe with the question *A wish after an add* of `agent/TASKS.md`.
  The sentence of a wish that fails is T330, the buttons held while the
  other is sent T331. The card, light and dark, waits for Tophe's eye.

## 2026-12-31 — T330 a wish Libris does not answer — done
- Did: a wish or a wish taken back that fails says *Erreur lors de
  l'enregistrement, veuillez réessayer plus tard.* over the buttons, on the
  lookup's card, in its form and on the ouvrage's page, the square as it
  was. S16 a wish, a wish taken back pass.
- Decided: on the page the pencil forgets a failed take-back as it does a
  failed wish, by the one function the page of another ouvrage calls.
- Deviations from the brief: none.
- Left over: U05 says a screen answers under the control that asked, and
  the wish's sentence stands over it: words are proposed in the pull
  request. An add and a wish tapped while the other is sent may still both
  fail and show two sentences, until T331 holds the buttons. The sentence
  at 360, light and dark, on the card, in the form and on the page, waits
  for Tophe's eye.

## 2026-12-31 — T330 a wish Libris does not answer — reworked
- Did: on the ouvrage's page, a wish that fails while the form shows is
  forgotten once the edition is saved, as one that failed before the pencil
  already was. The two cases of another ouvrage's page share one mount.
- Decided: nothing of ours. The reviewer's verdict on #756 held the save to
  forget too, beside the pencil, where the brief had the pencil alone.
- Deviations from the brief: two cases more than its plan, the gate counts
  1752. One is a guard on the pencil, *forgets the failed wish once the form
  is cancelled*: with the save forgetting too, no other case proved it.
- Left over: the overlap left to T331 is wider than the entry above says,
  one failure is enough. The add tapped, then the square: the wish fails,
  the add succeeds, and the card just added keeps the wish's sentence over
  its buttons. On the page, a wish still on its way when the save is
  answered says its failure when it comes, over its square.

## 2026-12-31 — T331 nothing starts while a wish or an add is sent — done
- Did: on `/isbn`, a wish or a take-back on its way holds the add, the
  square, the magnifier, the go key and the ways in; an add on its way
  holds the square too, its question included. S17's two tests pass.
- Decided: nothing of ours. As the brief says, the held button keeps its
  name, its glyph and its full colour: only the button tapped spins.
- Deviations from the brief: none.
- Left over: the ouvrage's page holds nothing yet between an add and a
  wish, which is T332. The line of buttons with a wish on its way, then
  with an add on its way, light and dark, waits for Tophe's eye: no mockup
  shows the held add, and U04 does not say that it stays undimmed.

## 2026-12-31 — T332 a wish becomes a copy from the ouvrage's page — done
- Did: the page of an ouvrage the reader has no copy of offers the add
  beside the wish's square, asked by the edition's id, and shows the copy,
  the reading, the tags and who still wishes from the answer. S7 and S10,
  the page and its form, pass.
- Decided: nothing the brief left open.
- Deviations from the brief: `addStateOf`, the state an add's answer gives,
  is shared from `useAddCopyToBookshelf.ts` in place of a second mapping.
  Step 6's case also asserts that no body is sent.
- Left over: a reader's own wish beside a copy is named with no square to
  take it back, until T334. A wish answered after another ouvrage's page
  came names the reader there, older than this task: `agent/PROPOSED.md`.
  T348 can take `useAddCopyOfHeldEdition` for the lookup. The page, light
  and dark, at rest, with an add on its way and with its failure, waits
  for Tophe's eye.

## 2026-12-31 — T348 what follows a lookup's wish is the same ouvrage — done
- Did: on `/isbn`, once a wish or an add has made Libris hold the edition,
  the card has no pencil and its next add, wish and take-back are asked by
  that edition's id, with or without an ISBN. S20's five tests pass.
- Decided: `IsbnView` keeps that id apart from the lookup's, until the next
  lookup or the next answer of the photos. Beside the by-id use cases, the
  view forgets an add, or a wish and its take-back, in one function each.
- Deviations from the brief: none in the approach. A `refactor` commit
  gathers what forgets a wish.
- Left over: the pencil no longer comes back when the copy just added is
  removed, where two cases of `IsbnView.spec.ts` expected it: for Tophe's
  eye.

## 2026-12-31 — T348 what follows a lookup's wish is the same ouvrage — reworked
- Did: on `/isbn`, a wish or a take-back that failed, whole or by id, is
  forgotten once a copy is removed from the card, as a failed add was.
- Decided: nothing of ours. The reviewer's verdict on #759 amends nothing:
  the brief's criterion on failures already named the removed copy for the
  wish too, where its test plan tried it on the add alone.
- Deviations from the brief: one case more than its plan, *forgets the
  failed wish for the edition it added once that copy is removed*; the gate
  counts 1805.
- Left over: nothing new. The entry above no longer says that the wish's
  sentence stays.

## 2026-12-31 — T334 a row opens the ouvrage's page — done
- Did: on the ouvrage's page, a reader with a copy and a wish finds the
  square alone at the right of the docked line, takes the wish back there,
  and reads its failure over it. S14's three cases pass.
- Decided: nothing the brief left open.
- Deviations from the brief: none in the approach. The commit of step 5
  lacks an import and is red; the commit after it adds it. A `refactor`
  commit puts `forgetFailedWish` below its new first user.
- Left over: the page with a copy and the wish, at rest, spinning and
  failed, light and dark, waits for Tophe's eye, beside
  `specs/wish-list/13-page-copy-and-wish.jpg`.
