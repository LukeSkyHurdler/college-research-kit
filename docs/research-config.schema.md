# research-config.json — field reference

`research-config.json` (in the repo root) is your **research plan**: every phase of the kit reads its instructions from this one file, never from chat history. It is created by the `/setup` interview, but you can also edit it by hand in any text editor — it's plain JSON ("JavaScript Object Notation": text in `"name": value` pairs).

After any hand edit, check your work with:

```bash
node scripts/validate-config.js
```

Exit code 0 (and an "OK" message) means the file is valid. Otherwise every problem is listed in plain language, naming the field to fix. To check a copy that lives somewhere else, pass its path: `node scripts/validate-config.js path/to/config.json`.

Any key that starts with an underscore (like `"_comment"`) is treated as a note-to-self and ignored by every script.

## Fields

| Field | Type | Allowed values | Required? | Used by |
|---|---|---|---|---|
| `programFocus` | text | Any short description of the field of study, in your own words (e.g. `"nursing"`, `"undergraduate business"`). `"undecided"` is fine. | Yes | Research prompts (TB3+); shown on the comparison page (TB1) |
| `rosterIntent` | text | `"list"` — you supply the full list of schools; `"discover"` — the kit finds candidates for you; `"mix"` — you name some, the kit discovers the rest | Yes | Roster building (TB4) |
| `roster` | list of school names | Zero or more names, exactly as you'd say them. Must have at least one name when `rosterIntent` is `"list"`. Names are matched to real institutions later (TB4) — nothing is checked at setup time. | Yes (may be an empty list) | Roster validation (TB4); research waves (TB5) |
| `rosterNotes` | text or `null` | Anything else about your roster plan: target size, regions, must-haves (e.g. `"about 15 schools, mostly Northeast"`) | No | Discovery pass (TB4) |
| `benchmarks` | list of school names | **0 to 3** schools you already know well. Names only — the extra-thorough fact-check happens later (TB3). | Yes (may be an empty list) | Benchmark verification (TB3); per-row comparisons |
| `homeLocation` | text or `null` | Your home as `"City, ST"` (e.g. `"Philadelphia, PA"`). **Required** when the distance module is on. Stored only in this file, on your computer — but the file travels with the folder if you share it. | No (unless distance is on) | Distance module (TB6) |
| `modules` | object | Exactly four switches, each `true` or `false` (no quotes): `faithFit`, `campusClimate`, `distance`, `outcomes` | Yes (all four keys) | Generator column set (TB1); module research (TB6) |
| `moduleOptions` | object | Extra detail for modules that are on — see below | No (unless a module below needs it) | Module research (TB6) |
| `moduleOptions.faithBandDescription` | text | Your own words describing the faith environment you're looking for. **Required** when `modules.faithFit` is `true`. | Conditional | Faith-fit module (TB6) |
| `moduleOptions.climateLens` | text | Your own words, stored **verbatim**, describing the campus culture that fits you. Climate notes are written relative to this lens — the kit has no lens of its own. **Required** when `modules.campusClimate` is `true`. | Conditional | Campus-climate module (TB6) |
| `lookupBudget` | whole number, 1 or more | How many web lookups each school's research agent may spend. More lookups = more confirmed facts, fewer "unconfirmed" flags — but more time and more of your Claude usage. `/setup` recommends **6** (the tested sweet spot). The climate module, when on, adds 1 automatically — don't add it yourself. | Yes | Research agents (TB1+) |

## A complete example

```json
{
  "programFocus": "undergraduate business",
  "rosterIntent": "mix",
  "roster": ["Butler University"],
  "rosterNotes": "About 15 schools total, mostly in the Northeast.",
  "benchmarks": ["Penn State", "Villanova"],
  "homeLocation": "Philadelphia, PA",
  "modules": {
    "faithFit": false,
    "campusClimate": false,
    "distance": true,
    "outcomes": true
  },
  "moduleOptions": {},
  "lookupBudget": 6
}
```

## Rules the validator enforces

1. The file must be valid JSON (the validator points at the parse error if not).
2. `programFocus` — required, non-empty text.
3. `rosterIntent` — required, one of `"list"`, `"discover"`, `"mix"`.
4. `roster` — required list of non-empty names; at least one name when `rosterIntent` is `"list"`.
5. `benchmarks` — required list of non-empty names, **maximum 3**.
6. `modules` — required; exactly the four known switches, each `true`/`false`.
7. `lookupBudget` — required whole number of at least 1.
8. When `modules.campusClimate` is `true` → `moduleOptions.climateLens` must be non-empty text.
9. When `modules.distance` is `true` → `homeLocation` must be non-empty text.
10. When `modules.faithFit` is `true` → `moduleOptions.faithBandDescription` must be non-empty text.
11. Unknown field names (outside `_`-prefixed comments) are reported — they're usually typos.
