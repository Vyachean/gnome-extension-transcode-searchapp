# Manager and task-setter workflow

The manager-architect sets tasks and owns semantic acceptance. ProPR executors
(GPT/Codex) implement them; GitHub Actions verifies the exact head. Vyachean owns the release process; the manager may drive releases under the owner’s standing
approval of 2026-12-20. Required stable-release evidence is the exact-archive
isolated GNOME 51 acceptance suite. Real-host owner reports are optional and
must not be implied by automated results. Follow [AGENTS.md](../AGENTS.md) for repository instructions and the
[development guide](development.md), [architecture](architecture.md), and
[contributing guide](../CONTRIBUTING.md) for project constraints and checks.

## Start with the outcome

State the observable result, current documented and implemented behavior, the
owning boundary, behavior to preserve, and evidence that would prove the result.
Trace an architectural problem to its owning boundary instead of issuing a point
fix that leaves the underlying problem intact.

## Make an issue ready

Before applying `AI`, record the baseline SHA and observed behavior. Resolve the
contract, leaving no architecture choice to the executor. Define one coherent
increment, identify merged prerequisites and named overlapping work, and map
each acceptance criterion to the cheapest check that could falsify it. State
"no release/version bump". Link to AGENTS.md rather than copying its rules.
For research, specify the decision, method, bounds, deliverable, and stop
condition. If material input is missing, resolve it before applying `AI`.

Choose checks appropriate to the criterion, for example:

- Documentation or architectural claims: review the changed documents against
  the implementation and existing guides; CI does not provide a dedicated docs
  lint job.
- Search, lifecycle, preferences or packaging: `CI` job `validate`, including
  its `Validate and package` step (`bash scripts/package.sh` and
  `bash scripts/prefs-smoke.sh`). The package script runs `scripts/check.sh`;
  individual checks include `npm run typecheck`, `npm run lint`,
  `npm run format:check`, and, after `npm run build`, `npm test`.
- Independent distribution: the `Verify independent distribution` step of
  `CI` / `validate` exercises the updater and release assembly.
- Generated XKB data: the path-filtered `Verify XKB data` job `verify`
  rebuilds pinned inputs and compares generated data and copyright. It does not
  run for unrelated changes.
- Real Shell behavior: the isolated GNOME 51 acceptance suite must cover the
  Overview path on the exact archive. Report host-specific limits accurately;
  automation does not establish Bluefin or physical-input behavior.

## ProPR mechanics

Apply `AI` only to ready issues, with a model label when used. `AI-processing`,
`AI-done`, and `propr` labels describe integration state, not acceptance. Every
owner comment on a ProPR PR launches a follow-up run: use actionable corrections
only, beginning `Manager review: ...`. Put informational comments in the issue,
or start a PR comment with `<!-- propr-ignore -->` on its own line. Use slash
commands only if verified to work in this repository. Never push to ProPR
branches.

## Completion-first cycle

Resolve release and security blockers first, then review and accept existing
work before admitting new work. Route CI failures using the actual failing job
and step evidence. Admit ready, independent, non-overlapping work; defer
discretionary work when acceptance is backed up. Deduplicate triggers and
corrections by issue and head. End the cycle when nothing useful is authorized.

## Review the current head

Review the exact current head for the stated outcome, consistency with the docs
and architecture, unnecessary mechanisms or dependencies, tests that can detect
an incomplete implementation, and stale documentation. Respect the GNOME
Shell 51 constraints in the project guides. A green check never overrides a
semantic defect.

## Correct and reassess

Classify a finding as an implementation defect, missing test, documentation
drift, new design decision, or invalid assumption. For the first three, send a
bounded correction with exact evidence and the expected result. For a design
decision or invalid assumption, resolve the contract before dispatching more
work. Before a second recurrence of the same failure, reassess its cause, the
contract, and the proof method. Route environment or CI problems to their owner.

## Releases

When `master` has merged user-visible product changes and `CI` / `validate` is
green, the manager may drive one release per cycle, following [independent
distribution](independent-release.md) exactly. Delegate the version, release
notes, and request-file PR to ProPR as an ordinary ready issue; review and
squash-merge it, then verify the published release, its assets, and SHA-256.
Never move or recreate tags, overwrite assets, bypass checks, or change settings.
Never assert a check that was not performed. New promotion requests use
`acceptance: "isolated-gnome51"`; do not set `host_acceptance` or claim a real
host result based on automation.

## Merge and complete

Squash-merge only after semantic acceptance and all required checks are green on
the exact final head and the branch is up to date with the base. Immediately
before merging, recheck the live head SHA and its checks, and merge using the
reviewed `sha`. Reviewed release/version PRs may be merged under the Releases
section. Do not use auto-merge, merge owner-authored PRs, create tags by hand, or
change settings. A merge is not completion while acceptance criteria remain
unverified.

## Report

Keep reports short: identify merged work with its head SHA, work sent back with
findings, dispatched work, and released versions. Call out owner-only items,
including real GNOME-session verification, and blockers with a condition for
resumption.
