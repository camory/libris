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

## 2026-12-08 — T212 Tags on v0.21.0, the thinnest answer — done
- Did: the backend pins `v0.21.0`; `TagName`, `tagListOf`, `SetTags`,
  `ListTagNames` and `TagController` answer tags as none and no such
  ouvrage; the catalogue's `tag` answers an empty page. S8 runs and passes.
- Decided: `tagListOf` answers null alone, so `tagListErrorOf`, beside it
  in `TagList.kt`, picks the code (`too-many-tags` past ten texts,
  `not-a-tag-name` otherwise) from the same bound; codes are not asserted.
  `TagResponse` arrived bare at step 16 and gained `from` with
  `HouseholdTag` at step 17, where `Kept` needs it.
- Decided: `8d2b138e`, a refactor naming the 30-character bound, which
  detekt's `MagicNumber` refused after step 4.
- Deviations from the brief: the verifier emits no `auto: body type
  mismatch` for the tags PUT, whose body is an array, so `tests=` goes
  from 57 to 63; noted in `every-run.md`. Step 15 gave `catalogueAnswers`
  its fourth `any()` and the controller a `null` tag, since the new
  parameter broke both at compilation; step 17 reads `tag`.
  `ApiContractTest`'s `NoSuchEdition` stub is all matchers, since raw
  values beside `any()` threw `InvalidUseOfMatchersException`.
- Deviations from the brief: the run handed off twice, after step 12 and
  before the pull request; `107b946c` ticked T212 and the handoff commit
  un-ticked it, the tick returning with this entry.
- Left over: T213 to T219 keep, answer and narrow by tags behind the same
  use cases; `SetTags` and `ListTagNames` answer constants until then.

## 2026-12-08 — T212 Tags on v0.21.0, the thinnest answer — reworked
- Did: `notATagName` sits below `books`, its one user; `TagList.of`, in
  `TagList.kt`, answers `Names` or `Refused(error)` in one decision, in
  place of `tagListOf` and `tagListErrorOf`; `TagName`'s pattern carries
  `(?U)`, so a no-break space first or last is refused.
- Decided: the reviewer's verdict of 2026-12-08 settled the stepdown place
  of `notATagName` (blocking) and asked for the sealed result and `(?U)`
  (suggestions, applied); Tophe left no review.
- Deviations from the brief: the sealed type is `TagList` with the decision
  on its companion, `TagList.of`, not a top-level `tagListOf`, since detekt's
  `Filename` refuses a file of one class named otherwise. Java's engine
  still reads two characters differently from ECMAScript under `(?U)`:
  U+FEFF at either end is a name here and not in the contract, U+0085 is
  refused here and accepted there; noted in the PR, left as is.
- Left over: nothing.

## 2026-12-09 — T213 A reader puts and removes their tags — handoff
- Done: steps 1 to 20, one commit each; all eight live `TagsScenarios` pass, 13 stay skipped; `ApiContractTest` `tests="63"` before step 1 and after step 20. Self-review of `git diff main...HEAD`: nothing to change.
- Next: step 21 only: gate, tick T213, rewrite this entry as the diary entry, PR. Step 1's red: S1 at `TagsScenarios.kt:48`, the set's `404`; S2 and S7's four cases at `hasSetTags`.
- Guards: step 7, bound mutated to `1 until MOST_NAMES`, red `Expected value to not be null, but was null.`; step 8, `takeIf` before `toSet()`, same red on `eleven names, two of them equal, are a list of ten`; step 14, `reader_tags.reader_id` dropped from the find's `WHERE`, red `Expected null but actual was ReaderTags(...)`. Step 19 also mutation-checked: `emptyList()` for the tags, red `expected:<[HouseholdTag(name=TagName(value=manga), mine=true)]> but was:<[]>`.
- Deviations: step 9 also turned `ApiContractTest`'s two `setTags` list matchers into `any()` and `SetTags`' parameter into `TagNames?`, for compilation; `TagListTest`'s first case lost ", in order". Step 10 added the adapter to `JdbcSliceTest`'s `@Import`. Step 11 updates to `coup de cœur` alone, since before step 13 a name inserted again hit `tag_name_unique`.
- Deviations: `SetTags` took `bookshelves` and `copies` at step 16, not 15, since detekt's `UnusedPrivateProperty` fails a collaborator no case reads; step 19 gave `ApiContractTest`'s `Found` empty `tags` for compilation, and step 20 put in the two tags. `remove` runs outside a transaction (one finder, one delete).
- Note for the PR: two commit subjects are past 72 characters (step 14 `5e43a43b`, step 15 `81632640`); history stays as it is. Three handoffs: after steps 5, 14 and 20.
- Red now: nothing.
