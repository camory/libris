# Libris — Progress log, Card answers

The entries of `agent/PROGRESS.md` of the card answers, T250 to T254, done
2026-12-21, moved here on 2026-12-21 once what a run needs of them was in
`agent/gotchas/`. Nothing is appended here.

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
