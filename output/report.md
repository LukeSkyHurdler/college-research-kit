# Example-Run Report — Butler University vs. benchmark Villanova (1 school)

*Written 2026-07-16 as part of stage TB1; benchmark comparison added 2026-07-17 in stage TB3. This is the kit's example end-to-end run: one config → one live-researched school → canonical row JSON → generated CSV + HTML, now benchmarked against one adversarially verified reference school. Honesty over polish: read the caveats before trusting any figure.*

## What was researched

One school, per `research-config.json`: **Butler University** (Indianapolis, IN), with a program focus of undergraduate business (BBA-style programs). One benchmark school is configured: **Villanova University**, whose figures were adversarially verified in TB3 (see below). All four optional modules (faith fit, campus climate, distance, outcomes) were off.

## Confidence: the two trust tiers

Every figure in this kit's outputs sits in one of two tiers — the tier is always stated, never blended:

- **Verified (benchmarks only).** Villanova's figures each survived an *adversarial* check: collected from official villanova.edu pages, then deliberately challenged against an independent source (NCES federal data or a second official page from a different university office). A figure is only called verified when that refutation attempt failed. Details and per-figure sources: `data/verified-benchmarks.json`; method: `docs/benchmark-verification.md`.
- **Single-pass (everything else).** The Butler row is one agent with a hard budget of 6 web lookups and no adversarial verification. All 6 lookups were used, one lost to a 404. Treat every Butler figure as "reasonably sourced, not verified," and treat the flagged items as explicitly unconfirmed.

## The figures (2026-27 unless stated)

| Field | Value | Source tier |
|---|---|---|
| Annual tuition | $50,860 (2026-27) | Official butler.edu tuition page |
| Annual total cost | $69,580 (2026-27) | Official butler.edu admission cost page |
| Undergrad enrollment | ~4,400 | Third-party snippets — **flagged** |
| Acceptance rate | 85.1% (2024 cycle) | Third-party aggregators — **flagged** |

A cost clarification worth knowing: $69,580 is Butler's published **"Total Direct Costs"** (tuition $50,860 + estimated housing and food $17,730 + fees $990). Butler's fuller "Total Cost of Attendance," which adds indirect costs like books, transportation, and personal expenses, is **$75,080** for 2026-27.

## Unverified flags — stated plainly

1. **Enrollment is approximate.** "Just over 4,400" undergraduates came from third-party search snippets. The official College Scorecard page was identified but not fetched — the lookup budget ran out.
2. **The acceptance rate is not from a federal source.** 85.1% (8,058 admitted of 9,471 applicants, 2024 cycle) came from third-party admissions aggregators, not College Scorecard/NCES or a Butler Common Data Set.
3. **Merit scholarship detail is missing.** Butler's admission cost page says scholarships exist for academic excellence, performing arts, and athletics — no award names or dollar ranges were confirmed.
4. **Business-school admission structure unknown.** Whether students are direct-admitted to the Lacy School of Business or face a later secondary-admission step was not confirmed.
5. **"Accelerated: Unknown" means exactly that.** No accelerated/assured option (e.g., a 4+1 MBA) was confirmed *or ruled out* within the budget; one may exist. *(Amended in TB2: this field is now tri-state — Yes / No / Unknown — so an unconfirmed answer is no longer displayed as "No".)*

## What *was* well-sourced on the program

From official butler.edu pages: all Lacy School of Business students complete **at least two required internships for academic credit**, and the school runs signature experiential programs — the First-Year Business Experience and the Real Business Experience, in which students start and operate real businesses.

## Benchmark comparison — Butler vs. verified Villanova

All Villanova values below are from the **verified tier** (2026-27 unless noted); Butler's side mixes official 2026-27 figures with flagged, unverified ones, and the text says which is which.

| Measure | Butler | Villanova (verified) |
|---|---|---|
| Annual tuition | $50,860 (official) | $72,990 |
| Total cost | $69,580 *direct costs* (official; full COA $75,080) | $96,886 *full COA incl. indirect* |
| Acceptance rate | 85.1%, 2024 cycle (**unverified** aggregator) | 29.6% (Class of 2030, official) |
| Undergrad enrollment | ~4,400 (**unverified**) | 6,837 (Fall 2025, official) |

Butler's tuition runs $22,130 below Villanova's. The total-cost comparison is *not* apples-to-apples — Butler's figure is direct costs only, Villanova's includes indirect expenses — so compare Butler's full COA ($75,080) against Villanova's $96,886 if you want like-for-like. On selectivity and size the direction is clear (Villanova is far more selective and larger), but Butler's side of both numbers is unverified, so treat magnitudes as directional. Program structure: Villanova School of Business offers 7 majors, 2 co-majors, and 11 minors with majors chosen in sophomore year; Butler's Lacy School of Business requires at least two for-credit internships.

## Sources

1. https://www.butler.edu/campus-services/student-accounts/tuition/ — official 2026-27 tuition and fees
2. https://www.butler.edu/admission-aid/tuition-costs/ — official cost of attendance (2024-25 through 2026-27) and scholarship statement
3. https://www.butler.edu/lacy-business/experiential-learning/ — internship requirement, experiential programs
4. https://majors.butler.edu/career-path/business/ — business career path
5. https://www.acceptancerate.com/schools/butler-university — acceptance rate (third-party)
6. https://www.collegetransitions.com/blog/butler-university-acceptance-rate/ — acceptance rate (third-party)

## Outputs

- `data/rows/butler-university.json` — canonical row (single source of truth)
- `data/verified-benchmarks.json` — adversarially verified benchmark figures (highest trust)
- `output/colleges.csv` — generated; regenerate with `node scripts/generate.js`, never hand-edit
- `output/comparison.html` — generated, self-contained, works offline; sortable and filterable
