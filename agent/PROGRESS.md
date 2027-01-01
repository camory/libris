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

## 2027-01-01 — T335 the catalogue narrowed to a bookshelf — done
- Did: the backend pins `v1.3.0`. `GET /api/v1/editions?bookshelf=` answers
  the reader's editions with a copy on that bookshelf, in the catalogue's
  order and pages, and an empty page for a bookshelf that is not theirs.
- Decided: nothing beyond the brief.
- Deviations from the brief: none.
- Left over: `bookshelf` with `q` or `tag` is answered as without it until
  T336. `GET /api/v1/series` checks that `bookshelf` is an id and ignores
  it, in a parameter named `ignored` that T337 renames when it uses it.

## 2027-01-01 — T335 the catalogue narrowed to a bookshelf — reworked
- Did: `CatalogueController` holds the query parameter `bookshelf` as
  `bookshelfId`; nothing changes on the wire. The gotcha on
  `TooManyFunctions` names `JdbcCatalogueEditions`, at 10 functions.
- Decided: nothing; the reviewer's verdict on #763 amends no part of the
  brief, whose `bookshelf` is the parameter's name on the wire.
- Deviations from the brief: none.
- Left over: T337 meets the same point in `SeriesController`, where
  `ignored` becomes `bookshelfId`.

## 2027-01-01 — T336 the search within a bookshelf — done
- Did: `GET /api/v1/editions` narrows `q`, `tag`, `bookshelf` and `after`
  together; words and an ISBN are searched on the bookshelf alone, and the
  nearest matches are looked for there when the words find nothing there.
- Decided: `pageOf` binds the tag and the bookshelf in every page's
  statement, null when the filter holds none, so only `narrowingTo` tells
  the filters apart.
- Deviations from the brief: none.
- Left over: nothing; `GET /api/v1/series` still ignores `bookshelf`, until
  T337.

## 2027-01-01 — T337 the series of a bookshelf — done
- Did: `GET /api/v1/series?bookshelf=` answers the series with an edition on
  that bookshelf, each with the count and the kind of its editions there,
  and none for a bookshelf that is not the reader's.
- Decided: nothing beyond the brief.
- Deviations from the brief: none.
- Left over: the cover is still that of the first edition of the whole
  catalogue, so `coverUrl` is null on a bookshelf without that edition,
  until T338.

## 2027-01-01 — T338 the cover of a series on its bookshelf — done
- Did: `GET /api/v1/series?bookshelf=` gives each series the cover of the
  first of its editions on that bookshelf, as a shelf reads; without
  `bookshelf`, and on the page of a series, the cover is the one of before.
- Decided: nothing beyond the brief.
- Deviations from the brief: none.
- Left over: nothing on the backend, whose scenarios of `bookshelf-filter`
  all run; the frontend starts with T339.

## 2027-01-01 — T339 the selector lists the reader's bookshelves — done
- Did: over the ouvrages' switch, a reader of several bookshelves sees the
  selector *Bibliothèque* and opens the list of every one of them. The
  frontend pins `v1.3.0`; U04 names the bookshelf beside the wishes' reader.
- Decided: nothing beyond the brief.
- Deviations from the brief: three cases of `ChoiceLine.spec.ts` changed
  their title, a choice handed up in place of a reader; their bodies did
  not.
- Left over: the choice narrows nothing until T340, and the address forgets
  it until T341. The selector was not seen on a screen. `specs/catalogue.md`
  still writes the hint *Les ouvrages de toutes vos bibliothèques.*, to
  reword with Tophe.

## 2027-01-01 — T340 the ouvrages of the bookshelf chosen — done
- Did: a bookshelf chosen in the selector lists its ouvrages, page after
  page, and *Toutes les bibliothèques* the whole catalogue again; the rows
  stay until the answer, and a late one changes nothing.
- Decided: nothing beyond the brief.
- Deviations from the brief: none.
- Left over: a bookshelf with no copy reads the whole catalogue's empty
  sentence, with no search box, until T342; words searched are not narrowed
  until T343. The narrowed list was not seen on a screen.

## 2027-01-01 — T341 the address keeps the bookshelf — done
- Did: a bookshelf chosen is written in the address, beside the words, and
  an address with one opens narrowed to it, back from an ouvrage's page
  too; the *Catalogue* tab opens every bookshelf.
- Decided: *Toutes les bibliothèques* tapped over an address whose id is not
  the reader's takes that id out of the address, a choice like any other.
- Deviations from the brief: none.
- Left over: words and a bookshelf in one address are searched in the whole
  catalogue until T343, and the switch to the series forgets the bookshelf
  until T346. The way back was not tried on a phone.

## 2027-01-01 — T342 a bookshelf with no copy — done
- Did: a bookshelf chosen with no copy on it reads *Les ouvrages de Bureau
  apparaîtront ici.* under the selector, the switch and the search box, and
  the answer to words typed there takes the sentence's place. U05 holds the
  sentence.
- Decided: nothing beyond the brief.
- Deviations from the brief: none.
- Left over: words typed over an empty bookshelf are searched in the whole
  catalogue until T343; the series' side is T345. The screen was not
  compared with its mockup.

## 2027-01-01 — T343 the words searched in the bookshelf — done
- Did: words typed with a bookshelf chosen are searched there, their next
  pages too; an address with both opens on them, the box emptied shows the
  bookshelf's ouvrages, and one change of the address asks one search.
- Decided: `CatalogueView` follows its three props in one watcher, in place
  of one each. A tag that changes lists the choice at once through
  `narrowTo`, so a tag left for a bookshelf does not ask the whole catalogue
  first.
- Deviations from the brief: none.
- Left over: the sentence of words that find nothing does not name the
  bookshelf until T344, and the series' side is T345 to T347. The screen was
  not seen on a phone.

## 2027-01-01 — T344 the search's sentence names the bookshelf — done
- Did: words that find nothing on the bookshelf chosen read *Aucun ouvrage
  ne correspond à « prince » dans Salon.*, over the nearest matches and
  their error too, until the next answer; every bookshelf chosen, or a
  reader of one, reads the search's own sentence. U05 holds the sentence.
- Decided: in `CatalogueView` one function, `bookshelfNamed`, finds a name
  by its id for this sentence and the empty bookshelf's.
- Deviations from the brief: none.
- Left over: the series' sentence is T347's. The screen was not seen on a
  phone.

## 2027-01-01 — T345 the series narrowed to a bookshelf — done
- Did: a bookshelf chosen on the series lists its series alone, kept in the
  address beside the words; one with no series reads *Les séries de Bureau
  apparaîtront ici.* under the search box. U05 holds the sentence.
- Decided: the selector is one component, `BookshelfChoice`, for both views,
  and `bookshelvesToChoose` in `domain` says which bookshelves it offers.
  `SeriesView` asks through a watcher on the bookshelf chosen.
- Deviations from the brief: none.
- Left over: the switch between ouvrages and series forgets the bookshelf
  until T346, and the sentence of words that find nothing does not name it
  until T347. The screen was not seen on a phone.

## 2027-01-01 — T346 the switch keeps the bookshelf — done
- Did: the switch leads to the bookshelf chosen, from the ouvrages to the
  series and back, the words left behind; a series' row reads its name and
  its count apart, and a cover that failed no longer hides the next one.
- Decided: nothing beyond the brief.
- Deviations from the brief: none.
- Left over: the sentence of words that find no series does not name the
  bookshelf until T347. The screen was not seen on a phone.

## 2027-01-01 — T347 words that find no series of the bookshelf — done
- Did: words that find no series of the bookshelf chosen read *Aucune série
  ne correspond à « gaston » dans Salon.*, until the next answer; every
  bookshelf chosen, or a reader of one, reads the box's own sentence. U05
  holds the sentence.
- Decided: in `SeriesView` one function, `bookshelfNamed`, finds a name by
  its id for this sentence and the empty bookshelf's, as in `CatalogueView`.
- Deviations from the brief: none.
- Left over: the *Done* of `specs/bookshelf-filter.md` is Tophe's walk. The
  screen was not seen on a phone.
