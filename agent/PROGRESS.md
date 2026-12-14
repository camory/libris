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

## 2026-12-14 — T244 The names of a reader's own tags taken from the domain — done
- Did: `domain/Tag.ts` exports `namesOfMine(tags)`, the one filter on
  `mine`; `namesToSuggest`, `hasRoomForATag` and `useSetTags`' `put` and
  `remove` go through it; `mineAmong` and the use case's own copy are gone.
- Decided: nothing; the brief's two moves, two commits, as written.
- Deviations from the brief: none.
- Left over: nothing; T245 is next in the phase *Tidy*.

## 2026-12-14 — T245 A cover's height of 149 written one way — done
- Did: `CoverChoice`, `SourceEditionCardSkeleton` and
  `HeldEditionCardSkeleton` write a cover's height `h-37.25`, as
  `BookStrip` does; no `149px` is left under `frontend/src`.
- Decided: nothing; the brief's two moves, two commits, as written.
- Deviations from the brief: none.
- Left over: the covers on the card, the form and the two skeletons are
  left to Tophe's eye, the built rule standing as the proof of the 149.
