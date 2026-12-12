# Libris — Proposed

> Changes that could be a task today: a bug with how it is reproduced, or a
> duplication or smell that names its files. One bullet each, three lines
> at most, with the date and where it was found, under *Bugs*, *Tidy* or
> *Loop, CI and gate*. Nothing else goes here: a note that waits for a day
> that has not come is not written, a product question goes to the pull
> request's **Follow-ups**, a fact learned to `agent/PROGRESS.md`, a tool or
> version to watch to `agent/gotchas/`.
>
> At each spec's Done walk, Tophe reads the file with Claude and promotes or
> deletes every entry. A promoted entry moves to *Promoted*; the planner
> plans that section as the phase *Tidy*, each entry prefixed with the ID
> of its task, and the run that ticks a task removes its entries. An entry
> no run may do, the loop, CI and the gate, or Tophe's scenario tests,
> moves to *With Tophe* instead and leaves when it is done in a session.
> Nothing else here is picked up by a run.

## Tidy

## Loop, CI and gate

## Promoted

- T235 Backend: `library`'s `BookshelfName.kt` and `tag/TagNames.kt` each hold
  the same private `folded` (NFD, marks dropped, lower case, `œ`/`æ` spelt
  out); share one inside `library/domain` (found on T216, 2026-12-10).
- T236 Backend tests: `JdbcCatalogueEditionsTest` passed detekt's `LargeClass`
  (600 lines) and carries `@Suppress("LargeClass")`; split it by the port's
  pages, the search's cases in a class of their own (T219, 2026-12-11).
- T234 Frontend tests: `FetchTagsApi.spec.ts` and `FetchCatalogueApi.spec.ts`
  each hold the same `aTag` and `someTags` matchers; move them to a
  `fixture/TagShapes.ts` beside `ReadingShapes.ts` (T220's review, 2026-12-11).
- T230 Frontend tests: no case of `CatalogueView.spec.ts` asserts the `X` at 22
  in the cross *Tous les ouvrages* of a catalogue narrowed to a tag (T227's
  review, 2026-12-12).
- T233 Frontend tests: `EditionPageView.spec.ts` and `IsbnView.spec.ts` each
  hold a `putTheTag` and a `typeInTheTagField`; share them in
  `src/fixture` (T223's and T226's reviews, 2026-12-12).
- T231 Frontend: `domain/Tag.ts` writes `tags.filter((tag) => tag.mine)` in two
  functions; name it once (T224's review, 2026-12-12).
- T232 Frontend: the two cards of `IsbnView.vue` repeat the same `CardReading`
  and `CardTags` slot, and `showReadingsOf` now shows the tags too; one
  slot content, and a name that says both (T226's review, 2026-12-12).

## With Tophe

- Backend: `BnfSource` builds its cover candidate on the constant
  `https://catalogue.bnf.fr/couverture` while `libris.sources.bnf-covers-url`
  exists; build it on the setting, with `FastEntryScenarios` reading the
  stub's address, a scenario edit that is Tophe's (Tophe, 2026-11-14).
- Backend tests: `SummaryScenarios` boots a context of its own for its
  `spring.flyway.target=12`; migrating to 12 through a `Flyway` built from
  the context's configuration, as its second half already does, would let
  it share the scenario context. Tophe's scenario (Tophe, 2026-11-14).
- Frontend: the ports answer `{ outcome: "problem"; type }`, so a
  `/problems/…` slug crosses into the application layer and every fake and
  view speaks it. The adapter alone should turn the status into an outcome
  in the spec's words (`unknown`, `unavailable`, `refused`…), the views map
  outcomes to messages, and the `Fetch*Api` specs assert outcomes; the
  failure Givens of thirteen scenario test files change with it, Tophe's
  (found reviewing contract v0.8.0 with Tophe, 2026-09-30).
- Contract: `Problem.type` in `camory/libris-api` is described as "a slug
  the client switches on", while since T060 both clients read the HTTP
  status and fall back on `type`; reword it at the next contract release
  (found on T060, 2026-10-06).
- Contract and backend: the add's `201` answers a `Copy` with no id of its
  edition, so the card of an ISBN looks the ISBN up again after an add to
  set a reading; an edition id in the answer means reviewing the backend's
  model of an add too (found writing reading's S8 with Tophe, 2026-11-29).
- Loop: `sandbox_down` runs `compose down`, which leaves the one-off `run`
  container, so an interrupted loop leaves the agent running and spending.
  Remove the run containers too (`docker compose rm -sf agent`, to verify),
  with a case in `agent/test-loop.sh` (found 2026-09-08).
- Loop: resume after the usage window resets. A role whose JSON ends with
  `is_error: true` and "You've hit your session limit · resets …" leaves no
  report and the loop exits 6 with the task half done. Sleep until the
  reset and rerun the role once with `claude -p --resume <session_id>`,
  with a case in `agent/test-loop.sh` (seen 2026-09-08).
- Gate: nothing runs Prettier, so `src/domain/Copy.ts`,
  `src/scenario/CoversScenarios.spec.ts`,
  `src/scenario/ReadingScenarios.spec.ts` and
  `src/ui/components/SourceEditionCard.spec.ts` are unformatted on `main`
  and `npm run format` rewrites them. Add a `prettier --check` to the
  frontend gate and format the four (found on T032, decided 2026-11-14).
- Frontend tests: `SearchScenarios` writes a `later()` of its own, a
  promise settled by hand; take the generic of `src/fixture` once it is
  there, a scenario edit, Tophe's (T178, 2026-11-14).
- Frontend tests: three scenario files define and delete a `scrollIntoView`
  that `vitest.setup.ts` now defines for every spec file; drop theirs, a
  scenario edit, Tophe's (found on T188, 2026-11-15).
- No check holds a commit subject to D10's 72 characters: T184, T185,
  T189, T203, T204, T227 and T228 slipped; a `guardrails` step over the
  PR's commits, or the sandbox's guard hook on `git commit`, would refuse
  it (found on T189, 2026-11-15).
