# Libris — Gotchas, every run

What a run must know before it starts, learned on this tree and still true.
This file is read by every role; `backend.md` and `frontend.md` beside it
by a run that changes that side. Each is read whole, with the Read tool. An
item is a fact that costs a cycle when unknown: a name, a command, a tool's
behaviour, a trap. It goes in the file of the side it concerns, here when
every run needs it. A rule belongs in `docs/ARCHITECTURE.md` or
`docs/DESIGN.md`, a follow-up in `agent/PROPOSED.md`, the story of a task in
`agent/PROGRESS.md`. An item is rewritten or removed the day it stops being
true; the diary keeps the date it was found.

## The sandbox and the tools
- The proof hook counts any command containing `gradlew … check` or
  `npm test` as a gate run, `--dry-run`, pipes and heredoc text included:
  run the gate plainly, last in its command, and write files with the Write
  tool.
- A server started inside a tool call dies with the call (`bootRun`, `npm
  run dev`, `contracteer mock`). Start it as a background task, wait with
  `curl --retry 30 --retry-connrefused`, stop it by task id. A foreground
  `sleep` is refused.
- A headless run that ends its turn to wait for a background task is asked
  for its final report at once, before the task's result, and woken again
  when the task ends, which gives a second report (T159's review). Run the
  gate in the foreground.
- `pkill -f` or `pgrep -af` with a pattern that appears in the tool call's
  own command line kills or matches the call itself (exit 144). Match on
  something else, or stop the process from what started it.
- A backslash-u escape of the non-breaking space (U+00A0) typed in a tool
  call's input, a Write, an Edit or a Bash heredoc alike, arrives in the
  file as the literal character, invisible in a diff (seen 2026-10-29).
  Write a plain space there and turn it into the escape with `sed`, or
  find the literal with `grep -c $'\xC2\xA0' <file>` and replace it with
  `sed -i 's/\xC2\xA0/\\u00A0/g' <file>`.
- The other way round, Greek letters typed in an Edit arrived in the file
  as their backslash-u escapes (seen 2026-11-03), and so did *è* and *î*
  in an Edit that also held a `\u00A0` escape (seen 2026-12-12), while a
  Write and a Bash heredoc kept them. Check with `od -c`; a script that
  builds the letters from their code points (Python's `chr(0x3a3)`) puts
  them back.
- A Bash command whose text holds the two-letter ISO code of Sundanese as a
  word is refused by the sandbox hook (*No privilege escalation*): check
  such a list from a script file written with the Write tool.
- `git checkout <file>` reverts to the last commit, not to the working tree:
  commit the cycle before a mutation check.
- A commit subject over 72 characters is a review finding, and a subject
  naming the field and the message runs past it: count before the push
  with `git log --format=%s origin/main.. | awk 'length > 72'`. The PR
  title counts too: `feat(frontend): T### ` takes 21 of the 72, so a task
  title past 51 characters is shortened in the title (T136).
- `gh pr edit N --body-file <file>` updates a body (it worked on
  2026-10-19); it once failed here with a GraphQL error about classic
  Projects, and then `gh api -X PATCH repos/camory/libris/pulls/N -F
  body=@file` does the same over REST. The label form,
  `gh pr edit N --add-label`, works. `gh` GraphQL calls are rate-limited:
  poll `gh pr checks` every 30 s or more, and merge through REST
  (`gh api -X PUT repos/camory/libris/pulls/N/merge -f
  merge_method=squash`) when `gh pr merge` is throttled.
- The loop takes the agent PostgreSQL down at the end of a run; a host gate
  then fails with connection refused until
  `docker compose --env-file agent/.env -f agent/compose.yaml up -d postgres`.
  `backend/.env.test` points the host gate at that database, and
  `FreshSchema` wipes it: what was entered by hand through `bootRun`, which
  reads `backend/.env`, is gone after a gate.
- From the host, the frontend gate needs Node 24 and `contracteer` on the
  `PATH`; without them it runs inside the sandbox image,
  `docker run --rm -v "$PWD":/work -w /work/frontend libris-agent:local
  'npm test'`, with the network on, since the mock reads the contract from
  GitHub. The sandbox is the other way round: Node 24, `npm` and
  `/usr/local/bin/contracteer` are there and there is no `docker`, so a run
  inside it calls the gate directly.
- In a Perl one-liner, `print "$1" if $1 =~ /x/` prints an empty
  capture: the successful inner match resets `$1`. The line still counts
  right; copy the capture first (`my $t = $1;`) to read it (T260).

## Contract and release
- The contract is OpenAPI 3.1.0 since `v0.9.0`, 3.0.3 before: a field that
  may be null says `type: [<type>, "null"]` where 3.0 said `nullable: true`,
  and a reference that may be null is a `oneOf` of it and `type: "null"`, as
  `Edition.series`. A side whose pin is older still reads 3.0.3. On an
  operation without parameters a response example creates no scenario; the
  verifier emits one generated case.
- On an operation with a `400` response and a typed body, the verifier adds
  a case of its own, `auto: body type mismatch`, and expects `400` with the
  declared problem body: the backend answers a `Problem` to a body of the
  wrong types, not Spring's plain 400. A body that is a bare array gets no
  such case: `PUT /api/v1/me/tags/{bookId}` of `v0.21.0` runs four cases,
  none of them `auto: body type mismatch` (T212). A `format: uuid` path
  parameter gets such a case too, `auto: path 'id' type mismatch`, whose
  value is `<<not-a-uuid>>` since Contracteer 4.1.0 (4.0.0 sent
  `<<not a string/uuid>>`, whose encoded slash Tomcat rejected with its own
  `text/html` 400 before Spring), answered `400`, `404` or `422` with the
  declared problem body. No hand-written `400` scenario removes a generated
  case. The add's bookshelf id is `format: uuid` since `v0.9.0`, so its
  `auto: path 'id' type mismatch` case runs, and `ProblemAdvice`'s
  `TypeMismatchException` handler answers it before the controller.
- A scenario needs its key on a request element when the operation has
  one: a key on the response alone creates no scenario there, and the mock
  answers random data. The request without an optional query parameter is
  the example `null` on that parameter, whose schema must then admit null
  (`type: [<type>, "null"]`); a `null` example on a response header is sent
  as the four letters, so "no header" has no example and a page's end
  travels in the body.
- The verifier checks an answer against the schema only, never against the
  example's value, so an example fixes an input the server must accept and
  nothing else (measured on Contracteer 4.1.1, 2026-09-30). A `2xx`
  response with no key is sent as a generated case, its body built from the
  schema; with a key it runs as that scenario, checked on the schema, so a
  changed example value leaves the run green. A key counts for a response
  when the response holds an example under it or when the key starts with
  its status: `201_ADD_ONE_PIECE_1` on the request alone runs keyed, its
  answer checked on the `Copy` schema, where `ADD_ONE_PIECE_1` would leave
  the `201` generated; `404_UNKNOWN_ISBN` on the request alone builds the
  404 scenario. A keyed error case with no body example still checks the
  status, the content type and the `Problem` schema. A generated `isbn13`
  only matches the pattern and fails its check digit about nine times in
  ten, hence the keyed examples of the ISBN operations' 200 and 201. The
  response examples of the document exist for the mock only (see the mock
  items of `frontend.md`). A response with two content types gets one
  generated case per type, each with a random parameter value; the cover
  operation answers `image/*` alone, one case sent with `Accept: image/*`,
  any image accepted, no example needed. `externalValue` is not read: the
  example is seen as null.
- A `pattern` beside `minLength` or `maxLength` makes Contracteer ignore
  the lengths: it warns `'minLength'/'maxLength' ignored because 'pattern'
  takes precedence` at start, and the mock then accepts a text of any
  length the pattern matches (measured on Contracteer 4.1.1, 2026-12-07).
  A bound that must hold goes in the pattern, as `TagName` of `v0.21.0`,
  `^\S(.{0,28}\S)?$`, 1 to 30 characters.
- The verifier's generated `2xx` case sends every optional query parameter
  at once, `GET /api/v1/editions?q=…&tag=…&after=…`, and expects the `2xx`:
  an operation answers its parameters together. The verifier adds a
  refusal of its own for a type mismatch only, never for a `pattern` or a
  length: such a `400` is verified once an example keys it, as
  `400_TAG_TOO_LONG` on `tag`. An operation with two `uuid` query
  parameters gets one type-mismatch case, on one of them: `GET
  /api/v1/editions` had it on `after` at `v1.2.0` and has it on
  `bookshelf` at `v1.3.0`.
- A keyed scenario fixes the request elements that carry its key and
  nothing else, the rest is generated: `400_TAG_TOO_LONG`, keyed on `tag`
  alone, arrives with a generated `q` and `after`, and
  `404_NOT_IN_MY_CATALOGUE` of `PUT /api/v1/me/tags/{editionId}`, keyed on
  the path alone, with a generated body of valid names.
- The backend's `ApiContractTest` is a web slice over `MockitoBean` use
  cases, so a stub answering `any()` serves the generated cases, where a
  stub on exact arguments answers nothing to a random value. The reviewer
  checks the number of cases a PR claims against `tests=` in
  `backend/build/test-results/test/TEST-fr.amory.libris.ApiContractTest.xml`:
  read it there after the gate, never count by hand.
- No schema of the contract says `additionalProperties: false` since
  `v0.11.0`; the backend pins `v1.4.0` since T349, the frontend `v1.3.0`
  since T339, so no verifier refuses an extra
  field in any answer. The keyword cannot sit on a branch of an `allOf` anyway: the standard applies
  each branch on its own, so the base refuses the fields the other branch
  adds. A property declared again in a second branch tightens the base's,
  `isbn13` never null on `IsbnLookup`.
- Contracteer honours `readOnly`: the mock answers `400` to a request whose
  body carries a read-only field, even empty. The contract avoids `readOnly`
  and gives a request its own schema instead.
- Body examples live under `components/examples` and the operations point at
  them with `$ref`; the mock and the verifier resolve them. YAML anchors and
  the `<<` merge key stay out of the document: `<<` is YAML 1.1, and a raw
  reader sees the anchor, not the body.
- A release is `git tag vX.Y.Z <merge sha> && git push origin vX.Y.Z`, then
  `gh release create vX.Y.Z --title vX.Y.Z --generate-notes`; `--target
  <sha>` is refused. Tag only after the CI run on `main` has pushed the
  `sha-` images. The ghcr images are public: pulling needs no login.
- The `images` job proves an image builds, nothing runs it: nginx, the
  `HEALTHCHECK`, the SPA fallback and the `/session` redirect are exercised
  only by a deploy and the phone check.
