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

## 2026-12-12 — T230 The cross of a tag's catalogue asserted at 22 — done
- Did: `CatalogueView.spec.ts` holds *draws the cross at 22, inside the
  button Tous les ouvrages*, a guard green on `main` and red on
  `["24", "24"]` when the view draws `<X :size="24" />`.
- Decided: the case's open and flush sit under *When*, with no *Given*, as
  the brief's test plan writes them; width and height are asserted as one
  pair, so the red names both.
- Deviations from the brief: none.
- Left over: nothing.

## 2026-12-12 — T231 A reader's own tags named once — done
- Did: `domain/Tag.ts` picks the reader's tags in one module-private
  `mineAmong(tags)`, which `namesToSuggest` and `hasRoomForATag` both call;
  the filter on `tag.mine` is written once there.
- Decided: nothing the brief left open; `mineAmong` sits right below
  `namesToSuggest`, its first user, above `hasRoomForATag`.
- Deviations from the brief: none.
- Left over: `useSetTags`' `namesOfMine` repeats the filter, written under
  *Tidy* in `agent/PROPOSED.md`.

## 2026-12-12 — T232 The card's reading and tags written once — done
- Did: `IsbnView.vue` draws the card and the card just added through one
  `SourceEditionCard`, keyed by `answerShown`, its `#reading` slot written
  once; the step that shows them is `showReadingsAndTagsOf`.
- Decided: what differs between the two answers is one `computed`,
  `cardShown`, bound with `v-bind`, `null` when no card is shown; the
  card's `@cover-source` listener travels in it as `onCoverSource`, so the
  card just added gets none, and removing it reds six cases; the pencil's
  `#corner` reads `answerShown === 'card'` beside its own condition; the
  key is written `answerShown!`, since the element's `v-else-if` already
  excludes `null` and `vue-tsc` refuses a `null` key.
- Deviations from the brief: none.
- Left over: nothing.

## 2026-12-12 — T233 The steps that put a tag written once — done
- Did: `src/fixture` holds `typeInTheTagField` and `putTheTag`, one file
  each, the first fixtures that fire events on a mounted screen;
  `EditionPageView.spec.ts` and `IsbnView.spec.ts` import them in place of
  their own copies.
- Decided: the steps import `fireEvent` and `flushPromises` and write the
  taps themselves, as the spec's `press` did, so no `press` moves with them;
  the two imports sit after `FakeTagsApi` in the lookup's spec and after
  `normalised` in the page's, where each file's fixture imports run.
- Deviations from the brief: none.
- Left over: nothing.

## 2026-12-12 — T234 A tag's shape matched from the fixtures — done
- Did: `fixture/TagShapes.ts` holds `someTags`, exported, and `aTag`
  below it, private; `FetchTagsApi.spec.ts` and `FetchCatalogueApi.spec.ts`
  import `someTags` in place of their own copies.
- Decided: nothing the brief left open; two moves, two commits, the tags'
  spec first.
- Deviations from the brief: none.
- Left over: nothing.

## 2026-12-12 — T235 The library's names folded once — done
- Did: `library/domain/NameFolding.kt` holds the one `internal` `folded`
  and its private `COMBINING_MARKS`; `BookshelfName.kt` and `TagNames.kt`
  import it in place of their own copies.
- Decided: nothing the brief left open; two moves, two commits, the
  bookshelf's name first.
- Deviations from the brief: none.
- Left over: nothing.

## 2026-12-12 — T236 The catalogue's persistence tests split — done
- Did: `JdbcCatalogueEditionsSearchTest` holds the 45 cases that read a
  search, alone or among a tag; `JdbcCatalogueEditionsTest` keeps the 29
  of the catalogue's pages, a tag's and the first of each series.
- Decided: the moves were made by a script cutting `main`'s lines, so each
  case, helper and fixture is copied byte for byte; three moves, three
  commits, the cases without a tag first.
- Deviations from the brief: none by the run. After the review, on
  Tophe's call, the setup and the helpers both classes held moved to
  `JdbcCatalogueEditionsGivens`, which both extend; the 74 cases unchanged.
- Left over: nothing.
