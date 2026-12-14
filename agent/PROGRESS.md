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

## 2026-12-13 — T237 the latest ouvrages on v0.22.0 — done
- Did: the backend pins `v0.22.0`; `GET /api/v1/me/latest-books` answers,
  through `ListLatestEditions` in `CatalogueController`, the reader's
  ouvrages once each, the latest copy on their bookshelves first.
- Decided: the order is read from the reader's copies alone
  (`findByBookshelfIds`, sorted by `addedAt`, edition ids `distinct()`),
  then handed to `heldEditionsOf`, so no other port and no finder.
- Deviations from the brief: none.
- Left over: ties and the bound of ten (S5, S6) are T238's, still
  `@Disabled("home")`; the whole catalogue is read in memory until T238's
  query port.

## 2026-12-13 — T238 ten latest ouvrages, ties in catalogue order — done
- Did: `CatalogueEditions.findLatest(readerId, size)` answers, from one
  statement, the reader's editions by their latest copy on the reader's
  bookshelves, then in catalogue order, bounded; `ListLatestEditions`
  asks it for ten and hands the ids to `heldEditionsOf`. S5, S6 run.
- Decided: the latest instant is a grouped subquery over `copy` and
  `membership`, joined to `RANKED`, so nothing groups on the
  nondeterministic collation's columns and the order reuses `findPage`'s
  keys, the id last. The ten is `LATEST_SIZE`, private to the use case.
  The step 6 ids are `LEAST_OF_THREE`, `MIDDLE_OF_THREE`,
  `GREATEST_OF_THREE`; the first draw read red, no reorder needed.
- Deviations from the brief: the fixed ids sit after `ADDED_AT`, itself
  after `GREATER_TWIN`, since step 2's case reaches `ADDED_AT` first; the
  scenarios went green with step 7, before step 8's guard.
- Left over: nothing; the frontend tasks T239 on wait for T238 deployed.

## 2026-12-13 — T239 the strip Derniers ajouts — done
- Did: the home page asks `latest()` once, through `useListLatestBooks`,
  and draws the answer with `BookStrip` between the reading lists and
  *Mes bibliothèques*, nothing until Libris answers. S1, S8 (two cases)
  and S9 run.
- Decided: `BookStrip` keeps the covers that failed in a `reactive` set
  of ids, one per strip, rather than a cover component of its own; the
  sideways scroll is `-mr-5 pr-5 overflow-x-auto` and
  `[scrollbar-width:none]`, read in `dist/assets` after `npm run build`.
  `home.latest.label` arrived with the view's step, its first user.
- Deviations from the brief: none.
- Left over: the strip's layout on the Pixel (the bleed to the screen's
  edge, the two lines, the scroll without a bar) is Tophe's to look at;
  T240 turns the reading lists into strips, T241 the failure, T242 the
  words in two parts.

## 2026-12-13 — T243 under a cover, the words go by kind — done
- Did: `BookStrip` reads the words under a cover from
  `home.strip.words.${kind}`, `{title}` for a livre and a BD, `{name}
  {volume}` for a manga; S1 runs, `home.strip.volume` is gone.
- Decided: the three local fixtures of `BookStrip.spec.ts` sit at the
  file's end in the order the cases reach them, each with an id of its
  own; the livre's entry was written with the BD's at step 2, so step 3
  was a guard, as the brief expected.
- Deviations from the brief: none.
- Left over: T240 turns the reading lists into strips over this
  `BookStrip`, T241 the failure, T242 the name and number in two parts.

## 2026-12-13 — T240 the reading lists as strips — done
- Did: the home page draws *En cours* then *À lire* with `BookStrip`,
  each list whole in the order Libris answers, *Voir tout* and
  `home.readings.seeAll` gone; S7 and three S8 cases run.
- Decided: the view keeps no length check of its own: `BookStrip` draws
  nothing for `[]`, and *draws no block for a state with no ouvrage* and
  ReadingScenarios' *S7 … the block À lire alone* stay green on it. The
  `v-else-if` template stays as the strips' wrapper, the failure before.
- Deviations from the brief: none.
- Left over: the strips' layout on the Pixel is Tophe's to look at; T241
  the latest ouvrages' failure, T242 the series' name and number in two
  parts.

## 2026-12-14 — T241 the latest ouvrages unavailable — done
- Did: `useListLatestBooks` answers `unavailable` when `latest()`
  rejects; `HomeView` draws `home.latest.error` through `FailureMessage`
  in the strip's place, unless the readings' message already stands.
  S10 runs, its three cases, with no *Unhandled Rejection* left.
- Decided: the shared order helper of the view spec is `precedes(first,
  second)`, after the file's last helper, its first user being the first
  of the three new cases, which sit after the file's others. The message
  and the strip are one `v-if`/`v-else-if` pair, so the two never show
  at once.
- Deviations from the brief: none.
- Left over: the message's place on the Pixel is Tophe's to look at;
  T242 the series' name and number in two parts.

## 2026-12-14 — T242 the series' name cut before its number — done
- Did: under a cover, `BookStrip` draws a manga's series' name and its
  volume number as two slots of `home.strip.words.${kind}` through
  `<i18n-t>`, the name clamped at two lines, the number apart after it;
  a title stays one `<p>` clamped at two lines.
- Decided: the `<i18n-t>` also fills the `title` slot, so a BD or a livre
  of a series with a number takes its `{title}` entry the same way and the
  component never branches on the kind; `wordsOf` and `useI18n` left the
  script. The row is `flex items-end gap-1`, the number `shrink-0`.
- Deviations from the brief: none.
- Left over: the cut on the Pixel (a long name, a long title, in the three
  strips) is Tophe's to look at.
