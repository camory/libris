# Libris — Progress log, Lookup page

The entries of `agent/PROGRESS.md` of the lookup page, T246 to T249, done
2026-12-21, moved here on 2026-12-21 once what a run needs of them was in
`agent/gotchas/`. Nothing is appended here.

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
