#!/usr/bin/env bash
# Behavioural tests of loop.sh's state derivation against a fake gh. Run by CI.
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT

mkdir -p "$tmp/bin"
cat >"$tmp/bin/gh" <<'FAKE'
#!/usr/bin/env bash
# Fake gh: answers `gh pr list ... --jq <expr>` from $GH_PRS (a JSON array),
# `gh pr view <n> ... --jq <expr>` from the entry of $GH_PRS numbered <n>, and
# `gh run list ... --jq <expr>` from $GH_RUNS, most recent first, kept to --event when given.
# `gh pr merge` exits with $GH_MERGE_RC, 0 by default.
if [[ "$1" == api || "$1 $2" == "pr create" ]]; then
  for arg in "$@"; do
    file="${arg#body=@}"
    if [[ -f "$file" ]]; then cat "$file"; else echo "$arg"; fi
  done >>"$GH_CALLS"
elif [[ "$1 $2" == "pr merge" ]]; then
  exit "${GH_MERGE_RC:-0}"
elif [[ "$1 $2" == "run list" ]]; then
  event=; for ((i = 1; i <= $#; i++)); do [[ "${!i}" == --event ]] && { i=$((i + 1)); event="${!i}"; }; done
  printf '%s' "${GH_RUNS:-[]}" | jq -r --arg event "$event" '[.[] | select($event == "" or .event == $event)]' | jq -r "${@: -1}"
elif [[ "$1 $2" == "pr view" ]]; then
  printf '%s' "${GH_PRS:-[]}" | jq -r ".[] | select(.number == $3) | ${@: -1}"
else
  head=; for ((i = 1; i <= $#; i++)); do [[ "${!i}" == --head ]] && { i=$((i + 1)); head="${!i}"; }; done
  printf '%s' "${GH_PRS:-[]}" | jq -r --arg head "$head" '[.[] | select($head == "" or .headRefName == $head)]' | jq -r "${@: -1}"
fi
FAKE
chmod +x "$tmp/bin/gh"
export GH_CALLS="$tmp/gh-calls"
export PATH="$tmp/bin:$PATH"

# shellcheck disable=SC1091
source "$here/loop.sh"
have_remote() { return 0; }

fail=0
check() {  # check <name> <expected> <actual>
  if [[ "$3" == "$2" ]]; then echo "ok   $1"; else echo "FAIL $1: expected '$2', got '$3'"; fail=1; fi
}

export GH_PRS='[]'
check "branch_pr: no PR yields nothing" "" "$(branch_pr task/T001-x)"
check "open_plan_pr: no PR yields nothing" "" "$(open_plan_pr)"

export GH_PRS='[{"number":12,"state":"OPEN","headRefName":"task/T001-x"}]'
check "branch_pr: an open PR yields 'number state'" "12 OPEN" "$(branch_pr task/T001-x)"
check "open_plan_pr: a task PR is not a plan PR" "" "$(open_plan_pr)"

export GH_PRS='[{"number":7,"state":"OPEN","headRefName":"plan/2026-09-08","baseRefName":"main"}]'
check "open_plan_pr: a plan/* PR yields its number" "7" "$(open_plan_pr)"

check "use_base: no feature is main" "main" "$(use_base ""; echo "$BASE")"
check "use_base: a feature is its branch" "feature/photo-scan" "$(use_base photo-scan; echo "$BASE")"
check "open_plan_pr: a plan PR against main is not a feature's" "" "$(use_base photo-scan; open_plan_pr)"
export GH_PRS='[{"number":8,"state":"OPEN","headRefName":"plan/2026-12-26","baseRefName":"feature/photo-scan"}]'
check "open_plan_pr: a feature's plan PR is not main's" "" "$(open_plan_pr)"
check "open_plan_pr: a feature's plan PR yields its number" "8" "$(use_base photo-scan; open_plan_pr)"
export GH_PRS='[{"number":12,"baseRefName":"feature/photo-scan"}]'
check "pr_base: the branch a PR targets" "feature/photo-scan" "$(pr_base 12)"

check "merge_pr: a merge the command reports is done" "0" \
  "$(GH_PRS='[{"number":12,"state":"MERGED"}]' merge_pr 12 2>/dev/null; echo $?)"
check "merge_pr: a PR merged though the command failed is done" "0" \
  "$(GH_MERGE_RC=1 GH_PRS='[{"number":12,"state":"MERGED"}]' merge_pr 12 2>/dev/null; echo $?)"
check "merge_pr: a PR still open after the command failed is not" "1" \
  "$(GH_MERGE_RC=1 GH_PRS='[{"number":12,"state":"OPEN"}]' merge_pr 12 2>/dev/null; echo $?)"

BOTH='[{"event":"pull_request","status":"completed","conclusion":"failure"},{"event":"push","status":"completed","conclusion":"success"}]'
check "ci_state: no run is none" "none" "$(GH_RUNS='[]' ci_state abc push)"
check "ci_state: a run still going is running" "running" \
  "$(GH_RUNS='[{"event":"push","status":"in_progress","conclusion":""}]' ci_state abc push)"
check "ci_state: the push run is green under a red pull request run" "green" "$(GH_RUNS="$BOTH" ci_state abc push)"
check "ci_state: the pull request run is red beside a green push run" "red" "$(GH_RUNS="$BOTH" ci_state abc pull_request)"
check "ci_state: a commit with a pull request run alone has no push run" "none" \
  "$(GH_RUNS='[{"event":"pull_request","status":"completed","conclusion":"success"}]' ci_state abc push)"

export GH_PRS='[{"number":12,"labels":[{"name":"review:approve"},{"name":"rework"}]}]'
check "pr_has_label: a set label is found" "yes" "$(pr_has_label 12 rework && echo yes || echo no)"
export GH_PRS='[{"number":12,"labels":[{"name":"review:approve"}]}]'
check "pr_has_label: a missing label is not" "no" "$(pr_has_label 12 rework && echo yes || echo no)"
export GH_PRS='[{"number":12,"labels":[{"name":"review:changes"}]}]'
check "rework_wanted: review:changes alone sends the PR back" "yes" "$(rework_wanted 12 && echo yes || echo no)"
export GH_PRS='[{"number":12,"labels":[{"name":"review:approve"}]}]'
check "rework_wanted: an approved PR without the rework label is not sent back" "no" "$(rework_wanted 12 && echo yes || echo no)"

check "fill: a placeholder takes its value verbatim, ampersand and slash included" "a x && y /z b" "$(fill "a {{K}} b" "K=x && y /z")"
check "fill: a placeholder with no value is left as it is" "a {{K}} b" "$(fill "a {{K}} b" "J=1")"

# pr_reviews: what the human wrote on the PR; pr_rework_input: everything written since its last commit, the reviewer's verdict included
export GH_PRS='[{"number":12,
  "commits":[{"committedDate":"2026-09-26T23:33:49Z"},{"committedDate":"2026-09-26T22:00:00Z"}],
  "reviews":[{"submittedAt":"2026-09-26T21:00:00Z","body":"before the last commit"},
             {"submittedAt":"2026-09-27T08:02:32Z","body":"## Changes requested\nno query port"},
             {"submittedAt":"2026-09-27T08:30:00Z","body":""}],
  "comments":[{"createdAt":"2026-09-26T23:39:32Z","body":"## Reviewer verdict: APPROVE\nBlocking: 0"},
              {"createdAt":"2026-09-27T09:00:00Z","body":"and a second thought"}]}]'
check "pr_reviews: every review and comment, oldest first, verdicts and empty bodies left out" \
  $'--- 2026-09-26T21:00:00Z\nbefore the last commit\n\n--- 2026-09-27T08:02:32Z\n## Changes requested\nno query port\n\n--- 2026-09-27T09:00:00Z\nand a second thought' \
  "$(pr_reviews 12)"
check "pr_rework_input: reviews, comments and the verdict newer than the last commit, oldest first, empty bodies left out" \
  $'--- 2026-09-26T23:39:32Z\n## Reviewer verdict: APPROVE\nBlocking: 0\n\n--- 2026-09-27T08:02:32Z\n## Changes requested\nno query port\n\n--- 2026-09-27T09:00:00Z\nand a second thought' \
  "$(pr_rework_input 12)"
export GH_PRS='[{"number":12,"commits":[{"committedDate":"2026-09-26T23:33:49Z"}],"reviews":[],
  "comments":[{"createdAt":"2026-09-26T23:30:00Z","body":"## Reviewer verdict: APPROVE"}]}]'
check "pr_rework_input: nothing newer than the last commit yields nothing" "" "$(pr_rework_input 12)"

# merge_main: main is brought into the feature branch, against a real repository and its origin
origin="$tmp/origin.git"; repo="$tmp/repo"
git init -q --bare "$origin"; git init -q -b main "$repo"
git -C "$repo" config user.email test@example.com; git -C "$repo" config user.name test
put() {  # put <branch> <file> <content> — one commit on the branch, pushed
  git -C "$repo" switch -q "$1"; echo "$3" >"$repo/$2"
  git -C "$repo" add "$2"; git -C "$repo" commit -q -m "$2 on $1"; git -C "$repo" push -q origin "$1"
}
echo base >"$repo/a"; git -C "$repo" add a; git -C "$repo" commit -q -m init
git -C "$repo" remote add origin "$origin"; git -C "$repo" push -q -u origin main
git -C "$repo" switch -q -c feature/x; git -C "$repo" push -q -u origin feature/x
merged() {  # merged <base> → the exit code of merge_main standing on the base
  local rc=0
  ( cd "$repo" && git switch -q "$1" && BASE="$1" && merge_main ) >/dev/null 2>&1 || rc=$?
  echo "$rc"
}
readied() {  # readied <base> → the exit code of base_ready standing on the base
  local rc=0
  ( cd "$repo" && git switch -q "$1" && BASE="$1" && base_ready ) >/dev/null 2>&1 || rc=$?
  echo "$rc"
}
CI_POLL_SECONDS=0 CI_APPEAR_POLLS=2
GREEN='[{"event":"push","status":"completed","conclusion":"success"}]' RED='[{"event":"push","status":"completed","conclusion":"failure"}]'
holds_main() { git -C "$repo" merge-base --is-ancestor origin/main "$1" && echo yes || echo no; }
head_of() { git -C "$repo" rev-parse "$1"; }

before=$(head_of feature/x)
check "merge_main: a feature level with main is left alone" "0 same" "$(merged feature/x) $([[ "$(head_of feature/x)" == "$before" ]] && echo same || echo moved)"
put main b "from main"; put feature/x c "from the feature"
check "merge_main: main moved, the feature takes it" "0 yes" "$(merged feature/x) $(holds_main feature/x)"
check "merge_main: the merge is pushed" "yes" "$(git -C "$repo" fetch -q origin; holds_main origin/feature/x)"
put main a "main's line"; put feature/x a "the feature's line"
before=$(head_of origin/feature/x)
check "merge_main: a conflict stops the loop" "2" "$(merged feature/x)"
check "merge_main: a conflict leaves the tree clean and pushes nothing" "clean same" "$([[ -z "$(git -C "$repo" status --porcelain)" ]] && echo clean || echo dirty) $([[ "$(head_of origin/feature/x)" == "$before" ]] && echo same || echo moved)"
# base_ready: main merged in, then the CI of the feature branch's head, answered by the fake gh
git -C "$repo" switch -q feature/x
git -C "$repo" merge -q -X ours -m "the conflict resolved by hand" origin/main >/dev/null 2>&1; git -C "$repo" push -q origin feature/x
export GH_RUNS="$GREEN"
check "base_ready: a green head lets the loop go on" "0" "$(readied feature/x)"
export GH_RUNS="$RED"
check "base_ready: a red head stops the loop" "2" "$(readied feature/x)"
export GH_RUNS='[]'
check "base_ready: a head CI never ran on lets the loop go on" "0" "$(readied feature/x)"
put main d "from main again"
check "base_ready: after its own merge, no CI run stops the loop" "2" "$(readied feature/x)"
put main e "and again"
export GH_RUNS="$GREEN"
check "base_ready: after its own merge, a green run lets the loop go on" "0 yes" "$(readied feature/x) $(git -C "$repo" fetch -q origin; holds_main origin/feature/x)"
export GH_RUNS='[]'
check "base_ready: main is not concerned" "0" "$(readied main)"

before=$(head_of main)
check "merge_main: main itself is left alone" "0 same" "$(merged main) $([[ "$(head_of main)" == "$before" ]] && echo same || echo moved)"

# cmd_status: the next task and its branch come from the functions below, not from the repository
ENV_FILE=/nonexistent
next_task() { echo T001; }
task_branch() { printf '%s' "${TASK_BRANCH:-}"; }
status_line() { cmd_status | grep -m1 "^ *$1:" | sed -E 's/^ *[^:]+: +//'; }

export GH_PRS='[]' TASK_BRANCH=
check "cmd_status: no plan PR shows none" "none" "$(status_line 'open plan PR')"
check "cmd_status: no task branch shows pending" "pending" "$(status_line 'brief phase')"

export GH_PRS='[{"number":7,"state":"OPEN","headRefName":"plan/2026-09-08","baseRefName":"main","url":"https://x/pull/7"},{"number":12,"state":"CLOSED","headRefName":"task/T001-x","url":"https://x/pull/12","labels":[{"name":"review:approve"}]}]'
export TASK_BRANCH=task/T001-x
check "cmd_status: a plan PR shows its number and URL once" "#7 https://x/pull/7" "$(status_line 'open plan PR')"
check "cmd_status: a task branch shows once" "done on task/T001-x" "$(status_line 'brief phase')"
check "cmd_status: a task PR shows once with its state" "PR #12 (CLOSED)" "$(status_line 'implement')"
check "cmd_status: a review label shows" "review:approve" "$(status_line 'review')"
check "cmd_status: the base shows" "main" "$(status_line 'base')"

# the sandbox of a checkout: its own compose project on the one network, against a fake docker that records its calls
check "project_of: a checkout's project carries its folder's name" "libris-agent-libris-series-search" "$(project_of /home/x/libris-series-search)"
check "project_of: what a project name cannot hold becomes a dash" "libris-agent-libris-two" "$(project_of /home/x/Libris.Two)"
check "COMPOSE: the loop speaks to its checkout's project" "yes" "$([[ " ${COMPOSE[*]} " == *" -p $(project_of "$ROOT") "* ]] && echo yes || echo no)"
check "COMPOSE: the loop's database takes a free port of the host" "yes" "$([[ " ${COMPOSE[*]} " == *" LIBRIS_DB_HOST_PORT=0 "* ]] && echo yes || echo no)"
cat >"$tmp/bin/docker" <<'FAKE'
#!/usr/bin/env bash
# Fake docker: records its arguments in $DOCKER_CALLS; `docker network inspect <name>` succeeds for a name listed in $DOCKER_NETWORKS.
echo "$*" >>"$DOCKER_CALLS"
if [[ "$1 $2" == "network inspect" ]]; then [[ " ${DOCKER_NETWORKS:-} " == *" $3 "* ]]; fi
FAKE
chmod +x "$tmp/bin/docker"
export DOCKER_CALLS="$tmp/docker-calls"
docker_called() {  # docker_called <words> → yes when a recorded call holds them
  grep -q -- "$1" "$DOCKER_CALLS" && echo yes || echo no
}
: >"$DOCKER_CALLS"; DOCKER_NETWORKS="" sandbox_up
check "sandbox_up: a missing network is created on the fenced subnet" "yes" "$(docker_called 'network create --subnet 172.30.0.0/24 libris-sandbox')"
check "sandbox_up: the database of the checkout's project is started" "yes" "$(docker_called "compose -p $(project_of "$ROOT") .* up -d --wait postgres")"
: >"$DOCKER_CALLS"; DOCKER_NETWORKS="libris-sandbox" sandbox_up
check "sandbox_up: a network already there is left alone" "no" "$(docker_called 'network create')"

# run_role: what the sandbox is launched with, against a fake compose that records its arguments
cat >"$tmp/bin/compose" <<FAKE
#!/usr/bin/env bash
printf '%s\n' "\$@" > "$tmp/compose.args"
echo '{"type":"result","structured_output":{"status":"pr_opened"}}'
FAKE
chmod +x "$tmp/bin/compose"
COMPOSE=("$tmp/bin/compose")
MODEL=m EFFORT=e MAX_TURNS=1 MAX_BUDGET_USD=1 AUTOCOMPACT=190000
mkdir -p agent/logs
launched_with() {  # launched_with <role> → the arguments compose received, on one line
  run_role "$1" T000 >/dev/null
  rm -f "${LAST_LOG%.json}".{json,jsonl,stderr}
  tr '\n' ' ' <"$tmp/compose.args"
}
IMPLEMENTER_HANDOFF_AT=120000 IMPLEMENTER_AUTOCOMPACT=1000000
args="$(launched_with implementer)"
check "run_role: a role's handoff threshold reaches the sandbox" "yes" "$([[ "$args" == *"-e LIBRIS_HANDOFF_AT=120000 agent "* ]] && echo yes || echo no)"
check "run_role: a role's own window replaces the general one" "yes" "$([[ "$args" == *"--autocompact '1000000'"* ]] && echo yes || echo no)"
args="$(launched_with reviewer)"
check "run_role: a role without a threshold is given none" "yes" "$([[ "$args" == *"-e LIBRIS_HANDOFF_AT= agent "* ]] && echo yes || echo no)"
check "run_role: the base reaches the sandbox" "yes" "$([[ "$args" == *"-e LIBRIS_BASE_BRANCH=main "* ]] && echo yes || echo no)"
BASE=feature/photo-scan
check "run_role: a feature's base reaches the sandbox" "yes" "$([[ "$(launched_with reviewer)" == *"-e LIBRIS_BASE_BRANCH=feature/photo-scan "* ]] && echo yes || echo no)"
BASE=main
check "run_role: a role without a window takes the general one" "yes" "$([[ "$args" == *"--autocompact '190000'"* ]] && echo yes || echo no)"

# implement: a fresh implementer after each handoff, against a fake run_role that answers the statuses it is given in turn
run_role() { echo "$1" >>"$tmp/runs"; STATUS=$(sed -n "$(wc -l <"$tmp/runs")p" "$tmp/statuses"); }
implemented() {  # implemented <status>... → "<runs> <exit code>" of implement over those answers
  printf '%s\n' "$@" >"$tmp/statuses"; : >"$tmp/runs"
  local rc=0
  ( implement T001 task/T001-x ) >/dev/null 2>&1 || rc=$?
  echo "$(wc -l <"$tmp/runs") $rc"
}
IMPLEMENTER_SEGMENTS=4
check "implement: a pull request on the first run launches one implementer" "1 0" "$(implemented pr_opened)"
check "implement: a handoff launches a fresh implementer" "2 0" "$(implemented handoff pr_opened)"
check "implement: handoffs up to the bound stop the loop as blocked" "4 4" "$(implemented handoff handoff handoff handoff pr_opened)"

# notify: one Telegram message through a fake curl that records its arguments, one per line
cat >"$tmp/bin/curl" <<'FAKE'
#!/usr/bin/env bash
printf '%s\n' "$@" >>"$CURL_CALLS"
exit "${CURL_EXIT:-0}"
FAKE
chmod +x "$tmp/bin/curl"
export CURL_CALLS="$tmp/curl-calls"
notified() {  # notified <text> → what curl was handed, on one line, or nothing when it was not called
  : >"$CURL_CALLS"
  ( BASE=feature/photo-scan; notify "$1" ) >/dev/null 2>&1
  tr '\n' ' ' <"$CURL_CALLS"
}
unset TELEGRAM_BOT_TOKEN TELEGRAM_CHAT_ID
check "notify: without a bot and a chat nothing is sent" "" "$(notified "T271 awaits you")"
export TELEGRAM_BOT_TOKEN=123:abc TELEGRAM_CHAT_ID=42
sent=$(notified "T271 awaits you")
check "notify: the message goes to the bot's sendMessage" "yes" "$([[ "$sent" == *"https://api.telegram.org/bot123:abc/sendMessage"* ]] && echo yes || echo no)"
check "notify: the message goes to the chat" "yes" "$([[ "$sent" == *"chat_id=42"* ]] && echo yes || echo no)"
check "notify: the message names the feature" "yes" "$([[ "$sent" == *"text=[photo-scan] T271 awaits you"* ]] && echo yes || echo no)"
check "notify: on main the message names the loop" "yes" "$(: >"$CURL_CALLS"; ( BASE=main; notify "T268 awaits you" ) >/dev/null 2>&1; grep -qx 'text=\[libris\] T268 awaits you' "$CURL_CALLS" && echo yes || echo no)"
check "notify: a message that cannot be sent does not stop the loop" "0" "$( ( export CURL_EXIT=7; notify "T271 awaits you" ) >/dev/null 2>&1; echo $?)"
died() {  # died <message> <code> → "<exit code> <the text curl was handed>"
  : >"$CURL_CALLS"
  local rc=0
  ( BASE=feature/photo-scan; die "$1" "$2" ) >/dev/null 2>&1 || rc=$?
  echo "$rc $(grep '^text=' "$CURL_CALLS" || true)"
}
check "die: a stop is notified, with its message" "4 text=[photo-scan] stopped: planner blocked: no spec" "$(died "planner blocked: no spec" 4)"
export GH_PRS='[{"number":12,"url":"https://x/pull/12"}]'
check "awaits: a PR waiting for the human is notified, with what holds it, bare when the backlog does not name the task" \
  "text=[photo-scan] T271 awaits you (review:question): https://x/pull/12" \
  "$(: >"$CURL_CALLS"; ( cd "$tmp" && BASE=feature/photo-scan && awaits T271 12 review:question ) >/dev/null 2>&1; grep '^text=' "$CURL_CALLS" || true)"

# held_for and settle: a task PR of a feature merges by itself unless something holds it
mkdir -p "$repo/agent"
git -C "$repo" switch -q feature/x
printf -- '- [x] T001 done\n- [x] T002 this one\n- [ ] T003 next\n' >"$repo/agent/TASKS.md"
git -C "$repo" add agent; git -C "$repo" commit -q -m backlog; git -C "$repo" push -q origin feature/x
labelled() { export GH_PRS="[{\"number\":12,\"url\":\"https://x/pull/12\",\"headRefOid\":\"abc\",\"labels\":[${1:+{\"name\":\"$1\"\}}]}]"; }
held() {  # held <base> <ci> → what holds PR 12, or nothing
  local answered="$2"
  ( cd "$repo" && BASE="$1" && ci_state() { echo "$answered"; } && held_for 12 ) 2>/dev/null
}
labelled review:changes
check "held_for: a PR the reviewer sent back is held by its verdict" "review:changes" "$(held feature/x green)"
labelled review:question
check "held_for: a question holds the PR" "review:question" "$(held feature/x green)"
labelled ""
check "held_for: a PR with no verdict is held" "no verdict" "$(held feature/x green)"
labelled review:approve
check "held_for: on main an approved PR is the human's" "review:approve" "$(held main green)"
check "held_for: a red CI holds the PR" "review:approve, CI red" "$(held feature/x red)"
check "held_for: a PR CI never ran on is held" "review:approve, CI none" "$(held feature/x none)"
check "held_for: approved and green: nothing holds the PR" "" "$(held feature/x green)"
check "task_title: the words after the number, of a task done or not" "this one|next|" "$(cd "$repo" && echo "$(task_title T002)|$(task_title T003)|$(task_title T009)")"
check "started: the start of a task is notified with its title" "text=[x] T003 started: next" \
  "$(: >"$CURL_CALLS"; ( cd "$repo" && BASE=feature/x && started T003 ) >/dev/null 2>&1; grep '^text=' "$CURL_CALLS" || true)"
check "resumed: a task taken up again is notified as resumed, with its title" "text=[x] T003 resumed: next" \
  "$(: >"$CURL_CALLS"; ( cd "$repo" && BASE=feature/x && resumed T003 ) >/dev/null 2>&1; grep '^text=' "$CURL_CALLS" || true)"
settled() {  # settled <task> → "<exit code> <merges asked> <the text curl was handed>", the backlog read by loop.sh's own next_task
  : >"$CURL_CALLS"; : >"$tmp/merges"
  local rc=0
  ( source "$here/loop.sh" && have_remote() { return 0; } && cd "$repo" && BASE=feature/x && ci_state() { echo green; } && merge_pr() { echo "$1" >>"$tmp/merges"; } && settle "$1" 12 ) >/dev/null 2>&1 || rc=$?
  echo "$rc $(wc -l <"$tmp/merges") $(grep '^text=' "$CURL_CALLS" || true)"
}
check "settle: a PR nothing holds is merged, and the human told where the feature stands" \
  "0 1 text=[x] T002 merged: 2 of 3 done, next T003 next" "$(settled T002)"
labelled review:question
check "settle: a held PR is left to the human, told why" \
  "1 0 text=[x] T003 next — awaits you (review:question): https://x/pull/12" "$(settled T003)"
labelled review:approve
printf -- '- [x] T001 done\n- [x] T002 this one\n- [x] T003 last\n' >"$repo/agent/TASKS.md"
git -C "$repo" commit -q -am "all done"; git -C "$repo" push -q origin feature/x
check "settle: the last task merged, the feature awaits the human's read" \
  "0 1 text=[x] T002 merged: 3 of 3 done, the feature awaits your read" "$(settled T002)"
unset TELEGRAM_BOT_TOKEN TELEGRAM_CHAT_ID

# read: what the merged task PRs of a feature leave for the human's read, in the order they merged
check "section: the lines under a heading, up to the next of its level" "- one
- two" "$(printf '### Blocking\nnone\n\n### Suggestions\n- one\n- two\n\n### Acceptance criteria\n- [x] done\n' | section '### Suggestions')"
check "section: a section that says none is empty" "" "$(printf '## Follow-ups\nNone.\n\n🤖 Generated with x\n' | section '## Follow-ups')"
mkdir -p "$repo/agent/briefs"
printf '# T002\n\n**First of its kind:** the first call to a service\noutside.\n\n## Goal\n' >"$repo/agent/briefs/T002.md"
printf '# T003\n\n**First of its kind:** none. A second refusal.\n\n## Goal\n' >"$repo/agent/briefs/T003.md"
git -C "$repo" add agent; git -C "$repo" commit -q -m briefs; git -C "$repo" push -q origin feature/x
export GH_PRS='[
 {"number":14,"headRefName":"task/T003-z","mergedAt":"2026-01-03T00:00:00Z","body":"## What\nx\n\n## Follow-ups\nNone.\n","comments":[{"body":"## Reviewer verdict: APPROVE\n\n### Suggestions\nnone\n"}]},
 {"number":13,"headRefName":"plan/2026-01-02","mergedAt":"2026-01-02T00:00:00Z","body":"## Follow-ups\n- not a task\n","comments":[]},
 {"number":12,"headRefName":"task/T002-y","mergedAt":"2026-01-01T00:00:00Z","body":"## What\nx\n\n## Follow-ups\n- later b\n\n🤖 Generated with x\n","comments":[{"body":"## Reviewer verdict: REQUEST CHANGES\n\n### Suggestions\n- an old one\n"},{"body":"a word"},{"body":"## Reviewer verdict: APPROVE\n\n### Blocking\nnone\n\n### Suggestions\n- rename a\n\n### Acceptance criteria\n- [x] c\n"}]},
 {"number":11,"headRefName":"task/T001-w","mergedAt":"2025-12-31T00:00:00Z","body":"## What\nx\n","comments":[]}]'
check "read: each merged task PR's first of its kind, last verdict's suggestions and follow-ups, in merge order; a task with nothing is left out" \
"### T002 this one — #12

**First of its kind:** the first call to a service outside.

**Suggestions**
- rename a

**Follow-ups**
- later b" "$(cd "$repo" && BASE=feature/x && feature_read)"

# the read is kept in the body of the feature's PR to main, between two marks
check "with_read: a body with no read gets it at its end" "by hand

<!-- read:start -->
## Left by the tasks

- a
<!-- read:end -->" "$(printf 'by hand\n' | with_read '- a')"
check "with_read: the read already there is replaced, the rest kept" "by hand
<!-- read:start -->
## Left by the tasks

- b
<!-- read:end -->
after" "$(printf 'by hand\n<!-- read:start -->\nold\n<!-- read:end -->\nafter\n' | with_read '- b')"
check "with_read: an empty body is the read alone" "<!-- read:start -->
## Left by the tasks

- a
<!-- read:end -->" "$(with_read '- a' </dev/null)"
check "with_read: blank lines at the end of the body are not kept" "5" \
  "$(printf '<!-- read:start -->\nold\n<!-- read:end -->\n\n\n' | with_read '- a' | wc -l | tr -d ' ')"
published() {  # published → "<what publish_read said> <the calls gh was handed, on one line>"
  : >"$GH_CALLS"
  echo "$(cd "$repo" && BASE=feature/x && publish_read) $(tr '\n' ' ' <"$GH_CALLS")"
}
check "publish_read: with no PR for the feature a draft is opened to main, the read its body" "yes" \
  "$([[ "$(published)" == " pr create --draft --base main --head feature/x --title feat: x --body-file <!-- read:start --> ## Left by the tasks  ### T002 this one — #12"* ]] && echo yes || echo no)"
tasks_prs="$GH_PRS"
export GH_PRS="${tasks_prs%]},
 {\"number\":20,\"headRefName\":\"feature/x\",\"body\":\"by hand\"}]"
check "publish_read: the feature's PR gets the read in its body, what was written by hand kept" "yes" \
  "$([[ "$(published)" == "20 api -X PATCH repos/{owner}/{repo}/pulls/20 -F by hand  <!-- read:start --> ## Left by the tasks  ### T002 this one — #12"* ]] && echo yes || echo no)"
export GH_PRS="${tasks_prs%]},
 {\"number\":20,\"headRefName\":\"feature/x\",\"body\":\"by hand\"},
 {\"number\":30,\"headRefName\":\"task/T009-q\",\"headRefOid\":\"abc\",\"url\":\"https://x/pull/30\",\"labels\":[{\"name\":\"review:approve\"}]}]"
: >"$GH_CALLS"
( source "$here/loop.sh" && have_remote() { return 0; } && cd "$repo" && BASE=feature/x && ci_state() { echo green; } && merge_pr() { :; } && settle T009 30 ) >/dev/null 2>&1
check "settle: after a merge the read is written on the feature's PR" "yes" "$(grep -q 'pulls/20' "$GH_CALLS" && echo yes || echo no)"

# first_free_id: the first task number no backlog on origin holds, against a real repository and its origin
ids_origin="$tmp/ids-origin.git"; ids="$tmp/ids"
git init -q --bare "$ids_origin"; git init -q -b main "$ids"
git -C "$ids" config user.email test@example.com; git -C "$ids" config user.name test
git -C "$ids" remote add origin "$ids_origin"
backlog() {  # backlog <branch> <from> <content> — the branch, cut from <from>, with that agent/TASKS.md, pushed
  git -C "$ids" switch -q -C "$1" "$2"; mkdir -p "$ids/agent"; printf '%s\n' "$3" >"$ids/agent/TASKS.md"
  git -C "$ids" add agent; git -C "$ids" commit -q -m "backlog on $1"; git -C "$ids" push -q origin "$1"
}
first_free() { ( cd "$ids" && first_free_id ); }
git -C "$ids" commit -q --allow-empty -m init; git -C "$ids" push -q -u origin main
check "first_free_id: no backlog anywhere starts at T001" "T001" "$(first_free)"
backlog main main $'## Done\n- Phase 0, T001 to T012\n- Row title, T269'
check "first_free_id: a number in the Done section counts" "T270" "$(first_free)"
backlog feature/a main $'- [x] T270 one\n- [ ] T287 two'
git -C "$ids" switch -q main
check "first_free_id: another feature's backlog counts, seen from main" "T288" "$(first_free)"
backlog plan/2026-12-27 main $'- [ ] T290 three'
git -C "$ids" switch -q main; git -C "$ids" branch -q -D feature/a plan/2026-12-27; git -C "$ids" update-ref -d refs/remotes/origin/plan/2026-12-27
check "first_free_id: an open plan's backlog counts, fetched when the checkout has not seen it" "T291" "$(first_free)"

held() {  # held → the exit code of hold_checkout
  local rc=0
  ( hold_checkout ) >/dev/null 2>&1 || rc=$?
  echo "$rc"
}
LOCK="$tmp/loop.lock"
check "hold_checkout: a checkout no loop holds is taken" "0" "$(held)"
exec 8>"$LOCK"; flock -n 8
check "hold_checkout: a checkout another loop holds stops the loop" "1" "$(held)"
check "hold_checkout: the loop that is refused says why" "another loop holds this checkout" "$( ( hold_checkout ) 2>&1 | cut -d' ' -f2- )"
exec 8>&-
check "hold_checkout: a checkout the other loop left is taken" "0" "$(held)"

exit "$fail"
