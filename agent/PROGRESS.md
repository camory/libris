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

## 2026-12-19 — T246 The go key starts the search — done
- Did: `IsbnView`'s field sits in a form whose submit serves the go key
  and asks nothing while a lookup runs; the magnifier is the shared
  `IconButton` inside the field, the scan square beside it, `ScanBarcode`
  on and off. *S1* and *S4, the go key during a lookup* run.
- Decided: the check "nothing while a lookup runs" sits in the submit's
  `searchFromTheKey`, not in `search`, as the brief says, so that a
  barcode read during a lookup stays T248's to settle. The square on is
  `bg-accent text-white` with no outline, off `border-[1.5px]
  border-border bg-surface text-accent`, both 50 square; the magnifier
  lost the old button's `disabled:opacity-70`, U04 asking no dim of the
  spinner.
- Deviations from the brief: step 4's mutation (the submit asking the
  port with the digits typed) reds the case on *ISBN invalide* missing,
  before its `asked`, and reds step 2's case too. The refactor of step
  5 got its own commit, and a format commit followed step 6's case.
- Left over: the look of the line against mockups 1, 2, 3 and 7, and
  whether the Pixel's numeric keyboard shows a go key, are Tophe's on
  the Pixel; the go key during an add still starts a lookup until T248.

## 2026-12-19 — T247 Libris does not answer the lookup — done
- Did: `IsbnView`'s `search` shows *Erreur lors de la recherche, veuillez
  réessayer plus tard.* (`isbn.error`) through `FailureMessage` when its
  lookup rejects, the field keeping its text. *S2* runs.
- Decided: nothing beyond the brief; the sentence is set after the check
  that drops a replaced lookup, as the brief says, so an old failure never
  lands under the next card.
- Deviations from the brief: none.
- Left over: the look of the state against mockup 6 is Tophe's on the
  Pixel; the look-up again after an add still fails silently, Tophe's to
  say (PROGRESS, 2026-12-04).

## 2026-12-19 — T248 Nothing starts while a lookup or an add runs — done
- Did: `IsbnView`'s `search` and `toggleCamera` refuse while a lookup or
  an add runs (`busy`), and the magnifier and the scan square are
  `disabled` then. *S4*'s five cases run.
- Decided: the refusal of the go key moved from T246's `searchFromTheKey`
  into `search`, which the form's submit now calls directly, as the
  brief's *Risks* asks; one `busy` computed serves the two handlers and
  the two `disabled`. The removal of the check of a replaced lookup and
  the gathering into `busy` are two `refactor:` commits.
- Deviations from the brief: steps 4 and 5 red first on the square's
  `disabled`, the first Then of their cases, before `readsInto`.
- Left over: the look of the refused square and magnifier, which keep
  their colours, is Tophe's on the Pixel; S3 is T249's.

## 2026-12-19 — T249 A refused camera says why on a tap — done
- Did: the port `BarcodeScanner` answers a `ReadAnswer`, and
  `CameraBarcodeScanner` answers `refused` to a `NotAllowedError` alone;
  `IsbnView` shows *Caméra refusée. Autorisez-la dans les réglages du
  navigateur.* (`isbn.cameraRefused`) after a refused tap of the square,
  over the answer, until the next tap or search. *S3*'s three cases run.
- Decided: the sentence is a state of its own, `cameraRefused`, beside
  `message`, set in `toggleCamera` from what `openCamera` now answers, so
  the read on arrival never sets it; `FakeBarcodeScanner`'s
  `cameraRefused()` answers `refused` at once, with no pending read.
- Deviations from the brief: step 2 changed the adapter spec's
  `cameraRefused()` Given, which the brief kept unchanged: it rejected
  with a plain `Error`, which is no `NotAllowedError`, so the criterion
  needed a `DOMException` there.
- Left over: the look of the state against mockup 5, and a camera blocked
  in the Pixel's browser settings, are Tophe's on the Pixel.

## 2026-12-19 — T249 A refused camera says why on a tap — reworked
- Did: *keeps the message of a refused ISBN under the sentence* asserts
  that the message follows the sentence (`compareDocumentPosition`);
  `CameraBarcodeScanner` reads `refused` from `getUserMedia`'s rejection
  alone, and a `play()` refused by autoplay answers `nothing`.
- Decided: the reviewer's verdict of 2026-12-19 amended nothing; its
  blocking finding and its two suggestions were applied as written. The
  fixture `cameraRefusedSentence` moved below the `describe`, among the
  file's trailing fixtures in the order of their first use.
- Deviations from the brief: none beyond the first run's.
- Left over: the look of the state against mockup 5, and a camera blocked
  in the Pixel's browser settings, are Tophe's on the Pixel.

## 2026-12-20 — T250 The card answers on v0.23.0, the thinnest answer — done
- Did: `ApiContractTest` pins `v0.23.0`; the lookup answers `myReading`
  null and `readings` and `tags` empty, the add an `AddedCopyResponse`,
  its copy with `bookId`, the id of the edition stored, and the same three.
  *CardAnswers S2, S3* run; S1 and S4 stay skipped for T251 and T252.
- Decided: `AddBookToBookshelf` answers `copy.editionId`, the id of the
  edition `holdEdition` answered inside the block, which the block already
  hands out through the copy, so the block's answer did not change shape.
  `AddedCopyResponse` sits after `MemberResponse`, the last response the
  controller reaches before the add, and above `CopyResponse`, which only
  the lookup and the catalogue now reach. In the scenario DSL `AddedCopy`
  sits beside `Copy`, above `adds`, as `Card` above `asks`.
- Deviations from the brief: none.
- Left over: the readings and tags of the lookup (T251) and of the add
  (T252); the frontend's pin and its use of `bookId` (T253, T254).

## 2026-12-20 — T251 The lookup of a held edition answers its readings and tags — done
- Did: `LookupIsbnForReader` answers, beside the reader's copies, their
  reading, the household's readings and the edition's tags; an edition the
  reader holds no copy of answers none of them. *CardAnswers S1* runs.
- Decided: `IsbnResponse.from` takes the whole `IsbnLookup` beside the
  answer it unpacks, so the controller maps nothing. `invoke` returns
  `withoutCopy(answer)`, a private step, for an answer that is not held or
  lists no copy, which kept the gate's line within detekt's 120 columns.
  `copiesVisibleTo(readerId, answer)` came back for that gate after step 3
  had folded it into `invoke`.
- Deviations from the brief: none. As the plan's smallest greens
  foresaw, S2 was red from step 3 to step 5 (Tom's reading among
  Léa's household's), committed so, and green again at step 5.
- Left over: S4, the add's readings and tags (T252); the frontend's use of
  them (T253); `copiesVisibleTo` beside `readersCopiesOf`, in
  `agent/PROPOSED.md`.


## 2026-12-20 — T252 The add of a held edition answers its readings and tags — done
- Did: `AddBookToBookshelf` answers in `Added`, beside the copy and the
  edition's id, the reader's reading, the household's readings and the
  edition's tags; `AddedCopyResponse.from` maps them. *CardAnswers S4* runs.
- Decided: the three reads take `copy.editionId`, the id the block already
  hands out, after the transaction and the worker's waking, so neither the
  block nor the recorded transaction changed. The three constructions of
  `AddBookToBookshelf` in its test went over one line per argument, since
  nine arguments pass 120 columns. `ONE_PIECE` moved below the class with
  `PIRATES_TAG`, in the order the class reaches them.
- Deviations from the brief: none. The un-skip's red read at
  `CardAnswersScenarios.kt:101`, not 102: the two lines removed sit above it.
- Left over: the frontend's pin and its use of the card's answers (T253,
  T254).

## 2026-12-20 — T253 The card of a lookup whole from its answer — done
- Did: the frontend pins `v0.23.0`; `FetchIsbnApi` reads `myReading`,
  `readings` and `tags`, required on a found `IsbnAnswer`; `IsbnView`'s
  card takes them from its lookup alone and asks for no ouvrage. *S1* runs.
- Decided: the card's id and household sit in a per-lookup holder,
  `bookHolder()`, beside `setReading` and `setTags`; `cardHolders()` takes
  the three before an await and `showOn` writes an answer into them, for
  the lookup and the add's look-up again alike. `IsbnResponse` extends
  `ReadingsResponse`, an interface as before.
- Deviations from the brief: deleting S1's two directive lines takes the
  `expectTypeOf` line with them, so `vue-tsc` had no red at that line:
  step 1's only red is the run's, line 84, and step 3 (the required
  fields) was motivated by the type of S1's Given, not by a red. The
  `Found` alias and its `IsbnAnswer` import, read by the directive alone,
  left `CardAnswersScenarios.spec.ts` in a commit of their own: ESLint
  reds the gate on an unused alias. The find cases went at the step whose
  change reddened them: four at step 4, one at step 5, *never shows the
  tags of an earlier ISBN* at step 6, the last two at step 7. S1 turned
  green at step 6.
- Left over: the add's answer and the end of the look-up again (T254).

## 2026-12-20 — T254 The card after an add whole from its answer — done
- Did: `FetchBookshelfApi` reads the 201's `bookId`, `myReading`,
  `readings` and `tags`, required on an added `AddAnswer` and carried by
  the added state; `IsbnView`'s card after an add takes them and looks
  nothing up again. *CardAnswers S3* and *S4* run.
- Decided: `send` reads the added state of the addition it took before
  the await and writes it through `showOn` into the holders taken there,
  so the card is never another lookup's. The client's 201 body is
  `AddedCopyResponse`, a `CopyResponse` and a `ReadingsResponse` with
  `bookId` and `tags`, above the class as every response type of
  `infra/api`. `IsbnView.spec.ts`' `added` takes `held.id!`: `held` is an
  `IsbnAnswer`, whose `id` may be null. The step 6 guard asserts the id as
  a literal, as its neighbour of the lookup does.
- Deviations from the brief: a commit beyond the plan. Once the card
  after an add showed its reading, removing its only copy reddened the
  gate with four *Unhandled Rejection*s (`shownBook.household` of null):
  the added card, cached by `KeepAlive`, re-renders once more with the
  slot its last render was given. The `v-if` went inside the `reading`
  slot. Step 5's commit is red under the gate, green from that fix on.
- Left over: the second lookup answers of Reading S8's and Tags S12's
  Givens, never asked since this task, stay: D07 lets a task add a field
  to another spec's Given, not trim it (written in `frontend.md`, the
  `FakeIsbnApi` item).
