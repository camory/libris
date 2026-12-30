# Libris — Progress log, Tidy of 2026-12-30

The entries of `agent/PROGRESS.md` of the phase *Tidy*, T303 to T305,
each planned from an entry of `agent/PROPOSED.md` Tophe promoted on
2026-12-27 or 2026-12-28, done 2026-12-30, moved here on 2026-12-30 once
what a run needs of them was in `agent/gotchas/`. Nothing is appended
here.

## 2026-12-30 — T303 the wait between two pages, five seconds at most — done
- Did: `PagePace` never waits more than the five seconds between two pages,
  a clock set back since the last one included; one case of `PagePaceTest`
  proves it with an hour.
- Decided: nothing; the brief settled the bound over a monotonic time source.
- Deviations from the brief: none.
- Left over: nothing.

## 2026-12-30 — T304 a source's failure and a stored cover, logged — done
- Did: a source's failure logs a warning with the source, the ISBN and the
  exception or the status, each refused ask of a page its number, and a
  stored cover logs its source, which `CoverFetches` now answers with it.
- Decided: the logging read is a second function, `nullOnLoggedFailure`;
  `nullOnFailure` stays silent and serves the photo scan alone. `pictureAt`
  and `pageAt` take the source and the ISBN, since they alone see the status.
- Deviations from the brief: none.
- Left over: the BnF answers 500 for a record without a cover, so each such
  fetch warns though nothing is broken: a follow-up of the pull request.

## 2026-12-30 — T305 an edition's series entry, read in one place — done
- Did: `seriesEntryOf` is declared once, in
  `bibliography.application.series.SeriesEntryReads.kt`; the held preview,
  the edition's page and its correction call it.
- Decided: nothing; the brief settled the file and the visibility.
- Deviations from the brief: none.
- Left over: nothing.
