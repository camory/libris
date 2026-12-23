# Libris — Progress log, Row title

The entry of `agent/PROGRESS.md` of the row title, T269, done 2026-12-23,
moved here on 2026-12-23 once what a run needs of it was in
`agent/gotchas/`. Nothing is appended here.

## 2026-12-23 — T269 A row titled as its series says the subtitle — done
- Did: `isTitledAsItsSeries(edition, locale)` in `domain/Edition.ts`;
  `CatalogueRow` says the subtitle in its row title when the edition is
  titled as its series and has one. The seven row-title scenarios run.
- Decided: the row's shown title is one `title` computed of
  `CatalogueRow`, below `overline`, in the order the template reads them;
  the cover's `alt` keeps `edition.title`.
- Deviations from the brief: step 2's red was read over a stub answering
  `true`, the green then answering `false`, the brief's "answering nothing
  true" read as a stub whose answer the case refutes. Two commit subjects
  run past 72 characters (74 for step 2, 73 for step 10); not amended,
  since history is not rewritten, and the squash commit takes the PR
  title. Steps 2 and 3 left a parameter unread, ESLint red on
  the intermediate commits; the gate ran on the final tree only.
- Left over: the look of the row against the spec's *Screen*, on the
  Pixel, is Tophe's.
