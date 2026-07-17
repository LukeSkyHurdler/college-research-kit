# CLAUDE.md — college-research-kit

Clone-and-run Claude Code kit for deep, source-cited, honesty-first college comparisons against user-chosen criteria and benchmark schools. Read [`PRD.md`](./PRD.md) for requirements; [`PLAN.md`](./PLAN.md) for the staged implementation plan and **live status board**.

## If you are helping an end user run the kit

**`/setup` works — run it to create your research plan** (it interviews you one question at a time and writes `research-config.json`; hand-editing is supported too, guide: `docs/research-config.schema.md`, checker: `node scripts/validate-config.js`). `node scripts/generate.js` rebuilds the comparison CSV/HTML from whatever rows are in `data/rows/` (one demo school ships today, benchmarked against one adversarially verified school in `data/verified-benchmarks.json` — method: `docs/benchmark-verification.md`). **The research phases themselves — roster validation/discovery, per-school research runs, resume, module research, and automated verification of *your* benchmarks — are not built yet; they arrive in later stages** (see PLAN.md status board). Tell the user plainly; point them to PRD.md for what's coming.

## If you are developing the kit

**Current phase: TB0–TB3 merged to main via reviewed PRs; live /setup interview re-verify with Luke still pending. Next stage: TB4 (roster slice) — its verify gate needs Luke. Check the PLAN.md status board before doing anything.**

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
