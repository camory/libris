# Libris — Progress log, Tidy of 2026-12-27

The entries of `agent/PROGRESS.md` of the phase *Tidy*, T294, T295 and
T296 to T298, each planned from an entry of `agent/PROPOSED.md` Tophe
promoted on 2026-12-27, done 2026-12-27, moved here on 2026-12-27 once
what a run needs of them was in `agent/gotchas/`. Nothing is appended
here.

## 2026-12-27 — T294 Series view tests, one helper each — done
- Did: `SeriesView.spec.ts` reads the no-match sentence through
  `noMatchSentence(screen, words)` and opens its three *writes …* cases
  through `listedAtTheSeriesAddress()`; no case added, removed or renamed.
- Decided: `listedAtTheSeriesAddress` answers `open`'s result whole, so
  the cases destructure `{ wrapper, screen }` as before.
- Deviations from the brief: the helper's normaliser is typed
  `(text: string) => text`: under a `screen` typed
  `ReturnType<typeof within>` the bare `(text) => text` fails `vue-tsc`
  with TS7006, so the criterion's grep of `normalizer: (text) => text`
  answers 0, and `normalizer: (text` answers 1.
- Left over: `CatalogueView.spec.ts` repeats the same two shapes; not
  proposed, the entry did not name it and the brief left it to judgement.

## 2026-12-27 — T295 Catalogue view tests, one helper each — done
- Did: `CatalogueView.spec.ts` reads the no-match sentence through
  `noMatchSentence(screen, words)` and opens its three *writes …* cases
  through `listedAtTheCatalogueAddress(searchApi)`; no case added, removed or renamed.
- Decided: the helper's normaliser stays the bare `(text) => text`: its
  `screen` is typed `BoundFunctions<typeof queries>`, under which
  `vue-tsc` infers the parameter, unlike T294's `ReturnType<typeof within>`.
  `listedAtTheCatalogueAddress` answers `open`'s result whole, as T294's.
- Deviations from the brief: none.
- Left over: nothing.

## 2026-12-27 — T296 The lookup's sentence gone under the camera — done
- Did: `IsbnView` draws the lookup's message only while neither the camera
  nor the photo block holds the answer's place (`answerAway`), so a failed
  lookup's sentence leaves when the camera opens and comes back when it
  closes; two cases in `IsbnView.spec.ts`, beside the photo block's pair.
- Decided: nothing beyond the brief; the message hides under the open
  camera and is never cleared, one condition for the camera and the photo
  block, as the brief settled.
- Deviations from the brief: none in the approach. Step 2's mutation
  (`message` cleared in `toggleCamera`) reds two cases of the file, not one:
  the guard and *keeps the message of a refused ISBN under the sentence*,
  whose camera is refused and never opens, so the message must stay.
- Left over: nothing. The field's `danger` outline under the open camera
  after *ISBN invalide* stays out of scope, a Follow-up of the PR.

## 2026-12-27 — T297 The held edition under an ISBN, read once — done
- Did: `heldPreviewOf`, in `bibliography/application/lookup/HeldPreviewReads.kt`,
  answers the held edition under an ISBN as a `HeldPreview` (id, preview
  with its series entry, cover name) or nothing; `LookupEditionByIsbn` and
  `ScanPhotos` call it, and both `Held` carry the `HeldPreview`.
- Decided: `IsbnLookupResponse.from(held, …)` passes the three fields of
  `held.heldPreview` to its private `from`, one argument a line, and
  `PhotoScanResponse.from(held, …)` reads each field through
  `held.heldPreview`, no local and no helper added, the shape of each
  mapping kept. `seriesEntryOf` stays private to the read, below it.
- Deviations from the brief: none. The mutation of step 2 red exactly the
  two *… name of its series* cases, as the brief measured on `main`.
- Left over: the library's `seriesEntryOf` in `HeldEditionReads.kt` repeats
  the read's private one, an entry under *Tidy* of `agent/PROPOSED.md`.

## 2026-12-27 — T298 An edition's language, a value of its own — done
- Did: `Language`, in `bibliography.domain`, two lower-case letters, its
  `of` answering it or `null` and its constructor refusing another shape;
  `Edition`, `EditionDetails`, `EditionPreview` and `ScannedPreview` hold
  it, the text left to the web DTOs, the lookups and `JdbcEditionRepository`.
  `V024` empties a stored language of another shape, the read refuses one.
- Decided: `EditionDetailsRequest.validate` reads the language through
  `Language.of` once, beside the series entry, and its refusal sits in
  `validate` after the series' instead of in `outOfBounds`, so the checked
  value is not computed twice; the errors keep their order and detekt's
  `CyclomaticComplexMethod` stays under its threshold. The two moved
  photo scan cases sit beside the kind's in `AnthropicPhotoScanServiceTest`.
- Deviations from the brief: `NewEditionRequestTest` needed no change: its
  `language = "fr"` is the request's text, which stays a `String`.
- Left over: nothing.
