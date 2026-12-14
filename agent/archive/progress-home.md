# Libris — Progress log, Home page

The entries of `agent/PROGRESS.md` of the home page, T237 to T243, done
2026-12-14, moved here on 2026-12-14 once what a run needs of them was in
`agent/gotchas/`. Nothing is appended here.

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
