#!/usr/bin/env bash
# Behavioural tests of loop.sh's state derivation against a fake gh. Run by CI.
set -euo pipefail
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT

mkdir -p "$tmp/bin"
cat >"$tmp/bin/gh" <<'FAKE'
#!/usr/bin/env bash
# Fake gh: answers `gh pr list ... --jq <expr>` from $GH_PRS (a JSON array) and
# `gh pr view <n> ... --jq <expr>` from the entry of $GH_PRS numbered <n>.
if [[ "$1 $2" == "pr view" ]]; then
  printf '%s' "${GH_PRS:-[]}" | jq -r ".[] | select(.number == $3) | ${@: -1}"
else
  head=; for ((i = 1; i <= $#; i++)); do [[ "${!i}" == --head ]] && { i=$((i + 1)); head="${!i}"; }; done
  printf '%s' "${GH_PRS:-[]}" | jq -r --arg head "$head" '[.[] | select($head == "" or .headRefName == $head)]' | jq -r "${@: -1}"
fi
FAKE
chmod +x "$tmp/bin/gh"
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

exit "$fail"
