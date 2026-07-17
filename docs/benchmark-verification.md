# How benchmark verification works

Your *benchmark schools* are the reference points every other school gets compared against — so their numbers have to be right. A comparison like "cheaper than Villanova" is worthless if the Villanova number is wrong. That's why benchmarks get a stronger fact-check than ordinary schools.

## The two passes

1. **Initial pass — collect from official sources.** The kit looks up each core figure (enrollment, acceptance rate, tuition, total cost, plus one fact about your program of study) on the school's own official website first.

2. **Adversarial pass — try to prove each figure wrong.** For every figure, the kit then checks an *independent* source — U.S. federal education data (College Scorecard / NCES) or a second official page maintained by a different office of the same school — actively looking for a contradiction.

The outcome for each figure:

- **verified** — the refutation attempt failed: the independent source agrees (or differs only in ways the sources themselves explain, like counting part-time students or describing an earlier year).
- **unresolved** — the sources genuinely disagree. Both values are recorded, and the figure is kept **out** of comparisons rather than papering over the conflict.

## Where the results live

Verified figures are stored in `data/verified-benchmarks.json`. Each figure records the value, the academic year it applies to, the official source URL, which independent source confirmed it, its status, and any fine print (for example, whether a "total cost" includes indirect expenses like travel and books).

## The two trust tiers

Only benchmarks get this treatment. Ordinary schools in your comparison are researched in a single pass with a hard lookup budget — accurate sourcing, but no adversarial double-check (doing that for every school would roughly triple the cost of a run). That's why the kit's outputs always distinguish:

- **Verified** (benchmarks) — survived an active attempt to disprove each figure.
- **Single-pass** (everything else) — sourced, but anything unconfirmed is listed in that school's *unverified flags*. Read those flags before trusting a figure.

## Cost

Verifying one benchmark uses roughly twice an ordinary school's lookup budget (the TB3 reference run used 11 lookups against a cap of 14, including one wasted on a dead link — dead links count, honestly).
