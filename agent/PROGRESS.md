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

## 2026-12-21 — Card answers done, with Tophe
- Did: Tophe walked the *Done* of `specs/card-answers.md` on the Pixel, on
  staging. The spec is done; the Card answers section (T250–T254) of
  `agent/TASKS.md` is one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-card-answers.md`,
  as the phases before it did. Between the tasks, by hand with Tophe: the
  tests rebuild no schema, they empty the tables (#556); the reader's
  view of an edition is one read of the library (#558); the cover
  worker's wake goes with the hold (#559); the card tests of reading and
  tags stand on the answers (#560); S4's rating carries its non-breaking
  space (#562); the frontend gate measures no coverage, runs the specs
  that need no DOM without jsdom and shares its workers (#564); a test
  leaves nothing behind it, written in D07 (#565). `agent/PROPOSED.md`
  triaged with Tophe: the lookup's own read of the reader's copies
  promoted, the `Source…` names moved to *With Tophe*, the reader asked
  before each add deleted.
- Left over: the reader's own reading on a scan with no copy stays
  unshown, as reading S6 says; the phase *Tidy* waits for the planner.

## 2026-12-21 — Lookup page done, with Tophe
- Did: Tophe walked the *Done* of `specs/lookup-page.md` on the Pixel, on
  staging. The spec is done; the Lookup page section (T246–T249) of
  `agent/TASKS.md` is one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-lookup-page.md`,
  as the phases before it did. `agent/PROPOSED.md` held nothing to
  triage, the card answers' walk having emptied it the same day.
- Left over: with the beep on, a first scan after opening Libris straight
  on the screen is silent, known and left as is in the spec.

## 2026-12-21 — Tidy done, with Tophe
- Did: T255 and T256 are ticked; the phase *Tidy* of `agent/TASKS.md` is
  two lines under *Done*.
- Decided: its entries moved to `agent/archive/progress-tidy-2026-12-21.md`
  on 2026-12-23, with the rename's.
- Left over: nothing.

## 2026-12-23 — Rename done, with Tophe
- Did: Tophe walked the *Done* of `specs/rename.md` from the phone, on
  staging (`sha-1719b03`, T264 and T265 deployed together). The spec is
  done; the Rename section (T257–T267) of `agent/TASKS.md` is one line
  under *Done*.
- Decided: its entries moved to `agent/archive/progress-rename.md`, as the
  phases before it did. The planner split T259 in three before its run
  (#578): the five named types, the code's other names (T266), the tests'
  names (T267). `agent/PROPOSED.md` triaged with Tophe: the three test
  titles that say ouvrage promoted; the cycle of `ReadersView` with
  `catalogue` and `tag` moved to *With Tophe*; three entries of *With
  Tophe* left, done by the phase: the frontend's `Source…` names, the
  contract's `Book` for a held edition, and `Problem.type`'s description,
  reworded in `v1.0.0`.
- Left over: the phase *Tidy* waits for the planner. D02 and D10 of
  `docs/ARCHITECTURE.md` give the renamed code as their examples
  (`/api/v1/editions`, `AddCopyToBookshelf`, `useAddCopyToBookshelf`,
  `EditionResponse.from`, `NewEditionRequest.validate`), changed with
  Tophe in the same pull request.

## 2026-12-23 — Tidy done, with Tophe
- Did: T268 is ticked; the phase *Tidy* of `agent/TASKS.md` is one line
  under *Done*.
- Decided: its entry moved to `agent/archive/progress-tidy-2026-12-23.md`,
  with the row title's.
- Left over: nothing.

## 2026-12-23 — Row title done, with Tophe
- Did: Tophe walked the *Done* of `specs/row-title.md` from the phone, on
  staging (`sha-de96ca6`). The spec is done; the Row title section (T269)
  of `agent/TASKS.md` is one line under *Done*.
- Decided: its entry moved to `agent/archive/progress-row-title.md`, as
  the phases before it did. Staging holds no *One Piece* titled as its
  series: its rows titled as their series are *Dragon Quest* 16 and 30,
  with a subtitle, and *La gardienne des concubines* 2 and *Les Carnets de
  l'apothicaire* 7, with none. `agent/PROPOSED.md` had no entry to triage.
- Left over: nothing.

## 2026-12-26 — T270 The photo scan on v1.1.0, the thinnest answer — done
- Did: the backend pins `v1.1.0`; `/me` says `photoScanEnabled`, and
  `POST /api/v1/photo-scans` answers through `PhotoList`, `ScanPhotos` and
  the port `PhotoScanService`, whose bean exists only with a key.
- Decided: `ScannedPreview` mirrors `EditionPreview` without `pageCount`,
  every field nullable but `contributions`. `ScanPhotos` reads the nullable
  port with an early return, then maps the service's null to
  `PhotoScanUnavailable`. `AnthropicPhotoScanService` takes no argument
  until T272 needs the key. The contract fixture `MURENA_14_SCANNED`
  serves `HELD` and `SCANNED` alike, as the brief says, until T275.
- Deviations from the brief: none.
- Left over: on a Libris with no key, five photos answer the validation
  problem, not the not-found one S14 says "whatever the photos": a question
  for Tophe in the PR body. The glossary has no photo scan entry: proposed
  in the PR body. T271 the other refusals, T272 the call to Anthropic.

## 2026-12-26 — T270 The photo scan on v1.1.0, the thinnest answer — reworked
- Did: `ScanPhotos` counts the photos: `NoPhotoScan` first, whatever the
  photos, then `TooManyPhotos` past four, then the service. `PhotoList`
  and its test are gone, and the controller hands the use case every
  part's bytes. `MURENA_14_SCANNED` is one fixture in `bibliography.fixture`.
- Decided: the reviewer's verdict of 2026-12-26 sends the order back to
  spec S14 and the contract's `photoScanEnabled` ("whatever the photos"),
  over the brief's count at the edge. The count went to the use case, the
  reviewer's own example, since only a plain use-case test can prove the
  order there: a check of `CheckPhotoScanEnabled` in the controller is
  proven by no test. Where the count lives is left to Tophe in the PR
  body. No test asserts `too-many-photos`, which `v1.1.0` enumerates for
  no operation (D11). `photosReading` takes the parts' texts as a vararg
  for the five photos of `400_FIVE_PHOTOS`.
- Deviations from the brief: the count of photos is a rule of `ScanPhotos`,
  where the brief put it at the edge and rejected the use case; amended by
  the review.
- Left over: T271's refusals (no photo, over 3 MB, no JPEG) go to
  `ScanPhotos` after `NoPhotoScan` too, which the backend gotchas say;
  the framework's upload limits answer before any use case, a question
  for T271's planning.

## 2026-12-26 — T271 Photos Libris cannot read are refused — done
- Did: `ScanPhotos` answers `NoPhoto`, `PhotoTooLarge` (past 3,000,000
  bytes) and `NotAJpeg` (no `FF D8 FF` start) after `NoPhotoScan`; the
  controller takes the part as optional; both multipart limits are 13 MB.
- Decided: `TooManyPhotos`' problem became `photosRefused(code)` in the
  controller, shared by the four refusals. The size is checked before the
  start marker, so a large WebP answers `PhotoTooLarge`; no spec rule tells
  the two apart. The marker is `"FFD8FF".hexToByteArray()`, since detekt's
  `MagicNumber` refuses the bytes written as numbers in a plain `val`.
  The learning test of the request limit was a `@WebSliceTest` in
  `web.photoscan`, its two answers in the PR body, deleted before the PR.
- Deviations from the brief: each result's controller branch landed in the
  cycle that adds the result (steps 2, 3, 5), not at step 7, since the
  controller's `when` is exhaustive and the use-case test would not compile
  without it; step 7 kept the optional part alone.
- Left over: whether a setting of `application.yaml` a spec rule depends on
  keeps a test, and where, asked of Tophe in the PR body. T272 the call to
  Anthropic.

## 2026-12-26 — T272 Libris reads the photos — done
- Did: `AnthropicPhotoScanService` sends the measured request to the
  Messages API and maps the `report_edition` block through the domain;
  `ScannedPreview.of` gives a BD titled as its series its subtitle as title,
  asked of `SeriesEntry.isNamed`. The compose hands over the model and time.
- Decided: `isNamed` folds as `Contributions` does (NFD, marks dropped,
  lower case, the spaces at the ends dropped), private to `SeriesEntry.kt`.
  `ScannedPreview.of` answers a non-null preview: nothing is refused yet.
  The tool is the spec's JSON as a raw string, parsed once with
  `JsonMapper.shared()`; the prompt a raw string with `trimIndent()`.
  A kind or a role none of Libris's throws in `valueOf` and answers null
  through `nullOnFailure`, which T273 replaces with its rule.
- Deviations from the brief: the adapter's client speaks HTTP/1.1
  (`sourceRestClient` gained a `version` parameter, HTTP/2 by default):
  the JDK client's h2c upgrade of a POST with a body is cancelled by
  WireMock (`RST_STREAM`), and turning h2c off on the scenario's WireMock
  would edit `ScenarioTest.kt`, which the criterion on `scenario` forbids.
  The client is warmed in `@BeforeAll` from step 7, not step 12: the first
  case's call ran past 200 ms cold. The criterion's `grep -i log` matches
  "slogan" twice in the measured prompt, which stays word for word; the
  adapter has no logging. Step 10's summary is asserted by its first
  paragraphs, not whole.
- Left over: T273 the rules of the ISBN, the shape and the empty value;
  T274 the livre, the manga and the volume with no series.

## 2026-12-26 — T273 The values read are put right by rule — done
- Did: `Kind.of` and `ContributionRole.of` read an enum by its exact name;
  the adapter maps through them and drops a contributor with no role of
  Libris's; `ScannedPreview.of` leaves out a blank text, a number below one
  and a language that is not two lower-case letters, before the title rule.
- Decided: the year and the volume are kept when `>= 1`, the language
  through a private `Regex("[a-z]{2}")` beside `ScannedPreview`, a blank
  text through a private `unlessBlank()`; the language's emptiness is the
  regular expression's, not the blank rule's. `ScannedPreviewTest`'s helper
  defaults to Murena 14's recorded values and carries
  `@Suppress("LongParameterList")`, since `ScannedPreview`'s `copy` is
  private. The adapter test's `recordedWith(isbn, value, replacement)`
  checks the value is in the recording, so a replacement that misses fails
  rather than proving nothing. Steps 2 and 4 were red (`valueOf` as step 1's
  and 3's green); steps 7, 8, 9, 11 and 15 guards, their mutations in the PR.
- Deviations from the brief: step 7's mutation reads a present value as
  `asString().toInt()`, a missing one still null, since a missing field
  read so would lose every recording, not only the case's.
- Left over: two commit subjects run past 72 characters, not rewritten;
  the PR title is the squash subject. T274 the livre, the manga and the
  volume with no series.

## 2026-12-26 — T274 The titles, series and names read are put right by rule — done
- Did: `ScannedPreview.of` takes the series' name and the volume number as
  read and decides the series, then the title: a volume number with no
  series names the series after the title; a livre takes the rule a BD has.
- Decided: the series is `SeriesEntry.of(seriesName, volume)` or, failing
  it, `SeriesEntry.of(title, volume)` when a volume number of one or more
  was read, so a blank series falls to the title as the brief says; the
  kind's test stays two comparisons inside `of` (`BD || BOOK`), detekt's
  complexity of `of` passing without a private function. A name needed no
  code. Steps 1, 3 and 4 were red; 2, 5, 6, 7, 8 and 9 guards, their
  mutations in the PR.
- Deviations from the brief: none. Step 7 is the guard the brief foresaw,
  since the series is decided before the title from step 1.
- Left over: two commit subjects run past 72 characters (77 and 73), not
  rewritten; the PR title is the squash subject. T275 a held edition.

## 2026-12-26 — T275 A read ISBN Libris holds is answered by the held edition — done
- Did: `ScanPhotos` asks `EditionRepository` for the ISBN read and answers
  `Held` with the edition's preview, cover name and series; the library's
  `ScanPhotosForReader` adds the reader's copies and the readers' view, and
  `PhotoScanController` calls it alone with the reader principal.
- Decided: `ScanPhotosForReader` keeps `LookupIsbnForReader`'s rule as a copy
  of its two private steps (`copiesVisibleTo`, `withoutCopy`), and
  `ScanPhotos` the held read of `LookupEditionByIsbn` (`held`,
  `seriesEntryOf`): the brief allowed sharing them, but each is two lines
  over types of its own package (`PhotoScanResult` against
  `EditionLookupResult`), so nothing was moved. `ApiContractTest` names its
  photo scan answer `noCopy(PhotoScanResult)` beside the lookup's `noCopy`,
  and the reader matcher sits in `contracteerId()`, called first in each stub.
- Deviations from the brief: `SeriesRepository` joined `ScanPhotos` at step 4
  and `ReadersViewOf` joined `ScanPhotosForReader` at step 6, not at steps 2
  and 5: a constructor argument no case reads fails detekt's
  `UnusedPrivateProperty`, so the red of steps 4 and 6 is the construction
  that does not compile. Step 6's first green asked the view of every held
  edition and turned the no-copy S11 case red at `readings`; the commit took
  the no-view-without-copy rule at once, so step 7 is the guard the brief
  foresaw, its mutation in the PR. Step 3 was red, not a guard.
- Left over: four commit subjects run past 72 characters (73 to 78), not
  rewritten; the PR title is the squash subject. T276 the cover on offer
  with a scan Libris does not hold (S12).

## 2026-12-26 — T276 A read ISBN Libris does not hold comes with the cover on offer — done
- Did: `ScanPhotos` takes `CoverLookup` and, for an ISBN read that Libris
  does not hold, answers `Scanned` with the candidate it offers;
  `PhotoScanResponse.from` turns it into `covers`, empty when none.
- Decided: the candidate is asked in a private `scanned(preview)`, reached
  by `answerOf` only once the held read answered nothing, so a held edition
  and a preview with no ISBN ask nothing. `ScanPhotosTest` and
  `ApiContractTest` each declare `MURENA_14_COVER_ON_OFFER`, the
  inventaire.io address of `CoverCandidatesTest`; the no-ISBN preview is
  `NO_ISBN_SCANNED`, Murena 14's values written out with `isbn = null`.
  Step 1's red was at line 155, not 156: the removed import moves it up
  one. Steps 3 and 4 were guards, their mutations in the PR.
- Deviations from the brief: lines of `ScanPhotosTest` and
  `ScanPhotosForReaderTest` that the fourth argument took past 120
  characters were wrapped, as detekt's `MaximumLineLength` requires; the
  brief said the existing cases change in nothing else. The gotchas'
  photo scan bullet went in with the refactor commit.
- Left over: the step 2 commit subject runs to 82 characters, not
  rewritten; the PR title is the squash subject. T281 shows the cover on
  offer on the form and sends its source on the add (S6).

## 2026-12-26 — T277 The photo square shows when Libris can read photos — done
- Did: the frontend pins `v1.1.0`; `FetchMeApi` maps `photoScanEnabled`,
  now required on `CurrentReader`; `IsbnView` reads the reader and draws
  the photo square, a `Camera` named *Photographier l'ouvrage*, when true.
- Decided: the reader is read once in `IsbnView`'s setup into a ref, as
  `HomeView` does; the square is drawn with the scan square's off classes,
  no `@click` and no `disabled`, as the brief says. The guard case waits
  for *Fermer la caméra*: a browser that reads barcodes opens the camera
  on arrival, so the scan square is found under that name. Steps 1 to 5
  were red, step 6 the guard, its mutation in the PR.
- Deviations from the brief: none.
- Left over: the `refactor` commit also carries the two gotchas' pin
  items, swept in by `commit -a`; not rewritten. U07's icon list and
  U08's example sentence (the old header line) are proposed for
  `docs/DESIGN.md` in the PR. T278 the tap on the square.

## 2026-12-26 — T278 The photo square opens its block — done
- Did: `PhotoBlock` (`ui/components`) draws the empty block: the advice,
  the *+* tile, *Lire les photos* disabled, the external service's line;
  `IsbnView` opens it from the photo square in the answer's place.
- Decided: `photosOpen` joins `scanning` in one `answerAway`, which empties
  the `KeepAlive` as the camera does; a failed lookup's sentence is hidden
  by `photosOpen` alone, so the camera's leaving it (a bug, in
  `agent/PROPOSED.md`) stays as it is. The scan square closes the block in
  `toggleCamera`, the tap's own handler, as `search` does for a search.
  Steps 8, 12 and 14 were guards, their mutations in the PR; every other
  step was red first.
- Deviations from the brief: after step 16 three scenarios stayed red
  (lines 149, 179, 215): the photo tap fell in the tick `openCamera` waits
  before `read()`, so `stop()` stopped nothing. A `fix` commit makes
  `togglePhotos` set `scanning` false and `openCamera` read nothing once it
  is; no view case shows it, the scenarios are its proof. A `style` commit
  formats three expectations of `IsbnView.spec.ts`.
- Left over: the tiles' layout and the block's spacing are left to Tophe on
  the Pixel; U07's list may gain `Plus` and `Camera` (PR). T279 one to four
  photos in tiles.

## 2026-12-26 — T278 The photo square opens its block — reworked
- Did: the camera no longer opens on arrival once the photo square is
  tapped; `mountReadingPhotos` builds the view reading photos for
  `openReadingPhotos` and the icon case; the gotcha on the camera's tick
  says that only the photo square's close sets `scanning` false.
- Decided: the reviewer's verdict of 2026-12-26 settled the arrival race
  the first run left as a question: the spec's *Screen* and U04 keep one
  way on at a time, and S2 says a photo tap closes the camera, so the
  arrival's `openCamera()` waits for a closed block. Its proof is the view
  case *opens no camera on arrival once the photo square is tapped*, over a
  spec-local `ScannerAvailableOnDemand` whose `isAvailable()` answers a
  `later<boolean>()`; red first on *Fermer la caméra* beside *Fermer les
  photos*.
- Deviations from the brief: none. T277's two photo-square cases still
  write out the photo reader: their behaviour is outside the reviews.
- Left over: three commit subjects of the first run over 72 characters,
  not rewritten; the squash title fits. The tiles' layout to Tophe on the
  Pixel. T279 one to four photos in tiles.

## 2026-12-26 — T279 One to four photos in tiles — done
- Did: `PhotoBlock` draws one to four photos in tiles with their cross
  *Retirer la photo*, the *+* tile gone at four, *Lire les photos* ready
  from one; `IsbnView` takes them through `useTakePhotos` over the port
  `PhoneCamera`, whose `FileInputPhoneCamera` shrinks each to 2000 px and
  writes it again as a JPEG; `bootstrap` builds it.
- Decided: `createLibrisApp` provides `phoneCameraKey` only when the port
  is given, since `provide` refuses `undefined` under strict types; the
  view injects it with `!`, reached only through the photo square. The
  cross is the 44 icon button drawn as a disc of 24, `-top-1.5 -right-1.5`
  on the tile; the toBlob's `null` answers no photo. The adapter's types
  sit below its class, in the order reached. Steps 3 and 18 were guards,
  and the "no photo" scenario the guard of step 8, their mutations in the
  PR; every other step was red first.
- Deviations from the brief: steps 11, 12 and 13 each ran as two cases
  and two cycles (the add then the cross; the take then the removal; the
  file input then the wide photo), one test at a time.
- Left over: the *+* opening the Pixel's camera, the tiles' layout and a
  photo's weight under 1 MB are left to Tophe on the Pixel; revoking the
  previews' object URLs goes with the task that drops the photos (T280).
  T280 the photos stay until an add.

## 2026-12-26 — T280 The photos stay until an add — done
- Did: `IsbnView` holds `useTakePhotos` in a `shallowRef`, read through a
  `computed`, and builds a fresh one when an add answers `added`; the five
  S3 scenarios of the block's closings and of an add are un-skipped.
- Decided: nothing the brief left open. The four closings and the view
  cases of a failed add and of a screen opened again were guards, their
  mutations in the PR; the add was red first, in the scenario and the view.
  `mountReadingPhotos` takes the add fourth.
- Deviations from the brief: none.
- Left over: revoking the previews' object URLs, named in the PR's
  follow-ups as T279's did. T281 photos of an ISBN Libris does not
  hold give the form filled.

## 2026-12-27 — T281 Photos of an ISBN Libris does not hold give the form filled — done
- Did: `FetchPhotoScanApi` sends each photo as a part `photos` and reads
  the five responses; `useScanPhotos` sends the block's JPEGs; *Lire les
  photos* shows the form of an unknown ISBN filled from a `scanned` answer
  with an ISBN, the field holding it; the two S6 scenarios are un-skipped.
- Decided: `IsbnView`'s resets of `search` became `startOver()`, which
  `readPhotos` calls once a scanned answer with an ISBN lands, and which
  also drops the scan; a `held`, an ISBN-less, a failed or a rejected scan
  changes nothing on screen. `FetchPhotoScanApi` maps a `200` with an `id`
  through `!` on `isbn13`, `kind` and `title`, which the contract says are
  never null then. `mountReadingPhotos` takes one options object fifth,
  `{ seriesApi, photoScanApi }`, since step 11 needs both.
- Deviations from the brief: step 8 asserts the JPEGs sent by identity,
  `toBe`, since `toEqual` holds any two `Blob`s equal; step 11's red was
  the missing form, *Série* not found, since the form arrives in that
  step's green, not the names alone. No holder is read after the scan's
  await, so none is taken into a local. Step 10 was the guard, its
  mutation in the PR; every other step was red first.
- Left over: two commit subjects over 72 characters, not rewritten; the
  squash title fits. T282 nothing else accepted while a scan runs.

## 2026-12-27 — T282 Nothing else starts while a photo scan runs — done
- Did: `useScanPhotos` exposes `state`, `ready` or `scanning`; `PhotoBlock`
  takes `busy`, its read button reading *Lecture en cours…* with the
  spinner, its tile and crosses disabled; `IsbnView`'s one `busy` holds the
  lookup, the add and the photo scan, and the photo square reads it; the
  seven S4 scenarios are un-skipped.
- Decided: the view reads the scan through a `photoScanRunning` computed
  over `scanPhotos.state`, which `busy` and `PhotoBlock`'s `busy` read. The
  block's controls drop their emit when busy (`!busy && emit(...)`) beside
  `disabled`; the tile and the crosses take no dimmed style, as the scan
  square and `IconButton` take none. `openScanningPhotos` in the view spec
  opens a running scan, flushing first so the camera's arrival opens and
  closes before the photo square is tapped. Steps 12, 14, 15 and 16 were
  guards, their mutations in the PR; every other step was red first.
- Deviations from the brief: the seven S4 scenarios turned green at step
  13, not 16: `busy` holding the scan reached every guard at once; steps
  14 to 16 stayed guards. Step 15 also asserts one read only, the one of
  the camera's arrival.
- Left over: four commit subjects over 72 characters, not rewritten; the
  squash title fits. T287 a failed or late scan's sentences.

## 2026-12-27 — T283 Photos with no ISBN give the form filled — done
- Did: `EditionForm` takes `isbn13: string | null` and draws no ISBN line
  without one; a `scanned` answer with no ISBN shows the form of the photos
  read, keeping the ISBN of a form under the field; the two S7 scenarios
  are un-skipped.
- Decided: `IsbnView`'s `answerShown` reads a new `answerUnderField`, what
  shows with the block and the camera closed, and `readPhotos` keeps
  `shownIsbn13` only when that is the form. The form is keyed by `scans`,
  bumped by each `scanned` answer alone. With the ISBN line gone, the
  corner's row takes `justify-end` so the cross stays at the right. With no
  ISBN, `EditionForm`'s `send` emits nothing, after the refusals are shown.
  `EditionForm.spec.ts`' `form` takes an `isbn13` option, defaulting to the
  edition's ISBN or `9782000000006`. Step 6 was the guard, its mutation in
  the PR; every other step was red first, the S7 scenarios green at step 4.
- Deviations from the brief: none.
- Left over: one commit subject of 73 characters, not rewritten; the
  squash title fits. A held edition with no copy, opened by its pencil,
  keeps its ISBN in a form that adds after a scan with none: named in the
  PR's follow-ups, for T285. T284 an edition without ISBN is added.

## 2026-12-27 — T284 An edition without ISBN is added — done
- Did: `EditionPreview` takes an ISBN type parameter defaulting to
  `string`; `editionOf` and `EditionForm`'s `send` give a preview whose ISBN
  may be null, and the add carries it to the card; S15 is un-skipped.
- Decided: the form's guard case is named *sends no ISBN when it has
  none*, the adapter's *answers the copy of an edition without ISBN* (its
  cover source `null`), the view's *shows the card just added from photos
  read with no ISBN without an ISBN row and with the stand-in*. Steps 3
  and 4 were guards, their mutations in the PR; steps 1 and 2 were red
  first, S15 green at step 2.
- Deviations from the brief: none.
- Left over: an edition without ISBN cannot be corrected from its page,
  in `agent/PROPOSED.md` under *Bugs*. T285 a held answer.

## 2026-12-27 — T285 Photos of an ISBN Libris holds give its card — done
- Did: `readPhotos` answers a `held` answer with the lookup's card of a
  held edition, the ISBN read in the field; *Cet ouvrage existe déjà dans
  Libris.* stands above that card alone; the two S5 scenarios are un-skipped.
- Decided: the ref is `heldFromPhotos`, set by the held branch, cleared by
  `startOver`, the sentence shown while it is set and `answerShown` is the
  card. The held branch bumps `scans` and the card is keyed
  `` `${answerShown}${scans}` ``. The view spec's held answers are the
  constants `heldWithACopy` (One piece 2 on Léa's bookshelf) and
  `heldWithNoCopy` (One piece 1), the guards' card built by
  `heldCardFromPhotos(isbnApi?)`. Steps 5, 6, 7 and 9 were guards, their
  mutations in the PR; steps 2, 3, 4 and 8 were red first, the S5
  scenarios green at step 3.
- Deviations from the brief: none.
- Left over: one commit subject of 75 characters, not rewritten; the
  squash title fits. Read from the code, not tested: a copy added over the
  held card of photos and then removed brings the card back with the
  sentence, since `dropRemovedCopy` does not start over; named in the PR's
  follow-ups with T283's edge of the pencil's form. T286 a photo scan
  replaces what the form held.

## 2026-12-27 — T285 Photos of an ISBN Libris holds give its card — reworked
- Did: `send` clears `heldFromPhotos` once the add answers `added`, so a
  copy added over the held card of photos and then removed brings the card
  back without *Cet ouvrage existe déjà dans Libris.*; `search` and the
  held branch of `readPhotos` show their card through one `showCard`.
- Decided: the reviewer's verdict of 2026-12-27 settled the first run's
  question on the add: S5's sentence goes when what is under the field
  changes, and an add changes it. Its proof is the view case *shows no
  sentence on the held card of the photos read once the copy added there
  is removed*, red first on the sentence; `mountReadingPhotos` takes a
  `copiesApi` for it. The suggested `showHeld` is named `showCard`, since
  a lookup's card from a source is not held.
- Deviations from the brief: none.
- Left over: the reviewer's question to Tophe, *Annuler les
  modifications* on the pencil's form of the held card of photos bringing
  the sentence back, left as the first run built it and named in the PR.
  The 75-character subject of `bd9d9c4e`, not rewritten. T286 a photo scan
  replaces what the form held.

## 2026-12-27 — T286 A photo scan replaces what the form held — done
- Did: the `held` and `scanned` branches of `IsbnView`'s `readPhotos`
  build a fresh `useTakePhotos`, as `send` does on `added`, so a photo
  scan that succeeds leaves the block empty; S8 un-skipped and green.
- Decided: nothing; the brief settled the held answer as a success.
- Deviations from the brief: none.
- Left over: the previews' object URLs left unrevoked when the photos
  start afresh, named in the PR's follow-ups as T279's and T280's did. A
  scan that reads nothing still empties the block; T287 makes it a
  failure that keeps the photos.

## 2026-12-27 — T287 A photo scan that fails says why — done
- Did: `useScanPhotos` resolves `null` and is `failed` with `unavailable`,
  `refused` or `nothingRead` (`saysNothing` in `domain/ScannedEdition.ts`);
  `PhotoBlock` says why under its button; `FetchPhotoScanApi` gives up
  after 25 s; S9's four cases un-skipped and green.
- Decided: `failureOf` reads the answer, a rejection taken as `null`, so
  the three failures sit in one function; `FetchPhotoScanApi.scan` holds
  the timer and hands the request to a private `answerTo`, so the
  `finally` clears it once the body is read too. The view case after an
  add closes the block with *Fermer les photos* before the add, since the
  open block takes the card's place, and reopens it after the ask, which
  closes it. Steps 3 (two guards), 4 and 6 (one guard each) had their
  mutations run, listed in the PR.
- Deviations from the brief: none.
- Left over: one commit subject of 75 characters (`a problem the photo
  scan does not know…`), not rewritten; the squash title fits. The
  sentence staying through a photo added or removed, left as the brief
  settled it, named in the PR's follow-ups.

## 2026-12-27 — Series search done, with Tophe
- Did: Tophe walked the feature from the phone, on staging
  (`local-429b5bb`, the head of `feature/series-search` built on the
  staging box). The spec is done; the Series search section (T288 to
  T293) of `agent/TASKS.md` is one line under *Done*.
- Decided: its entries moved to `agent/archive/progress-series-search.md`,
  as the phases before it did. Two of the reviewers' suggestions, both in
  `SeriesView.spec.ts`, are one entry of `agent/PROPOSED.md`, promoted by
  Tophe; the fold shared by `Series.ts` and `Suggestion.ts`, suggested on
  T288, was done by T293.
- Left over: nothing.

## 2026-12-27 — Tidy done, with Tophe
- Did: T294 is ticked; the phase *Tidy* of `agent/TASKS.md` is one line
  under *Done*.
- Decided: its entry moved to `agent/archive/progress-tidy-2026-12-27.md`.
- Left over: nothing.

## 2026-12-27 — Tidy done a second time, with Tophe
- Did: T295 is ticked; the phase *Tidy* of `agent/TASKS.md` is one line
  under *Done*.
- Decided: its entry moved to `agent/archive/progress-tidy-2026-12-27.md`,
  with T294's. What its reviewer asked of the gotcha on a spec helper's
  `screen` is in `agent/gotchas/frontend.md`.
- Left over: nothing.
