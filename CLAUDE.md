# CLAUDE.md — college-research-kit

Clone-and-run Claude Code kit for deep, source-cited, honesty-first college comparisons against user-chosen criteria and benchmark schools. Read [`PRD.md`](./PRD.md) for requirements; [`PLAN.md`](./PLAN.md) for the staged implementation plan and **live status board**.

## If you are helping an end user run the kit

**The kit is not functional yet — v1 is under construction** (see PLAN.md status board). Tell the user plainly; point them to PRD.md for what's coming. This section will grow real runtime instructions as stages land.

## If you are developing the kit

**Current phase: TB1 done — pending review (Luke authorized autonomous continuation past TB0). Next stage: TB2. Check the PLAN.md status board before doing anything.**

Non-negotiables:

1. **Tracer bullets only.** Work proceeds in the thin end-to-end slices defined in PLAN.md — never horizontal layers. A stage isn't done until its verification checklist passes.
2. **Stage discipline.** One stage per session (~150k-token budget). Entry: read this file → PLAN.md status board → the current stage. Exit: verify → PR merged → status board updated → **stop**; the next stage gets a fresh session.
3. **State on disk, never in chat.** Any fact a future session needs goes in the repo (config, data, docs, status). Assume every session gets `/clear`-ed.
4. **Honesty rules apply to everything** — kit output *and* demo data: dollar figures carry `dataYear`; unconfirmed facts go in `unverifiedFlags`; trust tiers (verified vs single-pass) stay visible. Never present flagged facts as confirmed.
5. **Git etiquette.** Branch `feat/tb<N>-<slug>` per stage, PR to `main`, no direct commits to `main` (the bootstrap commit was the one exception). Never commit secrets or the maintainer's personal data beyond the labeled demo of PRD §7.
6. **Audience check.** Every user-facing string (README, skill prompts, gate messages) is written for a non-developer student or parent; developer material goes in `EXTENDING.md`.
7. **Docs stay in sync.** A change in behavior, scope, or status updates PRD.md/PLAN.md/this file in the same PR; they must never claim work is done that isn't.

## Conventions (inherited from the original July 2026 research project)

- Canonical data = one JSON per school in `data/rows/`; CSV/HTML are *generated* — regenerate, never hand-edit.
- `data/verified-benchmarks.json` = adversarially verified figures (highest trust).
- Source priority: official `.edu` cost page → official program page → College Scorecard/NCES → scholarship page. Default lookup budget: 6 per school (+1 with climate module), configurable as `lookupBudget`.
- Distance tiers (driving miles from the user's home): under-100 / 100-300 / 300-600 / 600-plus.
