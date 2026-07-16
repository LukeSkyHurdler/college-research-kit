# College Research Kit

**Status: in build — the `/setup` planning step works; the research engine arrives stage by stage.** (Live progress: see [PLAN.md](./PLAN.md).)

Deep, honest, source-cited college comparison — for *your* criteria, run by you.

You pick the colleges (or ask it to find candidates), tell it what matters to you — your program of study, faith or campus-culture fit, distance from home, cost, graduate outcomes — and name a reference school or two you already know. The kit then researches every college on your list with AI research agents, fact-checks your reference schools extra hard, and gives you:

- a **sortable comparison webpage** you can open in any browser and share,
- a **spreadsheet** (CSV),
- a **written report** with per-school confidence notes — anything it couldn't confirm from official sources is flagged, never presented as fact.

It runs inside [Claude Code](https://claude.com/claude-code) using **your own Claude subscription** — there's no service, no account, and nothing to pay the kit's author. A full research run on ~30 colleges is a heavy AI workload; the kit shows you an honest time/usage estimate *before* anything expensive starts.

Born from a real project: a 33-college study of PA/med-school pathways completed in July 2026. That full dataset ships as the kit's demo in a later stage; today the repo carries a one-school working example produced by the kit's own pipeline.

*Requirements and design: [PRD.md](./PRD.md). For developers who want to extend the kit: `EXTENDING.md` (coming with v1).*
