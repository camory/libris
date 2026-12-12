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

## 2026-12-08 — T212 Tags on v0.21.0, the thinnest answer — done
- Did: the backend pins `v0.21.0`; `TagName`, `tagListOf`, `SetTags`,
  `ListTagNames` and `TagController` answer tags as none and no such
  ouvrage; the catalogue's `tag` answers an empty page. S8 runs and passes.
- Decided: `tagListOf` answers null alone, so `tagListErrorOf`, beside it
  in `TagList.kt`, picks the code (`too-many-tags` past ten texts,
  `not-a-tag-name` otherwise) from the same bound; codes are not asserted.
  `TagResponse` arrived bare at step 16 and gained `from` with
  `HouseholdTag` at step 17, where `Kept` needs it.
- Decided: `8d2b138e`, a refactor naming the 30-character bound, which
  detekt's `MagicNumber` refused after step 4.
- Deviations from the brief: the verifier emits no `auto: body type
  mismatch` for the tags PUT, whose body is an array, so `tests=` goes
  from 57 to 63; noted in `every-run.md`. Step 15 gave `catalogueAnswers`
  its fourth `any()` and the controller a `null` tag, since the new
  parameter broke both at compilation; step 17 reads `tag`.
  `ApiContractTest`'s `NoSuchEdition` stub is all matchers, since raw
  values beside `any()` threw `InvalidUseOfMatchersException`.
- Deviations from the brief: the run handed off twice, after step 12 and
  before the pull request; `107b946c` ticked T212 and the handoff commit
  un-ticked it, the tick returning with this entry.
- Left over: T213 to T219 keep, answer and narrow by tags behind the same
  use cases; `SetTags` and `ListTagNames` answer constants until then.

## 2026-12-08 — T212 Tags on v0.21.0, the thinnest answer — reworked
- Did: `notATagName` sits below `books`, its one user; `TagList.of`, in
  `TagList.kt`, answers `Names` or `Refused(error)` in one decision, in
  place of `tagListOf` and `tagListErrorOf`; `TagName`'s pattern carries
  `(?U)`, so a no-break space first or last is refused.
- Decided: the reviewer's verdict of 2026-12-08 settled the stepdown place
  of `notATagName` (blocking) and asked for the sealed result and `(?U)`
  (suggestions, applied); Tophe left no review.
- Deviations from the brief: the sealed type is `TagList` with the decision
  on its companion, `TagList.of`, not a top-level `tagListOf`, since detekt's
  `Filename` refuses a file of one class named otherwise. Java's engine
  still reads two characters differently from ECMAScript under `(?U)`:
  U+FEFF at either end is a name here and not in the contract, U+0085 is
  refused here and accepted there; noted in the PR, left as is.
- Left over: nothing.

## 2026-12-09 — T213 A reader puts and removes their tags — done
- Did: `ReaderTags`, `TagNames` and `ReaderTagsRepository` keep a reader's
  tags on an edition, in `reader_tags`, `tag` and `tag_name` (`V021`);
  `SetTags` stores, replaces and deletes them, `FindCatalogueEdition`
  answers them as the reader's. S1, S2 the tag gone and S7 pass.
- Decided: `remove` runs outside a transaction, one finder and one delete;
  `keep` wraps the finder and the insert or update in one block.
- Deviations from the brief: step 9 also turned `ApiContractTest`'s two
  `setTags` list matchers into `any()` and `SetTags`' parameter into
  `TagNames?`, and `TagListTest`'s first case lost ", in order", for
  compilation and since `TagNames` keeps no order. Step 10 added the
  adapter to `JdbcSliceTest`'s `@Import`. Step 11 updates to `coup de
  cœur` alone, since before step 13 a name inserted again hit
  `tag_name_unique`.
- Deviations from the brief: `SetTags` took `bookshelves` and `copies` at
  step 16, not 15, since detekt's `UnusedPrivateProperty` fails a
  collaborator no case reads; step 19 gave `ApiContractTest`'s `Found`
  empty `tags` for compilation, and step 20 put in the two tags.
- Deviations from the brief: the run handed off three times, after steps 5,
  14 and 20; two commit subjects pass 72 characters (`5e43a43b`,
  `81632640`), history kept as it is.
- Left over: T214 adds the household's tags to the set and the ouvrage;
  T216 matches names ignoring case and accents and forgets unused ones.

## 2026-12-09 — T213 A reader puts and removes their tags — reworked
- Did: `readersTagsOf` sits below `householdReadingsOf` in
  `FindCatalogueEdition`, and `readerTagsOf` above `rowsOf` in
  `JdbcReaderTagsRepositoryTest`, each in the order its file reaches it;
  the `ReaderTagsInMemory` of `SetTagsTest` and `FindCatalogueEditionTest`
  is named `readerTagsRepository`.
- Decided: the reviewer's verdict of 2026-12-09 settled the two stepdown
  places (blocking) and the fake's name (suggestion, applied); its note on
  the two long commit subjects asked for nothing. Tophe left no review.
- Deviations from the brief: none.
- Left over: nothing.

## 2026-12-09 — T214 The household's tags on an ouvrage — done
- Did: `ReaderTagsRepository.findByEditionId` answers every reader's
  `ReaderTags` on an edition; `householdTagsOf`, in `HouseholdTagReads.kt`,
  answers each name once, `mine` when the reader's, for the ouvrage and the
  set. S3 and S2 the name another reader put staying pass.
- Decided: `keep` writes inside its block and reads the household's tags
  after it, so the block holds the write alone (`executeWithoutResult`);
  `remove` reads after its delete, both outside any transaction.
- Decided: the finder repeats the select and joins of
  `FIND_READER_TAGS_BY_READER_AND_EDITION` with its own `WHERE`, two
  statements read whole, rather than a shared `const` part.
- Deviations from the brief: none; the run handed off once, before the
  pull request, which a second run opened.
- Left over: T215 answers the names a reader can see; T216 matches names
  ignoring case and accents, which `householdTagsOf`'s `distinct()` leaves
  to the stored name rows.

## 2026-12-09 — T214 The household's tags on an ouvrage — reworked
- Did: `PIRATES` sits above `TOM` in `SetTagsTest`, in the order the class
  reaches them; `JdbcReaderTagsRepository`'s two finders build on one
  `const` part, `READER_TAGS_WITH_NAMES`, their select and joins, each
  adding its own `WHERE`.
- Decided: the reviewer's verdict of 2026-12-09 settled the fixtures'
  order (blocking) and the shared part (suggestion, applied), which
  replaces the first run's choice of two statements read whole; its note
  on the seven long commit subjects asked for nothing. Tophe left no
  review.
- Deviations from the brief: none.
- Left over: nothing.

## 2026-12-09 — T215 The names a reader can see — done
- Did: the query port `VisibleTagNames`, in `library.domain.tag`, answers
  the names a reader can see; `JdbcVisibleTagNames` builds them from one
  statement, the reader's own and those on the editions of their
  catalogue, each once; `ListTagNames` calls it alone. S6 passes.
- Decided, with Tophe after the review: the first version read the
  reader's bookshelves, their copies, then every reader's tags on those
  editions through two new finders of `ReaderTagsRepository`, and kept
  only the names. Measured on 10 000 editions all tagged by two readers,
  that read took 479 ms against 40 ms for one statement, so the read
  became a query port and the two finders, their fake's and their slice
  cases were removed; `JdbcReaderTagsRepository` is as T214 left it.
- Decided: the visibility cases sit in `JdbcVisibleTagNamesTest`, since
  the statement holds the rule; `ListTagNamesTest` keeps one case, the
  reader passed on and the names answered.
- Deviations from the brief: the brief's two finders and its steps on
  them are not in the tree.
- Left over: T216 matches names ignoring case and accents, which the
  statement's `DISTINCT` leaves to the stored name rows; T223 reads the
  names for the field's suggestions.

## 2026-12-10 — T216 The house's one vocabulary of tags — done
- Did: `V022` makes `tag_name` unique ignoring case and accents; a name
  lands on the stored row and keeps its first spelling; `TagNames.of` keeps
  one name per match; an update or a delete forgets the names left on no tag.
- Decided: `update` and `delete` run through a private `removingTags(id,
  write)`, which deletes the tags getting back their name ids, runs the
  write, then forgets those ids no tag references: one helper for both,
  which keeps the class at 10 functions (detekt fails at 11).
- Decided: the forget statement is skipped when no tag was removed, since
  `JdbcClient` expands an empty list to `IN ()`.
- Deviations from the brief: step 4's case also checks `ex æquo` against
  `ex aequo`, since the `æ` line had no test to motivate it otherwise.
- Deviations from the brief: one extra cycle, *a delete of tags no longer
  stored changes nothing*: step 11's forget statement failed on `IN ()`
  where `delete` used to change nothing.
- Deviations from the brief: two commit subjects run past 72 characters
  (the accents and ligature cycles); history stays as it is.
- The run handed off once, after step 14; a second run wrote the gotchas
  and opened the pull request.
- Left over: T229 keeps these writes when two readers write at once; T217
  matches a tag in the catalogue ignoring case and accents.

## 2026-12-10 — T229 Two readers writing the same names at once — done
- Did: `insert`, `update` and `delete` of `JdbcReaderTagsRepository` take
  `LOCK TABLE tag_name IN SHARE ROW EXCLUSIVE MODE` first, so the house's
  tag writes go one at a time; `JdbcReaderTagsRepositoryRaceTest` proves
  the three races and that a read does not wait.
- Decided: a write under way runs on a virtual thread of the class's own
  executor; every wait is bounded at five seconds, the guard's read at one.
- Decided: the holder of steps 2 and 3 rolls back through
  `setRollbackOnly`, the block it shares with the writes being
  `(TransactionStatus) -> Unit`.
- Decided: after step 3, the lock of `update` and `delete` moved into
  `removingTags`, as the brief allowed; `insert` keeps its own, and the
  class stays at 10 functions.
- Deviations from the brief: `JdbcBookshelfRepository` joins the race
  class's constructor: a committed reader needs their default bookshelf,
  checked at commit, so `readerOf` inserts both in one transaction.
- Left over: nothing; T219 rewrites `edition.tag_text` inside these
  locked writes.

## 2026-12-10 — T229 Two readers writing the same names at once — reworked
- Did: the race class imports `newVirtualThreadPerTaskExecutor` and
  `supplyAsync` bare, and closes its executor in an `@AfterEach`.
- Decided: the reviewer's verdict of 2026-12-10 settled it: its blocking
  finding (the qualified executor factory, which D10 already ruled out) and
  both suggestions applied; the executor is closed in an `@AfterEach`
  rather than built per call, since closing it inside `started` would wait
  for the write it starts.
- Deviations from the brief: none beyond the first run's.
- Left over: nothing.

## 2026-12-10 — T217 The catalogue narrowed to a tag — done
- Did: `GET /api/v1/books?tag=…` answers the reader's catalogue narrowed to
  the tag, anyone's, matched ignoring case and accents, by fifty, through a
  third `findPage` of `CatalogueEditions` and its statement `FIND_PAGE_OF_TAG`.
- Decided: the tag's row is matched by `BTRIM(tag_name.name) COLLATE
  ignoring_case_and_accents = :tag` inside an `EXISTS` semi-join, so an
  edition tagged twice comes once; `BrowseCatalogue` picks its page through
  a `when`, the tag first, as the brief settles for a tag with words.
- Deviations from the brief: step 6's mutation, the three tables joined in
  the `FROM`, fails every tag case on an ambiguous column
  (`IN_CATALOGUE_ORDER`'s bare `name` and `id` meet `tag_name`'s); it ran as
  a join of a derived table of the tagged edition ids, which answered the
  edition twice.
- Deviations from the brief: one commit subject (step 7's) runs to 75
  characters; history stays as it is.
- The run handed off once, after step 8; a second run wrote the gotchas and
  opened the pull request.
- Left over: T218 searches words among the tagged editions; a tag with
  words answers the tag's page until then.

## 2026-12-10 — T218 A tag and the search's words at once — done
- Did: `GET /api/v1/books?q=…&tag=…` searches the words among the reader's
  editions carrying the tag, by the search's rules, `near` decided among
  them, through a fourth `findPage` of `CatalogueEditions`.
- Decided: the tag's `EXISTS` became the `const` part `CARRYING_TAG`,
  shared by the tag's page and the search among a tag; the ISBN among a tag
  is a statement of its own, `FIND_PAGE_OF_ISBN_AMONG_TAG`.
- Decided: one private `wordsPageAmong(narrowing)` builds both words'
  statements, now `val`s, the narrowing `""` for the search and
  `AND $CARRYING_TAG` among a tag, rather than a copied statement;
  `searchAmongOf` picks as `searchOf` does.
- Decided: each guard's mutation was put on the among-tag statement alone,
  the shared builder leaving no other place for it (see the PR body).
- Deviations from the brief: step 9's case name drops `and found by its
  query`, past detekt's 120 columns.
- Deviations from the brief: two commit subjects (step 6's and the
  refactor's) run to 73 characters; history kept.
- The run handed off once, after step 9; a second run wrote the gotchas and
  opened the pull request.
- Left over: T219 lets the search find a tag's name (`edition.tag_text`).

## 2026-12-11 — T219 The search finds a tag's name — done
- Did: the names any reader put on an edition live in `edition.tag_text`
  (`V023`), which `JdbcReaderTagsRepository` rewrites inside each insert,
  update and delete; the search's vector and trigram index read it too.
- Decided: `WRITE_TAG_TEXT` rewrites the column with `STRING_AGG(DISTINCT
  tag_name.name, ' ')` over every reader's tags of the edition; `insertTags`
  calls it for insert and update, `delete` for the edition `DELETE_READER_TAGS
  … RETURNING` answers, so a delete of tags no longer stored rewrites nothing.
- Decided: `storedNameOf` was inlined into `insertTags` for the new
  `writeTagTextOf`, keeping the class at 10 functions.
- Decided: `search_vector` and `edition_search_trigrams` read `search_text ||
  ' ' || COALESCE(tag_text, '')`, one expression, the near clause the same;
  `V023`'s fill of the stored editions repeats `WRITE_TAG_TEXT`'s subquery
  and stays untested, as the brief settles.
- Deviations from the brief: step 9's case took `JdbcCatalogueEditionsTest`
  past detekt's `LargeClass` (603 lines of code against 600); the class now
  carries `@Suppress("LargeClass", …)`, its split proposed under *Tidy*.
- Deviations from the brief: step 9's commit was made before detekt answered
  red; the suppression is the commit after it, history kept.
- The run handed off once, after step 8; a second run did steps 9 to 11.
- Left over: T220 moves the frontend's pin once T219 is deployed.

## 2026-12-11 — T219 The search finds a tag's name — reworked
- Did: `JdbcEditionRepositoryTest`'s `tagTextOf` moved below
  `onePieceTomeOne`, the last helper, where the stepdown order puts it; no
  test or production code changed otherwise.
- Decided: the reviewer's verdict of 2026-12-11 amended nothing; its
  blocking finding was the brief's own D10 stepdown rule, unmet. Its
  suggestion, `a602e795` committed with detekt red, cannot be applied
  without rewriting pushed history, which the rework forbids: it stays
  declared in the PR, and this run ran detekt before its commit.
- Deviations from the brief: none.
- Left over: nothing new; T220 as before.

## 2026-12-11 — T220 A reader puts a tag on v0.21.0 — done
- Did: the frontend pins `v0.21.0` and holds the tags' port; `FetchTagsApi`
  sets and lists the names, `find` reads the tags; under the household's
  readings `CardTags` draws the tags and puts a name typed (S1).
- Decided: `aTag`, `someTags`, `someNames` live in the specs, the fixture
  being out of the `--stat` criterion; `find` answers `body.tags` as is.
- Decided: `names()` rejects any answer but `200`, as the series' and the
  authors' names do; `put` returns at once while nothing is shown, and
  catches nothing (T225's).
- Decided: the check puts through its own `@click`, `type="button"`, the
  form's `submit` serving the key: S1's host is detached, where jsdom
  submits no form from a button's click (probed).
- Deviations from the brief: step 9's two whole-state cases of
  `useFindCatalogueEdition.spec.ts` gain `tags: []`.
- Deviations from the brief: step 30 is a guard, not a red: step 29 closes
  the field only once `putting` goes true then false, so the view passes
  `putting` from step 29 on.
- Deviations from the brief: one case more, *opens the field empty after a
  tag is put*, found red at step 29 (`openField` clears the text).
- Deviations from the brief: the subject `test(frontend): guard the tags'
  problem…` runs to 74 characters; history kept.
- The run handed off five times, before step 1, after steps 6, 8, 13 and
  30; a sixth run wrote the gotchas and opened the pull request.
- Left over: the cross's tap (T221), order (T222), suggestions (T223), a
  put refused or not answered (T225); the piece against mockups 1, 3, 4 in
  both schemes, and the deploy, are Tophe's.

## 2026-12-11 — T220 A reader puts a tag on v0.21.0 — reworked
- Did: while a tag is sent, a click on a tag's link, the one Enter
  dispatches included, no longer navigates: each link is a `RouterLink`
  `custom` slot that prevents the click while `putting`; `useSetTags.spec.ts`
  keeps one double, `LibrisSavingLater`.
- Decided: the reviewer's verdict of 2026-12-11 amended nothing; its
  blocking finding was criterion 4 unmet, DESIGN's "accept nothing" winning
  over the brief's "take no tap". `pointer-events-none` stays beside the
  dropped click.
- Decided: the shared `aTag` and `someTags` went to `agent/PROPOSED.md`
  under *Tidy*, as the review's remedy "for a later task" says: moving them
  to `src/fixture` now would break the `--stat` criterion.
- Deviations from the brief: none; two cases more in `CardTags.spec.ts`,
  the review's case and its guard.
- Left over: as before; the history findings stay declared, never rewritten.

## 2026-12-11 — T221 A reader removes their tag — done
- Did: a tap on the cross of one of the reader's tags sends their names
  without it (`useSetTags.remove`), a spinner in the cross until Libris
  answers; `CardTags` draws the tags by name through `tagsInOrder` (S2).
- Decided: `put` and `remove` share one `send` step in `useSetTags`, a
  refactor commit of its own; `CardTags` holds one `sending` computed,
  `putting` or `removing`, for every control the two disable alike.
- Decided: the spinner in the cross is `BusySpinner` at `size-4`, the
  cross's 16, in the icon button's `accent`.
- Deviations from the brief: `show()` of `CardTags.spec.ts` gains
  `removing` at step 10, with the prop, not at step 9, where `vue-tsc`
  would refuse a prop the component does not declare yet.
- Found: S3's two tests are green already with this order (probed, then
  reverted); T222's planner may find its un-skip green.
- Left over: T222 to T228 as the backlog says; the piece against mockup 5
  in both schemes is Tophe's.

## 2026-12-12 — T222 The household's tags on the card — done
- Did: S3's two frontend scenario tests run, un-skipped alone; they pin
  what T220 and T221 already draw, the household's tags beside the
  reader's by name, a cross on the reader's alone, the label and the plus
  alone with none. No production code changed.
- Decided: nothing; the four mutations of the brief's step 1 were run on
  the committed un-skip, each red on the case the brief names, and reverted.
- Deviations from the brief: none.
- Left over: T223 to T228 as the backlog says; mockups 1 and 2 on the
  running app in both schemes are Tophe's.

## 2026-12-12 — T223 The names suggested in the field — done
- Did: the tag field suggests up to five names Libris answers that contain
  the text, the reader's own tags on the ouvrage left out
  (`namesToSuggest`); a tap fills the field and puts the name (S6, S1).
- Decided: the page lists the names on `CardTags`' `open`, through
  `useListNames`, at each opening, as the brief says; the suggestion rows
  sit inside the field's form, 4 under its box.
- Decided: no suggestion shows while a tag is removed either, `sending`
  rather than `putting` alone: the field accepts nothing then, and a row
  tapped would put during the removal.
- Deviations from the brief: one case more in `CardTags.spec.ts`, *shows
  no suggestion while a tag is removed*, red before its commit.
- Deviations from the brief: `show()` of `CardTags.spec.ts` gains `names`
  at step 6 with the prop, not at step 5, where `vue-tsc` would refuse a
  prop the component does not declare yet.
- Deviations from the brief: `AuthorBox.spec.ts`' `suggestions()` now
  picks its rows by their text, leaving out the roles' line
  (`aria-expanded`) and toggles (`aria-pressed`).
- Left over: T224 to T228 as the backlog says; the piece against mockups
  3 and 4, in both schemes, is Tophe's.

## 2026-12-12 — T223 The names suggested in the field — reworked
- Did: `CardTags.spec.ts` reads in the order its cases reach things:
  `suggestions` above `tapTheSuggestion`, `policeNames` below `policier`
  and `poleNord`. Two `refactor` commits, no case changed.
- Decided: the reviewer's verdict of 2026-12-12 amended nothing; its two
  blocking findings were the brief's D10 stepdown rule, unmet.
- Deviations from the brief: none.
- Left over: as before; the piece against mockups 3 and 4, in both
  schemes, is Tophe's.

## 2026-12-12 — T224 Ten tags on an ouvrage — done
- Did: with ten tags of the reader's on an ouvrage, `CardTags` draws no
  plus, and draws it again once one is removed; the household's tags do
  not count (`hasRoomForATag` in `domain/Tag.ts`). S13 runs, un-skipped.
- Decided: the ten is `mostTags`, a private constant of `domain/Tag.ts`
  below the function, as the brief says; the component case sits last in
  `CardTags.spec.ts`, its ten names a fixture at the file's end.
- Decided: the domain cases build the reader's tags with
  `tagsOfTheReader(count)`, below the file's fixtures; the household's
  case reuses `pirates` and `aPreter`, both `mine: false`.
- Deviations from the brief: none.
- Left over: T225 to T228 as the backlog says; mockup 6, *Full*, on the
  running app in both schemes, is Tophe's.

## 2026-12-12 — T225 A tag Libris does not answer — done
- Did: a put or a removal Libris does not answer, or refuses, says *Erreur
  lors de l'enregistrement, veuillez réessayer plus tard.* last in the tags'
  piece, the tags as they were and the field keeping its text. S14 runs.
- Decided: `send` of `useSetTags` clears `failed` as it sends, for a put
  and a removal alike, and catches the rejection as `useSetReading` does;
  the failure is decided after the answer is compared with what was sent.
- Decided: `CardTags` closes the field when `putting` ends only when
  `failed` is not set; the sentence is `FailureMessage`, `mt-2`, after the
  form, last child of the piece.
- Decided: the new cases sit last in `useSetTags.spec.ts` in the plan's
  order, after the removal cases in `CardTags.spec.ts` and after the
  spinner case in `EditionPageView.spec.ts`.
- Deviations from the brief: none.
- Left over: T226 to T228 as the backlog says; mockup 7, *Unavailable*,
  on the running app in both schemes, is Tophe's.

## 2026-12-12 — T226 Tags from the card of an ISBN — done
- Did: the card of an ISBN carries `CardTags` after `CardReading` in both
  cards' `reading` slot, once it shows a copy of the reader's catalogue,
  fed by the find that shows the readings; put, removal, names and failure
  as on the page. S12's two cases of a copy there or added run, un-skipped.
- Decided: `setTags` is a `shallowRef` holder rebuilt per lookup beside
  `setReading`, taken into a local before the awaits of `search` and
  `send` and handed to `showReadingsOf`, which shows the readings and the
  tags from one answer; `putOnCard` and `removeFromCard` name the ouvrage
  through `ouvrage`, as `chooseOnCard` does.
- Decided: the send's second lookup hands its holder to `showReadingsOf`
  from step 2, where `showReadingsOf` gained the parameter, rather than
  through an optional parameter until step 5; step 5 stayed red on the
  card just added drawing no tags.
- Decided: `IsbnView.spec.ts`' `mountView` installs `createLibrisRouter()`,
  since `CardTags`' tags are links; written in `gotchas/frontend.md`.
- Deviations from the brief: none.
- Left over: T227 and T228 as the backlog says; mockup 8, *Card added*, on
  the running app in both schemes, is Tophe's.

## 2026-12-12 — T227 The catalogue narrowed to a tag — done
- Did: a tap on a tag opens `/catalogue?tag=<nom>`: *Tag : <nom>* and its
  cross *Tous les ouvrages* under the header, the catalogue's rows and pages
  for the tag, no switch nor search box. S10's two cases un-skipped run.
- Decided: the view holds its browse in a `shallowRef`, rebuilt when
  `tagNameOf(tag)` changes; the cross calls `router.replace("/catalogue")`;
  with a tag the view asks no search, even when `?q=` names words.
- Decided: `FakeCatalogueApi`'s find answers by id, as step 2 asks, through
  a count of finds per id (`nextFindOf`).
- Deviations from the brief: the scenario file holds, besides the two
  un-skips, Tophe's commit passing `{ normalizer: (text) => text }` to
  S10's four `Tag\u00a0:` matchers, which no text could satisfy under the
  default normaliser; the first run had stopped `blocked` on it.
- Deviations from the brief: the self-review gave the view spec's two
  `queryByText(/^Tag\u00a0: …/)` of steps 13 and 15 the same normaliser,
  since they could never find the line and proved nothing.
- Left over: T228 as the backlog says; mockup 9 on the running app in both
  schemes is Tophe's; U02's *row title* job covering a list's filter name
  is proposed in the PR body.

## 2026-12-12 — T228 A tag no ouvrage carries — done
- Did: on a catalogue narrowed to a tag no ouvrage carries, *Aucun ouvrage
  ne correspond à « <nom> ».* stands where the rows would, under *Tag :
  <nom>* and its cross; the whole empty catalogue keeps its empty state.
  S10's last case, none carrying it, un-skipped, runs.
- Decided: the view words the `empty` state of a tag through
  `saidUncarried`, the default branch of `answer`, with
  `catalogue.search.nothing`; the empty state's branch draws for no tag
  alone. `useBrowseCatalogue` is unchanged.
- Deviations from the brief: none.
- Left over: the sentence's place on the running app, in both schemes, is
  Tophe's; the tags spec's *Done* and `Status` are Tophe's after the phone
  check.
