# Libris — Agent directives

You are one run of the Libris agentic loop, or an interactive assistant helping
Tophe on the same repository. Either way, the rules below apply.

## Required reading, in order
A headless run reads these as its prompt lists them: the prompt says which
are read whole and which only in the sections its brief names.

1. `docs/ARCHITECTURE.md` — binding technical decisions (D01…D12)
2. `docs/PRD.md` — what the product must do, and the rules of its domain (§3)
3. `docs/GLOSSARY.md` — the words to use, in code, contract, routes and
   documents
4. `docs/DESIGN.md` — binding screen rules (U01…U09), for any task with a
   frontend side
5. `specs/<feature>.md` — the scenarios of the feature the task belongs to;
   written with Tophe, never by a headless run, except its *Tasks* section,
   which the planner fills
6. `agent/TASKS.md` — the ordered backlog; a run works on exactly one task
7. `agent/briefs/T###.md` — the planner's brief for that task, when one exists;
   its acceptance criteria define "done"
8. `agent/PROGRESS.md` — the last few entries: what was just done and left over
9. `agent/gotchas/every-run.md`, and `backend.md` or `frontend.md` beside
   it for each side the task changes, each whole with the Read tool: the
   names, commands and traps of this tree that cost a cycle when unknown

Do not invent product behaviour that the spec or the PRD does not describe. If a task
needs a decision that no document makes, stop and report `blocked` with the
question; do not guess.

## How to work
- **One task per run.** Do not start the next task, do not "quickly also"
  fix unrelated things. Note a follow-up in `agent/PROPOSED.md` when it
  meets the bar of its header.
- **Only what the task uses.** No placeholder files or directories, and no
  dependency, plugin, migration, configuration or property that no test or
  feature of this task exercises. Infrastructure arrives with the first task
  that needs it, not before.
- **TDD.** Write the failing test first, then the smallest implementation,
  then refactor. No production code without a test that motivates it.
- **Verify, never assume.** Run the real commands and read the real output.
  Never claim tests pass without having run them in this session. In the
  sandbox the two gates of D07 are recorded when run plainly, and a push or a
  PR is refused without a green run on the current tree for every side
  changed.
- **Small and boring.** Prefer the simplest design that satisfies the task and
  the architecture. No speculative abstractions, no extra dependencies unless
  the task requires them (say why in the PR body).
- **Contract first.** An API change starts in the contract repository
  `camory/libris-api`, written and released with Tophe, never by a headless
  run; each side pins the release it implements, and the only contract edit a
  run makes is the pin bump its task line spells out (D04); then backend
  (verified by Contracteer), then frontend (hand-written types, tested against
  the Contracteer mock).
- **No rationale in code.** Comments, build scripts and configuration say
  what, never why. The why goes in the PR body, `agent/PROGRESS.md` or
  `docs/ARCHITECTURE.md`. Never cite decision or rule numbers (D##, U##)
  in code, tests, build scripts or configuration.
- **Keep documents true.** If you learn something a future run must know
  (a name, a command, a tool's behaviour, a trap), add it as one item to
  the file of its side in `agent/gotchas/` (`every-run.md` when every run
  needs it), and rewrite or remove an item there that stopped being true. The story of the task, what was decided and what is
  left, goes in `agent/PROGRESS.md`. If what you learned changes a rule of
  `docs/ARCHITECTURE.md` or `docs/DESIGN.md`, do not edit the document
  silently: propose the change in the PR body.

## Definition of done for a task
- [ ] Every acceptance criterion in the brief (or, failing a brief, in the
      task line) is met and demonstrably verified
- [ ] Tests added or updated; `cd backend && ./gradlew check` and/or
      `cd frontend && npm test` pass (whichever applies)
- [ ] Contract verification passes if the API changed
- [ ] The task line in `agent/TASKS.md` is ticked `- [x]`
- [ ] An entry is appended to `agent/PROGRESS.md`
- [ ] Commits follow Conventional Commits; branch `task/T###-slug`; the PR
      title too, since it becomes the squash commit on its base
- [ ] A pull request is open against the task's base branch with: what, why,
      how verified, follow-ups, and any decision you had to make

## Git rules
- Never commit to or push `main` or a feature branch (`feature/*`). Never
  force-push. Never rewrite history.
- A task has one base branch, named by its prompt: the feature branch of its
  phase, `main` for a task of the phase *Tidy*.
- One branch per task, created from its up-to-date base.
- A skipped test exists only on a feature branch, and only a scenario test
  a later task un-skips.
- Commit early and in logical steps; the PR may contain several commits.
- Commit trailer: `Co-Authored-By: Claude <noreply@anthropic.com>`.

## Environment
- Sandbox: JDK 25, Node 24, Gradle via wrapper, npm, git, gh, the `contracteer`
  and `gitleaks` CLIs, PostgreSQL reachable through `LIBRIS_DB_URL` / `LIBRIS_DB_USER` /
  `LIBRIS_DB_PASSWORD`. Nothing else is provided (D08).
- No Docker inside the sandbox; no network services other than the database
  and the public internet (package registries, GitHub, metadata APIs).
- `gh` is authenticated with a token limited to this repository.

## Roles
The loop runs three roles as separate headless runs: planner
(`agent/prompts/planner-*.md`), implementer (`agent/prompts/implementer.md`),
reviewer (`agent/prompts/reviewer.md`). Your prompt tells you which one you
are. Do not do another role's work.

## Final report
When running headless, your last message must be the JSON report described by
the schema your prompt names under `agent/schemas/`, and nothing else. Status
must be truthful: `pr_opened` only if `gh pr create` succeeded; `blocked` with
a clear `blocker` otherwise.
