# PRD — College Research Kit

> Living requirements doc for v1. Pair documents: [`CLAUDE.md`](./CLAUDE.md) (how Claude works in this repo) and [`PLAN.md`](./PLAN.md) (staged tracer-bullet implementation plan + live status). Keep all three in sync.
> Status: **v1 IN BUILD — requirements locked in the 2026-07-16 interview (16 questions); implementation proceeding by staged tracer bullets (live status: PLAN.md). Luke's retro-review of these docs is pending; he authorized autonomous continuation mid-session on 2026-07-16.**

---

## 1. What this is

A public, clone-and-run **research kit** that lets anyone get a deep, source-cited, honesty-first comparison of US colleges against *their own* criteria — program of study, faith/culture requirements, distance from home, cost, outcomes — benchmarked against reference schools *they* choose.

It generalizes a real, completed project: a July 2026 study of 33 colleges' PA/med-school pathways (evaluated against Liberty University and Cedarville University benchmarks) that ran entirely inside Claude Code. That study's proven machinery — per-school research agents with hard lookup budgets, adversarially verified benchmarks, canonical JSON rows, honesty flags, checkpoint/resume — becomes a reusable template anyone can point at *their* college question.

**Form factor: Claude Code template repo.** Users clone the repo, open Claude Code, and run it with their own Claude subscription. There is no server, no hosted service, and no per-user cost to the maintainer.

## 2. Who it's for

- **Primary:** a college-bound student or parent who is *not* a developer but can follow careful instructions (install Claude Code, paste commands, answer interview questions). All user-facing docs are written for this person, including honest cost expectations up front.
- **Secondary:** developers who want to extend the kit (new modules, new outputs) — served by a separate `EXTENDING.md`, not the README.

## 3. User journey (v1)

1. **Clone & open** — user clones the repo and opens Claude Code in it.
2. **`/setup` interview** — Claude interviews the user one question at a time (field of study, faith/culture requirements, home location, benchmark schools, roster size, lookup budget…) and writes the answers to `research-config.json`. Power users may hand-edit the file instead. Every later phase reads **only** the config file, never chat history.
3. **Roster building** — the user supplies a list of schools, asks the kit to *discover* candidates matching their criteria, or mixes both (seed some + discover the rest).
4. **Validation** — every roster entry is resolved to exactly one real institution, shown as "Name — City, State (one-line identity)". Ambiguous names (e.g., *Wheaton* — IL or MA?) become a question to the user, never a guess. Unrecognized/closed schools are flagged; duplicates merged; non-US institutions rejected (US-only in v1).
5. **Approval gate** — the full validated roster plus an honest time/usage estimate is shown. Nothing expensive runs until the user explicitly approves.
6. **Benchmark verification** (if the user named 1–3 reference schools) — benchmarks get an adversarial multi-agent fact-check first; verified figures land in `data/verified-benchmarks.json` and are injected into every subsequent research prompt.
7. **Research waves** — one agent per school, 15–20 schools per wave, each completed school's JSON banked to disk immediately.
8. **`/resume`** — an interrupted run picks up by checking which row files already exist and researching only what's missing.
9. **Outputs** — canonical per-school JSONs; a deterministic generator script produces the CSV and a self-contained interactive HTML comparison page; Claude writes the narrative report; optional claude.ai Artifact publish for a shareable link.

## 4. Requirements

1. **Config is the single source of truth.** `research-config.json`, created by the `/setup` interview or hand-edited, drives every phase. A dead chat session must lose nothing.
2. **Roster approval gate.** No per-school research spends tokens before the user approves the validated roster and sees a time/usage estimate.
3. **Schema = universal core + adaptive program focus + toggleable modules.** Core facts are always collected; the program-focus block adapts its questions to the user's stated field; modules switch on/off in config. The CSV/HTML generators handle any module combination.
4. **Benchmarks: optional, 1–3, verified first.** When present they receive adversarial verification before anything else, their verified figures feed every research prompt, and every row gets a `benchmarkComparison`. Zero benchmarks = comparisons omitted; everything else works.
5. **Research rules (the July 2026 rules, verbatim):** hard budget of `lookupBudget` web lookups per school (default 6, +1 if the climate module is on; configurable); source priority = official `.edu` cost page → official program page → College Scorecard/NCES → scholarship page; every dollar figure labeled with its academic year (`dataYear`); anything unconfirmed goes in `unverifiedFlags`, never stated as fact. Ordinary rows are single-pass; only benchmarks get verification.
6. **Scale by waves + banking + resume.** Waves of 15–20; rows written to disk the moment each agent finishes; `/resume` re-runs only missing schools; soft cap 100 schools (warn, don't block).
7. **Deliverables:** (a) per-school JSONs — canonical; (b) CSV; (c) self-contained interactive local HTML comparison page (sortable/filterable); (d) Claude-written Markdown report with benchmark comparisons and per-row confidence caveats. CSV and HTML are produced by a real script reading the JSONs — deterministic, free to re-run, cannot hallucinate. Artifact publish is an optional extra step.
8. **Trust tiers are visible.** Verified (benchmarks) vs single-pass (everything else) is stated per row in the report and outputs. Honesty over polish.
9. **Four v1 modules:** faith fit (band anchored to the user's benchmarks or description), campus climate (see §5), distance (tiers from the user's home location: under-100 / 100-300 / 300-600 / 600-plus driving miles), outcomes (graduation rate + median earnings, sourced from College Scorecard).
10. **US-only in v1.**

## 5. Campus-climate module (design constraint)

The lens is **user-defined and symmetric**: during `/setup` the user describes, in their own words, what campus culture fits *them* (conservative evangelical, progressive/LGBTQ-affirming, politically quiet — anything). Climate notes are then written relative to that stated lens and must cite observable evidence (speech-climate rankings, official policies, chapel requirements, student-paper coverage) rather than editorializing. The module is **off by default**. The kit has no opinion of its own; it measures fit against whatever the user declared.

## 6. Data model (summary — field names finalized in TB1/TB2)

- **Core (always):** name, city, state, undergrad enrollment, acceptance rate, dataYear, annual tuition, annual total cost, merit scholarships, sourceUrls[], unverifiedFlags[], _provenance.
- **Program focus (adapts to the user's field):** programPathway (structure, admission gates, accelerated/assured options — the generalization of the original `paPathway`/`medPathway`), accelerated (tri-state `true`/`false`/`null`, where `null` = not confirmed within the lookup budget — amended in TB2) + description, benchmarkComparison.
- **Modules (only if enabled):** faithCategory/faithTradition/bandNotes · campusClimate · drivingMiles/distanceTier · gradRate/medianEarnings.

## 7. Demo content

The repo ships **the original, real 33-school July 2026 run** as its worked example — config, all 33 row JSONs, verified benchmarks, and generated CSV/HTML/report — so users see every output format before spending anything. Safeguards: the demo is clearly labeled as a real run with its `dataYear` and `unverifiedFlags` intact, and the climate notes carry a header stating they are evaluated against *the original user's stated lens* (conservative-Christian fit), not editorial verdicts on the schools.

## 8. Acceptance tests — v1 is done when both pass

1. **REPLICA:** a 5-school slice of the original roster with Liberty/Cedarville benchmarks; output compared against the known-good July 2026 data (regression check on research prompts).
2. **STRANGER:** a business-major persona, secular, 5 schools including one deliberately ambiguous name ("Wheaton") and one misspelling — exercising discovery, validation, and the outcomes module.

Both must run start-to-finish without improvisation, producing all four output formats.

## 9. Out of scope for v1

1. Need-based financial-aid modeling (sticker + merit only).
2. Application strategy / essays.
3. Non-US institutions.
4. A hosted web version.
5. Modules beyond the four in §4.9.
6. Multiple student profiles per clone (one active run per cloned repo; a sibling clones again into another folder).
7. Automatic data refresh (re-researching stale rows = manual re-run).
8. Graduate-school research — the kit researches undergraduate institutions. (Pathways *to* grad programs, like the original PA research, are in scope: that's a program-focus question.)

## 10. Rejected options (and why)

| Option | Why rejected |
|---|---|
| Hosted web app | Maintainer pays every stranger's ~$5–30 research run; needs accounts/billing/abuse-protection — a startup, not a kit. |
| Standalone CLI | Rebuilds agent orchestration Claude Code's Workflow tool provides for free. |
| Discovery-only / user-list-only rosters | Each excludes half the audience; both paths + gate serves everyone. |
| Fully dynamic schema | Rows stop being comparable; breaks CSV/HTML generators. |
| Fixed schema relabeled | Faith fields are junk for secular users; med fields don't fit other majors. |
| Required benchmarks | Blocks users with no anchor schools yet. |
| Unverified benchmarks | "Cheaper than Liberty" means nothing if the Liberty number is wrong. |
| Pure-conversation config (no file) | Dead session = lost criteria; runs drift. |
| One big run, no waves | A 100-school run dying at school 80 with no banking loses everything. |
| Verification pass on every row | Roughly triples cost; token-starved the July 6 attempt (1 row banked). |
| Claude-assembled CSV/HTML each run | Costs tokens every regeneration and can drift from the data. |
| Neutral-only climate notes / dropping climate | Pushes the fit judgment back on the user / drops a flagship feature. |
| Trust roster names as typed | "Wheaton" silently researches the wrong campus — unnoticed poisoned data. |
| International schools in v1 | Outcomes module depends on US-federal Scorecard data; every prompt needs a fallback path. Real scope, weak payoff. |
| Fictional-persona demo | Luke chose to ship his real 33-school run knowingly (more impressive; tradeoff: his region and criteria are public). Mitigations in §7. |
| Hard cap at 33 schools | Contradicts the stated goal (~100). |
| Developer-first docs | Excludes most people actually choosing colleges. |

## 11. Deferred questions (explicitly open — resolve during the named stage)

- Exact formula for the time/usage estimate at the approval gate — calibrate from real runs in **TB1/TB5**. *(TB1 calibration point recorded 2026-07-16: 1 school consumed its full 6-lookup budget, incl. one 404; formula itself remains open for TB5.)*
- ~~Generator script language (Node vs Python) and HTML page's exact filter/sort set — **TB1** (minimal)~~ **Resolved in TB1 (2026-07-16):** Node.js with zero npm dependencies (every kit user has Node via Claude Code); minimal interaction set = click-to-sort headers + text filter + expandable per-row unverified flags. Full filter/sort set still open for **TB6**.
- Discovery pass design: search count, source list, candidate-ranking rubric — **TB4**.
- ~~`research-config.json` field names and JSON-schema validation details — **TB2**~~ **Resolved in TB2 (2026-07-16):** field reference in `docs/research-config.schema.md`; validation by `scripts/validate-config.js` (zero-dependency Node with plain-language errors, chosen over a formal JSON-Schema file so non-developers can read the messages). New fields beyond TB1: `rosterIntent`, `rosterNotes`, `homeLocation`, `moduleOptions{faithBandDescription, climateLens}`.
- Artifact-publish step UX — **TB7**.
- Whether `distanceTier` bands should be user-configurable or fixed at the original four — **TB6**.
