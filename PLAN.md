# PLAN — Staged tracer-bullet implementation

> Pair documents: [`PRD.md`](./PRD.md) (what & why) and [`CLAUDE.md`](./CLAUDE.md) (how Claude works here).
> This file is the **live status board**. Update the table below at the end of every stage — a fresh session must be able to resume from this file alone.

## Method

- **Tracer bullets, not layers.** Every stage is a *thin slice through the whole system* — config in, verified output out — so each stage is end-to-end checkable the day it lands. No building "all the prompts" or "all the generators" horizontally.
- **One stage ≈ one session.** Each stage is sized to fit comfortably inside ~150k tokens of session context. Between stages: `/clear` or a fresh Claude Code instance. Nothing may depend on chat history — state lives in this repo.
- **Session protocol.**
  - *Entry:* read `CLAUDE.md` → this file's status table → the current stage's section. Then `git status`, `git pull`, branch `feat/tb<N>-<slug>`.
  - *Exit:* the stage's verification checklist passes → PR opened and merged → status table updated in the same PR → stop. Do not start the next stage in the same session.
- **Review gate zero:** nothing below TB0 begins until Luke has reviewed and approved PRD.md, CLAUDE.md, and this plan.

## Status board

| Stage | Slice | Status | Verified |
|---|---|---|---|
| TB0 | Repo + docs (PRD, CLAUDE.md, PLAN) | done — docs pushed 2026-07-16; Luke's retro-review pending (he authorized autonomous continuation) | — |
| TB1 | Golden thread: 1 school → row → outputs | **done — fresh-eyes review passed after fixes (2026-07-16); Luke retro-review pending** | 2026-07-16 — determinism (sha256, 2 runs), dollar-figure/flag audit vs live sources; HTML sort/filter exercised via an ad-hoc headless-Chrome harness (not committed — repeatable harness lands with TB6) |
| TB2 | `/setup` interview → config | **done — pending review; live interview re-verify with Luke pending** | 2026-07-16 — simulated Maya interview (config validates; TB1 pipeline ran unmodified from it); validator negative tests (missing field / 4 benchmarks / climate-on-without-lens each fail legibly); post-tri-state determinism (sha256, 2 runs). **Simulation is not a substitute for the live interview — Luke plays Maya, still pending.** |
| TB3 | Benchmark verification → comparisons | **done — 2026-07-17, via PR with fresh-eyes review; Luke retro-review pending** | 2026-07-17 — literal-string check: all 4 verified numeric figures appear verbatim in Butler's benchmarkComparison; determinism (sha256, 2 runs); zero-benchmark degradation proven in a scratch copy (validator passes, generator unchanged, null comparison renders as em-dash); HTML render, click-to-sort, and flags expander exercised in-browser with screenshots |
| TB4 | Roster discovery, validation, approval gate | not started | — |
| TB5 | Waves, banking, `/resume` | not started | — |
| TB6 | All four modules end-to-end | not started | — |
| TB7 | Demo import, README/EXTENDING, acceptance runs | not started | — |

## Handoff — 2026-07-16 (session context reset before TB3)

**Repo truth:** TB0–TB2 are merged to `main` via reviewed PRs ([#1](https://github.com/LukeSkyHurdler/college-research-kit/pull/1) golden thread, [#2](https://github.com/LukeSkyHurdler/college-research-kit/pull/2) /setup + validator); both PRs carry the fresh-eyes review summaries as comments. Working pipeline on `main`: `node scripts/validate-config.js` → `node scripts/generate.js` (deterministic CSV + HTML from `data/rows/`), one researched school (Butler), `/setup` skill ready. TB3 has NOT started (one aborted attempt left no commits).

**Next action for a fresh session:** run TB4 (roster slice) as its own session/stage, exiting through review → PR → merge → status-board update. *(TB3 completed 2026-07-17 per its launch spec; see the status board and the TB3 section's Completed note.)*

**Luke's return checklist (standing items, oldest first):**
1. Retro-review TB0's docs (PRD.md, CLAUDE.md, this file) and PRs #1–#2 — amendments land as new PRs.
2. Live `/setup` interview with Luke playing Maya (TB2's real verification; the simulation was the away-mode stand-in).
3. 5-second privacy check: `tests/fixtures/maya-config.json` uses "Philadelphia, PA" + Penn State/Villanova — fine per PRD §7 (the real 33-school demo ships anyway), but it's Luke's call.
4. Reconnect the GitHub integration in claude.ai settings (its token is expired — "Bad credentials"); until then, repo/PR actions go through the browser.

**Maintainer environment notes (this machine):** no `gh` CLI and no Homebrew; GitHub pushes work over SSH (account LukeSkyHurdler). PRs are opened via `https://github.com/LukeSkyHurdler/college-research-kit/compare/main...<branch>?quick_pull=1` and merged in the browser. In Claude-in-Chrome the `find` tool errors (org OAuth restriction) — use `read_page` refs; the PR "Merge pull request" button is the unnamed button next to "Select merge method"/"View command line instructions", and the copy-branch-name icon button sits right before it. Verify PR creation/merge outcomes with `git fetch` + `git log origin/main` (ground truth), never with screenshots — the PR page renders stale.

## The stages

### TB0 — Repo + docs *(this stage)*
Repo scaffold, PRD.md, CLAUDE.md, PLAN.md, LICENSE (MIT), README stub, pushed to `LukeSkyHurdler/college-research-kit` (public).
**Verify:** Luke reads all three docs and approves or amends. His amendments are applied before TB1 begins. *(Needs Luke.)*

### TB1 — Golden thread
The thinnest possible end-to-end run: a **hand-written** minimal `research-config.json` (1 school, business focus, no modules, no benchmarks) → one research agent (lookup budget 6, honesty rules) → `data/rows/<slug>.json` in the canonical schema → generator script produces a 1-row CSV + self-contained interactive HTML page → a mini report.
Decides (from PRD §11): generator language; minimal HTML interaction set; draft core + program-focus field names.
**Verify:** open the HTML page and CSV; hand-check every figure in the row against its `sourceUrls`; every dollar figure carries `dataYear`; unconfirmed facts appear in `unverifiedFlags`; re-running the generator byte-identically reproduces CSV/HTML.
**Decided (2026-07-16):** Generator = **Node.js, zero npm dependencies** — every kit user already has Node because Claude Code requires it, so no extra install for non-developers, and zero deps keeps output byte-deterministic. Minimal HTML interaction set = click-to-sort column headers (numeric + text), case-insensitive text filter box, per-row expandable unverified-flags/sources block, light/dark via `prefers-color-scheme` (full set: TB6). Drafted core fields: `name, city, state, undergradEnrollment, acceptanceRatePct, dataYear, annualTuitionUSD, annualTotalCostUSD, meritScholarships, sourceUrls[], unverifiedFlags[], _provenance{method,date,stage,lookupsUsed}`; program-focus fields: `programPathway, accelerated, acceleratedDescription, benchmarkComparison` (present but `null` when config has no benchmarks).
**Amended in TB2 (2026-07-16):** `accelerated` is tri-state `true | false | null` — a bool can't say "unknown", so `null` = not confirmed within the lookup budget; the generator renders it as "Unknown" in CSV/HTML. Butler's row updated (its flags said unconfirmed).

### TB2 — `/setup` interview
A skill that interviews the user one question at a time (recommendations included) and writes a validated `research-config.json`; hand-editing stays supported. Config JSON-schema finalized.
**Verify:** run the interview as "Maya" (business major, secular, 2 benchmarks named but *not yet researched*, outcomes module on); the produced config validates; the TB1 pipeline runs unmodified from it. *(Needs a live interview — Luke plays Maya.)*
**Decided (2026-07-16):** Config schema finalized in `docs/research-config.schema.md` — TB1 keys kept stable (`programFocus`, `roster`, `benchmarks`, `modules{faithFit,campusClimate,distance,outcomes}`, `lookupBudget`); new fields: `rosterIntent` (`"list"|"discover"|"mix"`), `rosterNotes` (free text for the TB4 discovery pass, e.g. target size/regions), `homeLocation` (`"City, ST"` or `null`; required when distance module on), `moduleOptions{faithBandDescription, climateLens}` (each required when its module is on; `climateLens` stored verbatim); benchmarks stored as **names only** (verification is TB3); `_`-prefixed keys are ignored comments. Validator = `scripts/validate-config.js`: zero-npm-dependency Node, plain-language messages naming the field, exit 0/1, optional path argument for checking copies/fixtures — chosen over a formal JSON-Schema file so non-developers can read the errors. Skill lives at `.claude/skills/setup/SKILL.md` (project-scoped; auto-available in clones). Maya's produced config kept as `tests/fixtures/maya-config.json` (labeled test fixture; the shipped example config remains TB1's, extended to the new schema).
**Verified so far (2026-07-16, simulated):** interview walked end-to-end as Maya → config validated → `node scripts/generate.js` ran unmodified (17 columns with distance+outcomes on); three negative configs each rejected with a legible message. **Still pending: the live interview with Luke playing Maya — the simulation is the away-mode stand-in, not the verification itself.**

### TB3 — Benchmark slice
Adversarial multi-agent verification of 1–2 named benchmark schools → `data/verified-benchmarks.json` → row research prompts consume the verified figures → rows carry `benchmarkComparison`; report states the two trust tiers.
**Verify:** each verified figure cites an official source; a freshly researched row's comparison quotes the verified numbers exactly; with benchmarks removed from config, the pipeline still runs and comparisons are cleanly omitted.
**Launch spec (written at the 2026-07-16 handoff so a fresh session can run this without chat history):** branch `feat/tb3-benchmark-slice`. (1) Set `benchmarks: ["Villanova University"]` in research-config.json (one benchmark keeps the slice cheap; fits the business-focus example) and validate. (2) Verify Villanova with a hard total budget of **≤14 lookups**: an initial pass on the core figures (undergradEnrollment, acceptanceRatePct, annualTuitionUSD, annualTotalCostUSD with dataYear, plus one business-program fact), official villanova.edu first — then an **adversarial pass: actively try to refute each figure via an independent source** (Scorecard/NCES or a second official page). Verified = refutation failed; disagreement = record both values, mark `unresolved`, keep out of comparisons. (3) Store in `data/verified-benchmarks.json` as `{slug: {name, figures: {<figure>: {value, dataYear, sourceUrl, confirmedBy, status: "verified"|"unresolved", notes}}, _provenance}}`. (4) Short non-developer method doc at `docs/benchmark-verification.md`. (5) Rewrite Butler's `benchmarkComparison` quoting verified values EXACTLY (literal string check against verified-benchmarks.json is a verification criterion); do NOT re-research Butler. (6) Update output/report.md with the two trust tiers. (7) Prove zero-benchmark degradation with a scratch config (validator passes, generator unchanged, null comparison renders as em-dash). (8) Determinism check, docs sync, small commits, push branch, PR + fresh-eyes review before merge.

**Completed (2026-07-17):** Villanova verified in 11 of the 14 budgeted lookups (one lost to a 404 — counted, consistent with TB1 practice). All five figures (undergradEnrollment 6,837 Fall 2025; acceptanceRatePct 29.6 Class of 2030; annualTuitionUSD $72,990 and annualTotalCostUSD $96,886, both 2026-27; one VSB program fact) reached **verified** status — every refutation attempt failed, with basis differences (full-time vs total headcount, admission cycles, direct costs vs full COA) reconciled and recorded in per-figure `notes`. No `unresolved` figures this run, so that path stays exercised only by the schema. Butler's comparison labels its own unverified side inline (85.1% acceptance, ~4,400 enrollment) — comparisons inherit the honesty rules. `docs/benchmark-verification.md` explains the method for non-developers; report gained the two-tier trust section.

### TB4 — Roster slice
Discovery pass (find candidates from criteria) + validation (resolve every name to one institution; ambiguity → question; non-US rejected; duplicates merged) + approval gate showing the roster and an honest time/usage estimate.
**Verify:** "Wheaton" triggers a disambiguation question; a deliberate misspelling resolves or flags; a non-US school is rejected with the US-only message; nothing researches before explicit approval. *(Needs Luke at the gate.)*

### TB5 — Scale slice
Wave execution (15–20/wave), immediate per-school banking, `/resume`.
**Verify:** start a ~10-school run, **kill it mid-wave on purpose**, `/resume` completes only the missing schools; no completed row is re-researched; final outputs identical in shape to an uninterrupted run. Calibrate the gate's time/usage estimate from this run's real numbers.

### TB6 — Modules slice
Faith fit, campus climate (user-lens, evidence-cited), distance (user's home location), outcomes (Scorecard) — all four end-to-end, including CSV columns and HTML filters adapting to any on/off combination.
**Verify:** one small run with all four on, one with all four off; outputs adapt correctly in both; climate notes cite observable evidence and reference the configured lens; decide deferred `distanceTier` configurability.

### TB7 — Demo, docs, acceptance
Import the labeled 33-school July 2026 demo (config + rows + benchmarks + generated outputs, with the §7 PRD safeguards); README for non-developers (install steps, cost expectations, what outputs mean); `EXTENDING.md` for developers; then the two PRD §8 acceptance runs.
**Demo source data lives outside this repo:** `~/research/data/` on the maintainer's machine (`rows/*.json` + `verified-benchmarks.json`; docs in `~/research/ARCHITECTURE.md`). Field names differ from this kit's schema (e.g., `paPathway`/`medPathway` vs `programPathway`; bool `accelerated` vs tri-state) — TB7 includes a mapping step.
**Verify:** REPLICA and STRANGER both pass start-to-finish without improvisation; demo pages open and are clearly labeled; a non-developer can follow the README cold. *(Needs Luke as the acceptance-run user.)*

## Grouping rationale

Seven bullets, each independently verifiable, each widening the same thread: TB1 proves the spine; TB2–TB4 replace its hand-written inputs with real user flows; TB5 proves scale; TB6 proves breadth; TB7 proves strangers can use it. Related concerns are grouped (e.g., all roster concerns in TB4) to stay in Luke's 5–8 bullet range.
