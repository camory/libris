# Libris — Progress log, Tidy of 2026-12-12

The entries of `agent/PROGRESS.md` of the phase *Tidy*, T230 to T236,
planned from the entries of `agent/PROPOSED.md` Tophe promoted on
2026-12-12 at the Done walk of the tags, done 2026-12-12, moved here on
2026-12-12 once what a run needs of them was in `agent/gotchas/`. Nothing
is appended here.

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
