# Libris — Progress log, Tidy of 2026-12-21

The entries of `agent/PROGRESS.md` of the phase *Tidy*, T255 and T256,
planned from the entries of `agent/PROPOSED.md` Tophe promoted on
2026-12-21, done 2026-12-21, moved here on 2026-12-23 once what a run
needs of them was in `agent/gotchas/`. Nothing is appended here.

## 2026-12-21 — T255 The lookup finds the reader's copies by the shared read — done
- Did: `LookupIsbnForReader` answers a held edition's copies from
  `readersCopiesOf`, in `HeldEditionReads.kt`, as the ouvrage's page, the
  save, a reading and the tags do; its own walk over the copies is gone.
- Decided: the private `copiesVisibleTo(readerId, answer)` stays, now one
  line calling the shared read for a held answer and none otherwise, so
  `invoke` reads as its four steps; inlined, the line would fit in
  detekt's 120 columns. The copies come in the copy repository's order,
  no longer grouped by bookshelf; no test reads the order, and none is
  promised.
- Deviations from the brief: none.
- Left over: the import from `library.application.lookup` to
  `catalogue` closes a cycle between two sub-packages of one layer,
  green under `ArchitectureTest`; whether D02's rule 4 should read it
  more strictly is Tophe's, raised in the pull request. *Promoted* in
  `agent/PROPOSED.md` is empty.

## 2026-12-21 — T256 The reads of the reader's copies shared — done
- Did: `CopyOnBookshelf` and the reads `readersCopiesOf` and
  `readersBookshelvesOf` sit in `library.application`, beside
  `ReaderBookshelf`; the lookup and the catalogue no longer import each other.
- Decided: nothing the brief left open; `./gradlew detekt --auto-correct`
  sorted the imports each move added.
- Deviations from the brief: after the review, with Tophe,
  `readersBookshelvesOf` left `CopyOnBookshelfReads.kt` for its own
  `ReaderBookshelfReads.kt`, the file named after the type it answers.
- Left over: the root of `library.application` still imports `catalogue`
  and `tag` through `ReadersView` and `ReadersViewOf`, which import the root
  back; written under *Tidy* in `agent/PROPOSED.md`.
