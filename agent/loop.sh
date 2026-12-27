#!/usr/bin/env bash
# Libris agentic loop — the orchestrator.
#
# Deterministic and stateless: git and GitHub are the state.
#   local branch task/T###-*        → the brief phase is done
#   an open PR on that branch       → the implementation phase is done
#   a review:* label on that PR     → the review phase is done
#   a rework label on that PR       → the human sent it back with a review
#   a review:changes label on it    → the reviewer sent it back with a verdict
#   a review:question label on it   → the reviewer has a question for the human
# Every invocation re-derives where it is and resumes at the right phase.
#
#   agent/loop.sh plan [feature]     planner, backlog mode → plan PR for you to approve
#   agent/loop.sh next [feature]     one task: brief → implement → review, rework when the reviewer blocks, then exit
#   agent/loop.sh run [N] [feature]  up to N tasks, waiting for each PR to be merged between them
#   agent/loop.sh review <pr>        re-run the reviewer on an existing pull request
#   agent/loop.sh rework <pr>        implement what was written on a pull request labelled rework or review:changes, then review it again
#   agent/loop.sh status [feature]   show the derived state, run nothing
#   agent/loop.sh read <feature>     print what the merged task PRs of the feature leave for your read, and write it on the feature's PR
#
# With a feature (photo-scan) the base is its branch (feature/photo-scan): the backlog is read there,
# task branches start from it and pull requests target it. Without one the base is main.
# Before a plan and before each new task, main is merged into the feature branch and pushed,
# and the loop goes on only once CI is green on the branch's head.
# On a feature a task's pull request merges by itself once the reviewer approves and CI is green
# on its head; any other pull request awaits the human.
#
# Read docs/LOOP.md for the why, agent/README.md for setup and exit codes.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
ENV_FILE="agent/.env"
project_of() {  # the compose project of the checkout at $1: one sandbox per checkout
  local folder; folder=$(basename "$1" | tr 'A-Z' 'a-z' | tr -c 'a-z0-9_\n-' '-')
  echo "libris-agent-$folder"
}
COMPOSE=(env LIBRIS_DB_HOST_PORT=0 docker compose -p "$(project_of "$ROOT")" --env-file "$ENV_FILE" -f agent/compose.yaml)
NETWORK=libris-sandbox
SUBNET=172.30.0.0/24
LOCK="agent/logs/loop.lock"

log() { printf '%s %s\n' "$(date '+%H:%M:%S')" "$*"; }
notify() {  # one Telegram message to the human, when a bot and a chat are set; a message that cannot be sent is logged, never fatal
  [[ -n "${TELEGRAM_BOT_TOKEN:-}" && -n "${TELEGRAM_CHAT_ID:-}" ]] || return 0
  local where="${BASE#feature/}"; [[ "$where" != main ]] || where=libris
  curl -s -o /dev/null --max-time 10 --data-urlencode "chat_id=$TELEGRAM_CHAT_ID" --data-urlencode "text=[$where] $*" \
    "https://api.telegram.org/bot$TELEGRAM_BOT_TOKEN/sendMessage" || log "  notification not sent"
}
die() { log "$1"; notify "stopped: $1"; exit "${2:-1}"; }

usage() { sed -n '2,24p' "$0" | sed 's/^# \{0,1\}//'; exit "${1:-0}"; }

# ---------------------------------------------------------------- environment
load_env() {
  [[ -f "$ENV_FILE" ]] || die "missing $ENV_FILE (copy agent/.env.example and fill it in)" 1
  set -a; # shellcheck disable=SC1090
  source "$ENV_FILE"; set +a
  : "${MODEL:=fable}" "${EFFORT:=high}" "${MAX_TURNS:=120}" "${MAX_BUDGET_USD:=15}" "${AUTOCOMPACT:=190000}" "${PR_POLL_SECONDS:=300}" "${CI_POLL_SECONDS:=30}" "${CI_APPEAR_POLLS:=10}" "${REWORK_ROUNDS:=1}" "${IMPLEMENTER_SEGMENTS:=4}"
  [[ -n "${CLAUDE_CODE_OAUTH_TOKEN:-}${ANTHROPIC_API_KEY:-}" ]] || die "no Claude credential in $ENV_FILE" 1
  [[ -n "${GH_TOKEN:-}" ]] || die "no GH_TOKEN in $ENV_FILE" 1
  mkdir -p agent/logs
}

hold_checkout() {  # one loop per checkout, held until the loop ends: a second one stops at once, and tells no one but its terminal
  exec 9>"$LOCK"
  flock -n 9 || { log "another loop holds this checkout"; exit 1; }
}

have_remote() { git remote get-url origin >/dev/null 2>&1; }

# ------------------------------------------------- state derived from git/GitHub
BASE=main
use_base() {  # use_base [feature] — the base is the feature's branch, main without one
  BASE="${1:+feature/$1}"; BASE="${BASE:-main}"
}

sync_base() {
  if have_remote && [[ "$BASE" != main ]]; then
    git fetch -q origin "$BASE" 2>/dev/null || die "no branch $BASE on origin; cut it from main first" 1
  fi
  git checkout -q "$BASE"
  have_remote && git pull -q --ff-only origin "$BASE"
  [[ -z "$(git status --porcelain)" ]] || die "working tree not clean on $BASE; inspect 'git status' and clean up before rerunning" 1
}

merge_main() {  # brings main into the feature branch the loop stands on, and pushes it; a conflict stops the loop. Sets MAIN_MERGED
  MAIN_MERGED=0
  [[ "$BASE" != main ]] && have_remote || return 0
  git fetch -q origin main
  if git merge-base --is-ancestor origin/main HEAD; then return 0; fi
  log "main moved: merging it into $BASE"
  if ! git merge -q --no-edit -m "chore: merge main into $BASE" origin/main >/dev/null 2>&1; then
    git merge --abort
    die "main does not merge into $BASE without a conflict — merge origin/main into $BASE by hand, push it, then rerun" 2
  fi
  git push -q origin "$BASE"
  MAIN_MERGED=1
}

ci_state() {  # CI run of commit $1 for the event $2 (push, pull_request): green, red, running, or none when no run exists
  local run; run=$(gh run list --commit "$1" --workflow ci --event "$2" --limit 1 --json status,conclusion \
    --jq '.[0] // empty | "\(.status) \(.conclusion)"' 2>/dev/null || true)
  case "$run" in
    "") echo none ;;
    "completed success") echo green ;;
    completed*) echo red ;;
    *) echo running ;;
  esac
}

# base_ready — before a plan or a new task on a feature: main is merged in, and CI is not red on the branch's head.
# A head CI never ran on passes, unless the loop has just pushed it: its run is then awaited, CI_APPEAR_POLLS polls at most.
base_ready() {
  [[ "$BASE" != main ]] && have_remote || return 0
  merge_main
  local sha polls=0; sha=$(git rev-parse HEAD)
  while :; do
    case "$(ci_state "$sha" push)" in
      green) return 0 ;;
      red) die "CI is red on $BASE (${sha:0:8}) — fix the branch, then rerun" 2 ;;
      none) (( MAIN_MERGED )) || return 0
            (( polls < CI_APPEAR_POLLS )) || die "no CI run appeared for the merge of main into $BASE (${sha:0:8})" 2
            polls=$(( polls + 1 )) ;;
    esac
    log "waiting on CI for $BASE (${sha:0:8}); next check in ${CI_POLL_SECONDS}s"; sleep "$CI_POLL_SECONDS"
  done
}

next_task() {  # T### of the first unchecked task of the backlog ($1, the working tree's by default), or nothing
  grep -m1 -oE '^- \[ \] T[0-9]{3}' "${1:-agent/TASKS.md}" | grep -oE 'T[0-9]{3}' || true
}

first_free_id() {  # the first task number no backlog on origin holds, whatever its branch: two features never give one number twice
  local highest
  have_remote && git fetch -q origin
  highest=$(git for-each-ref --format='%(refname)' refs/remotes/origin | while read -r ref; do git show "$ref:agent/TASKS.md" 2>/dev/null || true; done \
    | grep -oE 'T[0-9]{3}' | sort | tail -n1 || true)
  highest="${highest#T}"
  printf 'T%03d\n' $(( 10#${highest:-0} + 1 ))
}

task_title() {  # the words after T### on its backlog line, done or not, or nothing
  sed -nE "s/^- \\[[ x]\\] $1 //p" "${2:-agent/TASKS.md}" 2>/dev/null | head -n1
}

task_branch() {  # local branch task/T###-*, or nothing
  git branch --list "task/$1-*" --format='%(refname:short)' | head -n1
}

branch_pr() {  # "<number> <state>" of the most recent PR whose head is $1, or nothing
  have_remote || return 0
  gh pr list --state all --head "$1" --limit 1 --json number,state --jq '.[0] // empty | "\(.number) \(.state)"' 2>/dev/null || true
}

open_plan_pr() {  # number of an open plan/* PR against the base, or nothing
  have_remote || return 0
  gh pr list --state open --json number,headRefName,baseRefName \
    --jq "[.[] | select((.headRefName | startswith(\"plan/\")) and .baseRefName == \"$BASE\")] | .[0].number // empty" 2>/dev/null || true
}

pr_review_label() {  # review:* label on PR $1, or nothing
  gh pr view "$1" --json labels --jq '.labels[].name' 2>/dev/null | grep -E '^review:' | head -n1 || true
}

pr_has_label() { gh pr view "$1" --json labels --jq '.labels[].name' 2>/dev/null | grep -qx "$2"; }

pr_items() {  # reviews and comments on PR $1 newer than $2 (a date, or nothing for all of them), oldest first, empty bodies left out; the reviewer's verdicts too unless $3 is verdicts
  gh pr view "$1" --json reviews,comments --jq "
    [(.reviews[] | {at: .submittedAt, body}), (.comments[] | {at: .createdAt, body})]
    | map(select(.at > \"${2:-}\" and .body != \"\" and (\"${3:-}\" == \"verdicts\" or (.body | startswith(\"## Reviewer verdict\") | not))))
    | sort_by(.at) | .[] | \"--- \\(.at)\\n\\(.body)\\n\"" 2>/dev/null || true
}

pr_reviews() { pr_items "$1" "${2:-}"; }  # what the human wrote on PR $1, since $2 when given

pr_last_commit() { gh pr view "$1" --json commits --jq '.commits | map(.committedDate) | max' 2>/dev/null || true; }

pr_rework_input() { pr_items "$1" "$(pr_last_commit "$1")" verdicts; }  # everything written since the PR's last commit, the reviewer's verdict included

rework_wanted() { pr_has_label "$1" rework || pr_has_label "$1" review:changes; }  # PR $1 was sent back, by the human or by the reviewer

pr_state() { gh pr view "$1" --json state --jq .state 2>/dev/null || echo UNKNOWN; }
pr_base()  { gh pr view "$1" --json baseRefName --jq .baseRefName 2>/dev/null || true; }
pr_head()  { gh pr view "$1" --json headRefOid --jq .headRefOid 2>/dev/null || true; }
pr_url()   { gh pr view "$1" --json url   --jq .url   2>/dev/null || echo "#$1"; }

taken_up() {  # taken_up <task> <started|resumed> — the human is told a task is taken up, with its title
  local title; title=$(task_title "$1")
  notify "$1 $2${title:+: $title}"
}
started() { taken_up "$1" started; }  # the task begins: nothing of it exists yet
resumed() { taken_up "$1" resumed; }  # the task goes on from its branch

awaits() {  # awaits <task> <pr> <what holds it> — the PR is the human's: said on the console and notified
  local url title; url=$(pr_url "$2"); title=$(task_title "$1")
  log "$1 awaits your review ($3): $url"
  notify "$1${title:+ $title —} awaits you ($3): $url"
}

pr_ci() {  # CI on the head of PR $1 once its run has ended: green or red, or none when no run appeared
  local sha polls=0 state; sha=$(pr_head "$1")
  while :; do
    state=$(ci_state "$sha" pull_request)
    case "$state" in
      green|red) echo "$state"; return 0 ;;
      none) (( polls < CI_APPEAR_POLLS )) || { echo none; return 0; }
            polls=$(( polls + 1 )) ;;
    esac
    log "waiting on CI for PR #$1; next check in ${CI_POLL_SECONDS}s" >&2; sleep "$CI_POLL_SECONDS"
  done
}

# held_for <pr> — what keeps the PR for the human, or nothing when it merges by itself:
# on a feature branch, approved by the reviewer, CI green on its head.
held_for() {
  local label ci; label=$(pr_review_label "$1")
  [[ "$label" == review:approve ]] || { echo "${label:-no verdict}"; return 0; }
  [[ "$BASE" != main ]] || { echo "$label"; return 0; }
  ci=$(pr_ci "$1")
  [[ "$ci" == green ]] || echo "$label, CI $ci"
}

merge_pr() {  # merges PR $1: done when its state is MERGED, whatever the command answered
  gh pr merge "$1" --squash --delete-branch >/dev/null || [[ "$(pr_state "$1")" == MERGED ]]
}

settle() {  # settle <task> <pr> — merges the PR nothing holds and says where the backlog stands (returns 0), or leaves it to the human (returns 1)
  local why; why=$(held_for "$2")
  if [[ -n "$why" ]]; then awaits "$1" "$2" "$why"; return 1; fi
  merge_pr "$2" || die "PR #$2 did not merge into $BASE — merge it by hand, then rerun" 2
  sync_base
  local all left next; all=$(grep -cE '^- \[[ x]\] T[0-9]{3}' agent/TASKS.md || true); left=$(grep -cE '^- \[ \] T[0-9]{3}' agent/TASKS.md || true); next=$(next_task)
  local title; title=$(task_title "$next")
  [[ -n "$next" ]] && next="next $next${title:+ $title}" || next="the feature awaits your read"
  log "$1 merged: $(( all - left )) of $all done, $next"
  notify "$1 merged: $(( all - left )) of $all done, $next"
  publish_read >/dev/null 2>&1 || log "  the read of the feature was not written on its PR"
}

wait_for_pr() {  # blocks until PR $1 is MERGED (returns 0) or CLOSED (returns 1)
  while :; do
    local state; state=$(pr_state "$1")
    case "$state" in
      MERGED) log "PR #$1 merged"; return 0 ;;
      CLOSED) log "PR #$1 closed without merge"; return 1 ;;
      *) log "waiting on PR #$1 (state=$state); next check in ${PR_POLL_SECONDS}s"; sleep "$PR_POLL_SECONDS" ;;
    esac
  done
}

# ---------------------------------------------------------------- running a role
fill() {  # fill <text> [KEY=VALUE ...] — replaces every {{KEY}} with its VALUE, verbatim
  local text="$1"; shift
  local kv; for kv in "$@"; do local ph="{{${kv%%=*}}}"; text="${text//"$ph"/"${kv#*=}"}"; done
  printf '%s' "$text"
}

# run_role <role> <tag> [KEY=VALUE ...]
#   role: planner-backlog | planner-brief | implementer | implementer-rework | reviewer  (prompt + schema of that name)
#   tag:  goes into the log file name (task id, "plan", ...)
#   KEY=VALUE: replaces {{KEY}} in the prompt; {{BASE_BRANCH}} is always the base
# Sets STATUS and LAST_LOG. Per-role overrides: PLANNER_BRIEF_MODEL, REVIEWER_EFFORT, IMPLEMENTER_MAX_TURNS, IMPLEMENTER_AUTOCOMPACT, ...
# A role hands off past <ROLE>_HANDOFF_AT tokens of context; a role without one never does.
run_role() {
  local role="$1" tag="$2"; shift 2
  local prompt; prompt=$(fill "$(cat "agent/prompts/$role.md")" BASE_BRANCH="$BASE" "$@")

  local var; var=$(tr 'a-z-' 'A-Z_' <<<"$role")
  local mv="${var}_MODEL" ev="${var}_EFFORT" tv="${var}_MAX_TURNS" bv="${var}_MAX_BUDGET_USD" cv="${var}_AUTOCOMPACT" hv="${var}_HANDOFF_AT"
  local model="${!mv:-$MODEL}" effort="${!ev:-$EFFORT}" turns="${!tv:-$MAX_TURNS}" budget="${!bv:-$MAX_BUDGET_USD}" compact="${!cv:-$AUTOCOMPACT}" handoff="${!hv:-}"

  LAST_LOG="agent/logs/$(date +%Y%m%d-%H%M%S)-${tag}-${role}.json"
  local trace="${LAST_LOG%.json}.jsonl"
  log "▶ $role for $tag — model=$model effort=$effort max_turns=$turns budget=\$$budget autocompact=$compact handoff_at=${handoff:-none}"
  set +e
  "${COMPOSE[@]}" run --rm -T -e "LIBRIS_BASE_BRANCH=$BASE" -e "LIBRIS_HANDOFF_AT=$handoff" agent \
    "claude -p --output-format stream-json --verbose --json-schema \"\$(cat agent/schemas/$role.json)\" \
       --model '$model' --effort '$effort' --max-turns '$turns' --max-budget-usd '$budget' \
       --autocompact '$compact' \
       --dangerously-skip-permissions --permission-prompts none" \
    <<<"$prompt" >"$trace" 2>"${LAST_LOG%.json}.stderr"
  local rc=$?
  set -e
  jq -c 'select(.type == "result")' "$trace" 2>/dev/null | tail -n1 >"$LAST_LOG"
  (( rc == 0 )) || log "  claude exited with code $rc — see ${LAST_LOG%.json}.stderr"

  STATUS=$(jq -r '.structured_output.status // "none"' "$LAST_LOG" 2>/dev/null || echo none)
  local cost turns_used summary
  cost=$(jq -r '(.total_cost_usd // 0) | tostring | .[0:6]' "$LAST_LOG" 2>/dev/null || echo "?")
  turns_used=$(jq -r '.num_turns // "?"' "$LAST_LOG" 2>/dev/null || echo "?")
  summary=$(jq -r '.structured_output.summary // .structured_output.blocker // (.result // "" | .[0:300])' "$LAST_LOG" 2>/dev/null || true)
  log "  status=$STATUS cost=\$$cost turns=$turns_used log=$LAST_LOG"
  [[ -n "$summary" ]] && log "  $summary"
  return 0
}

field() { jq -r ".structured_output.$1 // empty" "$LAST_LOG" 2>/dev/null || true; }

sandbox_up() {  # the network every sandbox shares, created when missing, then this checkout's database
  docker network inspect "$NETWORK" >/dev/null 2>&1 || docker network create --subnet "$SUBNET" "$NETWORK" >/dev/null
  "${COMPOSE[@]}" up -d --wait postgres >/dev/null 2>&1
}
sandbox_down() { "${COMPOSE[@]}" down >/dev/null 2>&1 || true; }

# ------------------------------------------------------------------- phases
# implement <task> <branch> — runs the implementer until it opens the pull request: a fresh run after each handoff,
# IMPLEMENTER_SEGMENTS runs at most.
implement() {
  local task="$1" branch="$2" segment
  for (( segment = 1; segment <= IMPLEMENTER_SEGMENTS; segment++ )); do
    run_role implementer "$task" TASK_ID="$task" BRANCH="$branch"
    case "$STATUS" in
      pr_opened) return 0 ;;
      handoff) log "  handoff: segment $segment of $IMPLEMENTER_SEGMENTS" ;;
      blocked) die "implementer blocked: $(field blocker)" 4 ;;
      *) die "implementer produced no valid report — inspect $LAST_LOG and ${LAST_LOG%.json}.stderr" 6 ;;
    esac
  done
  die "implementer handed off $IMPLEMENTER_SEGMENTS times without finishing $task — split the task, or rerun to continue from its branch" 4
}

# do_task <wait:0|1> — takes the first unchecked task through the phases it still needs.
# Returns 0 when done for now (PR open, or merged when waiting), 10 when the backlog is empty.
do_task() {
  local wait="$1" task branch pr label prinfo

  sync_base
  local plan; plan=$(open_plan_pr)
  if [[ -n "$plan" ]]; then
    if (( wait )); then
      log "plan PR #$plan is open — waiting for your merge before taking a task"
      wait_for_pr "$plan" || die "plan PR closed without merge; fix agent/TASKS.md and rerun" 2
      sync_base
    else
      log "plan PR #$plan is open: $(pr_url "$plan") — merge or close it, then rerun"; return 0
    fi
  fi

  local taken=resumed
  task=$(next_task)
  if [[ -n "$task" && -z "$(task_branch "$task")" ]]; then base_ready; task=$(next_task); taken=started; fi
  [[ -n "$task" ]] || return 10
  log "task $task"; "$taken" "$task"

  # Phase 1 — brief (planner)
  branch=$(task_branch "$task")
  if [[ -z "$branch" ]]; then
    run_role planner-brief "$task" TASK_ID="$task" FIRST_FREE_ID="$(first_free_id)"
    case "$STATUS" in
      brief_written) branch=$(field branch); [[ -n "$branch" ]] || branch=$(task_branch "$task")
                     [[ -n "$branch" ]] || die "brief_written but no task branch found" 3
                     log "  brief committed on $branch" ;;
      split) log "  $task split into smaller tasks: $(field pr_url)"
             if (( wait )); then
               local num; num=$(open_plan_pr); [[ -n "$num" ]] || die "split reported but no plan PR found" 3
               wait_for_pr "$num" || die "split PR closed without merge; fix agent/TASKS.md and rerun" 2
               return 0
             fi
             log "  merge the split PR, then rerun"; return 0 ;;
      blocked) die "planner blocked: $(field blocker)" 4 ;;
      *) die "planner produced no valid report — inspect $LAST_LOG and ${LAST_LOG%.json}.stderr" 6 ;;
    esac
  else
    log "  brief phase already done ($branch exists)"
  fi

  # Phase 2 — implement
  prinfo=$(branch_pr "$branch"); pr="${prinfo%% *}"
  case "${prinfo#* }" in
    CLOSED) die "PR #$pr for $branch was closed without merge. To retry from a fresh brief: git branch -D $branch (and delete it on GitHub), then rerun" 2 ;;
    MERGED) die "PR #$pr for $branch is merged but $task is still unchecked — tick it in agent/TASKS.md on $BASE" 2 ;;
  esac
  if [[ -z "$pr" ]]; then
    implement "$task" "$branch"
    prinfo=$(branch_pr "$branch"); pr="${prinfo%% *}"
    [[ -n "$pr" ]] || die "pr_opened reported but no PR found for $branch" 3
    log "  PR #$pr opened: $(pr_url "$pr")"
  else
    log "  implementation phase already done (PR #$pr open)"
  fi

  # Phase 3 — review (advisory: never stops the loop)
  label=$(pr_review_label "$pr")
  if [[ -z "$label" ]]; then
    run_role reviewer "$task" TASK_ID="$task" PR_NUMBER="$pr" REVIEWS="$(pr_reviews "$pr")"
    case "$STATUS" in
      posted) log "  verdict: $(field verdict) (blocking $(field blocking), questions $(field questions), suggestions $(field suggestions))" ;;
      *) log "  reviewer did not post (status=$STATUS); the PR still awaits your review" ;;
    esac
  else
    log "  review phase already done ($label)"
  fi

  # Phase 3b — rework: the reviewer's block goes back to the implementer, then the reviewer runs again
  local round=0
  while [[ "$(pr_review_label "$pr")" == review:changes ]] && (( round < REWORK_ROUNDS )); do
    round=$(( round + 1 )); log "  rework round $round/$REWORK_ROUNDS"
    rework_round "$task" "$pr" "$branch"
  done

  # Phase 4 — the merge, by itself or the human's
  if settle "$task" "$pr"; then return 0; fi
  if (( wait )); then
    wait_for_pr "$pr" || die "PR #$pr closed without merge; fix or split $task, delete $branch, and rerun" 2
  fi
  return 0
}

# ------------------------------------------------------------------ commands
cmd_plan() {
  load_env; hold_checkout; sync_base
  local existing; existing=$(open_plan_pr)
  [[ -z "$existing" ]] || die "a plan PR is already open: $(pr_url "$existing") — merge or close it first" 2
  base_ready
  sandbox_up; trap sandbox_down EXIT
  run_role planner-backlog plan FIRST_FREE_ID="$(first_free_id)"
  case "$STATUS" in
    pr_opened) log "plan PR: $(field pr_url) — review, edit, merge"; notify "the plan awaits you: $(field pr_url)" ;;
    no_change) log "backlog unchanged" ;;
    blocked)   die "planner blocked: $(field blocker)" 4 ;;
    *)         die "planner produced no valid report — inspect $LAST_LOG" 6 ;;
  esac
}

cmd_next() {
  load_env; hold_checkout; sandbox_up; trap sandbox_down EXIT
  do_task 0 || { (( $? == 10 )) && log "backlog empty — nothing to do"; }
}

cmd_run() {
  local n="${1:-1}" i rc
  load_env; hold_checkout; sandbox_up; trap sandbox_down EXIT
  for ((i = 1; i <= n; i++)); do
    log "── iteration $i/$n ──"
    rc=0; do_task $(( i < n )) || rc=$?
    (( rc == 10 )) && { log "backlog empty — loop complete"; return 0; }
    (( rc == 0 )) || exit "$rc"
  done
  log "done: $n iteration(s); the last PR awaits your review"
}

cmd_review() {
  local pr="${1:?usage: agent/loop.sh review <pr-number>}"
  load_env; hold_checkout
  local head task; head=$(gh pr view "$pr" --json headRefName --jq .headRefName) || die "cannot read PR #$pr" 1
  task=$(grep -oE 'T[0-9]{3}' <<<"$head" | head -n1); [[ -n "$task" ]] || die "PR #$pr head '$head' is not a task branch" 1
  BASE=$(pr_base "$pr"); [[ -n "$BASE" ]] || die "cannot read the base of PR #$pr" 1
  sync_base; sandbox_up; trap sandbox_down EXIT
  run_role reviewer "$task" TASK_ID="$task" PR_NUMBER="$pr" REVIEWS="$(pr_reviews "$pr")"
  [[ "$STATUS" == posted ]] && log "verdict: $(field verdict) (blocking $(field blocking), questions $(field questions), suggestions $(field suggestions))"
}

rework_round() {  # rework_round <task> <pr> <branch> — the implementer applies what was written on the PR since its last commit, then the reviewer runs again
  local task="$1" pr="$2" branch="$3" input before
  input=$(pr_rework_input "$pr")
  [[ -n "$input" ]] || die "PR #$pr has no review or comment newer than its last commit — write what must change, then rerun" 2
  before=$(pr_head "$pr")
  run_role implementer-rework "$task" TASK_ID="$task" BRANCH="$branch" PR_NUMBER="$pr" REWORK="$input"
  case "$STATUS" in
    pr_updated) [[ "$(pr_head "$pr")" != "$before" ]] || die "pr_updated reported but PR #$pr has no new commit" 3
                log "  PR #$pr updated: $(pr_url "$pr")" ;;
    blocked) die "implementer blocked: $(field blocker)" 4 ;;
    *) die "implementer produced no valid report — inspect $LAST_LOG and ${LAST_LOG%.json}.stderr" 6 ;;
  esac
  run_role reviewer "$task" TASK_ID="$task" PR_NUMBER="$pr" REVIEWS="$(pr_reviews "$pr")"
  case "$STATUS" in
    posted) log "  verdict: $(field verdict) (blocking $(field blocking), questions $(field questions), suggestions $(field suggestions))" ;;
    *) log "  reviewer did not post (status=$STATUS); the PR still awaits your review" ;;
  esac
}

cmd_rework() {
  local pr="${1:?usage: agent/loop.sh rework <pr-number>}"
  load_env; hold_checkout
  local head task; head=$(gh pr view "$pr" --json headRefName --jq .headRefName) || die "cannot read PR #$pr" 1
  task=$(grep -oE 'T[0-9]{3}' <<<"$head" | head -n1); [[ -n "$task" ]] || die "PR #$pr head '$head' is not a task branch" 1
  BASE=$(pr_base "$pr"); [[ -n "$BASE" ]] || die "cannot read the base of PR #$pr" 1
  rework_wanted "$pr" || die "PR #$pr carries neither the rework label nor review:changes — write your review on the PR, set the label, then rerun" 2
  sync_base; sandbox_up; trap sandbox_down EXIT
  rework_round "$task" "$pr" "$head"
  settle "$task" "$pr" || true
}

section() {  # section <heading> — the lines of stdin under that heading, up to the next heading of its level or above; nothing when they say none
  awk -v h="$1" '
    BEGIN { level = index(h, " ") - 1 }
    $0 == h { on = 1; next }
    on && match($0, /^#+ /) && RLENGTH - 1 <= level { on = 0 }
    on && !/^🤖/' | sed '/^[[:space:]]*$/d' | grep -vixE 'none\.?' || true
}

first_of_its_kind() {  # what the brief on stdin declares, on one line, or nothing when it says none
  awk '
    /^\*\*First of its kind:\*\*/ { on = 1 }
    on && /^[[:space:]]*$/ { exit }
    on { printf "%s%s", sep, $0; sep = " " }
    END { if (on) print "" }' | sed -E 's/^\*\*First of its kind:\*\* *//' | grep -viE '^none\b' || true
}

# feature_read — what the merged task PRs of the feature leave for the human's read, in the order they merged:
# the brief's first of its kind, the suggestions of the reviewer's last verdict, the follow-ups of the PR.
feature_read() {
  local pr branch task title first suggestions followups gap=""
  while read -r pr branch <&3; do
    task=$(grep -oE 'T[0-9]{3}' <<<"$branch" | head -n1)
    title=$(git show "origin/$BASE:agent/TASKS.md" 2>/dev/null | task_title "$task" /dev/stdin)
    first=$(git show "origin/$BASE:agent/briefs/$task.md" 2>/dev/null | first_of_its_kind)
    suggestions=$(gh pr view "$pr" --json comments --jq '[.comments[].body | select(startswith("## Reviewer verdict"))] | last // ""' | section '### Suggestions')
    followups=$(gh pr view "$pr" --json body --jq .body | section '## Follow-ups')
    [[ -n "$first$suggestions$followups" ]] || continue
    printf '%s### %s%s — #%s\n' "$gap" "$task" "${title:+ $title}" "$pr"; gap=$'\n'
    [[ -z "$first" ]]       || printf '\n**First of its kind:** %s\n' "$first"
    [[ -z "$suggestions" ]] || printf '\n**Suggestions**\n%s\n' "$suggestions"
    [[ -z "$followups" ]]   || printf '\n**Follow-ups**\n%s\n' "$followups"
  done 3< <(gh pr list --base "$BASE" --state merged --limit 200 --json number,headRefName,mergedAt \
              --jq 'sort_by(.mergedAt) | .[] | select(.headRefName | startswith("task/")) | "\(.number) \(.headRefName)"')
}

with_read() {  # with_read <read> — the PR body on stdin with the read between its two marks: replaced when there, put at its end otherwise
  READ="$1" awk '
    function read_block() { print "<!-- read:start -->"; print "## Left by the tasks"; print ""; print ENVIRON["READ"]; print "<!-- read:end -->" }
    $0 == "<!-- read:start -->" { while (blank > 0) { print ""; blank-- }; read_block(); inside = 1; written = 1; next }
    $0 == "<!-- read:end -->" { inside = 0; next }
    inside { next }
    /^[[:space:]]*$/ { blank++; next }
    { while (blank > 0) { print ""; blank-- }; print }
    END { if (!written) { if (NR) print ""; read_block() } }'
}

feature_pr() { gh pr list --head "$BASE" --base main --state open --json number --jq '.[0].number // empty' 2>/dev/null || true; }  # the open PR of the feature to main, or nothing

publish_read() {  # writes the read of the feature in the body of its PR to main, opened as a draft when there is none; prints the PR's number
  local read pr file; read=$(feature_read); [[ -n "$read" ]] || return 0
  pr=$(feature_pr); file=$(mktemp)
  if [[ -n "$pr" ]]; then
    gh pr view "$pr" --json body --jq .body | with_read "$read" >"$file"
    gh api -X PATCH "repos/{owner}/{repo}/pulls/$pr" -F "body=@$file" >/dev/null
  else
    with_read "$read" </dev/null >"$file"
    gh pr create --draft --base main --head "$BASE" --title "feat: ${BASE#feature/}" --body-file "$file" >/dev/null
    pr=$(feature_pr)
  fi
  rm -f "$file"; echo "$pr"
}

cmd_read() {
  [[ "$BASE" != main ]] || { echo "read takes a feature: agent/loop.sh read <feature>"; exit 1; }
  [[ -f "$ENV_FILE" ]] && { set -a; source "$ENV_FILE"; set +a; }
  git fetch -q origin "$BASE" 2>/dev/null || { echo "no branch $BASE on origin"; exit 1; }
  feature_read
  local pr; pr=$(publish_read) || { echo; echo "not written on the feature's PR"; exit 1; }
  if [[ -n "$pr" ]]; then echo; echo "written on PR #$pr: $(pr_url "$pr")"; fi
}

cmd_status() {
  [[ -f "$ENV_FILE" ]] && { set -a; source "$ENV_FILE"; set +a; }
  local task branch prinfo pr label plan
  echo "branch (local):  $(git branch --show-current)"
  echo "base:            $BASE"
  echo "remote:          $(have_remote && git remote get-url origin || echo "none yet")"
  plan=$(open_plan_pr); echo "open plan PR:    ${plan:+#}${plan:-none}${plan:+ $(pr_url "$plan")}"
  if [[ "$BASE" == main ]]; then task=$(next_task); else task=$(git show "origin/$BASE:agent/TASKS.md" 2>/dev/null | next_task /dev/stdin); fi
  echo "next task:       ${task:-none (backlog empty)}"
  [[ -n "$task" ]] || return 0
  branch=$(task_branch "$task"); echo "  brief phase:   ${branch:+done on }${branch:-pending}"
  [[ -n "$branch" ]] || return 0
  prinfo=$(branch_pr "$branch"); pr="${prinfo%% *}"
  echo "  implement:     ${pr:+PR #}${pr:-pending}${pr:+ (${prinfo#* })}"
  [[ -n "$pr" ]] || return 0
  label=$(pr_review_label "$pr"); echo "  review:        ${label:-pending}"
  echo "  waiting on:    you — $(pr_url "$pr")"
}

[[ "${BASH_SOURCE[0]}" == "$0" ]] || return 0   # sourced by agent/test-loop.sh: functions only

case "${1:-}" in
  plan)    use_base "${2:-}"; cmd_plan ;;
  next)    use_base "${2:-}"; cmd_next ;;
  run)     use_base "${3:-}"; cmd_run "${2:-1}" ;;
  review)  cmd_review "${2:-}" ;;
  rework)  cmd_rework "${2:-}" ;;
  status)  use_base "${2:-}"; cmd_status ;;
  read)    use_base "${2:-}"; cmd_read ;;
  -h|--help|help|"") usage 0 ;;
  *) echo "unknown command: $1"; usage 1 ;;
esac
