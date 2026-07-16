#!/usr/bin/env node
/**
 * validate-config.js — checks research-config.json against the schema
 * documented in docs/research-config.schema.md, with plain-language
 * messages a non-developer can act on.
 *
 * Run from the repo root:      node scripts/validate-config.js
 * Or check a different file:   node scripts/validate-config.js path/to/config.json
 *
 * Exit code 0 = valid. Exit code 1 = problems found (all of them listed).
 * Zero npm dependencies by design — every kit user already has Node,
 * because Claude Code requires it.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const DEFAULT_PATH = path.join(__dirname, '..', 'research-config.json');
const configPath = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_PATH;
const shownPath = path.relative(process.cwd(), configPath) || configPath;

// ---------------------------------------------------------------------------
// Read and parse the file (stop early — nothing else can be checked without it)
// ---------------------------------------------------------------------------

let raw;
try {
  raw = fs.readFileSync(configPath, 'utf8');
} catch (err) {
  console.error(`Could not read "${shownPath}" — ${err.code === 'ENOENT' ? 'the file does not exist' : err.message}.`);
  console.error('Run /setup in Claude Code to create it, or copy the example in docs/research-config.schema.md.');
  process.exit(1);
}

let config;
try {
  config = JSON.parse(raw);
} catch (err) {
  console.error(`"${shownPath}" is not valid JSON, so it cannot be read at all.`);
  console.error(`The parser said: ${err.message}`);
  console.error('Common causes: a missing comma between fields, a trailing comma after the last field, or unquoted text.');
  console.error('Fix the syntax (or re-run /setup) and try again.');
  process.exit(1);
}

if (typeof config !== 'object' || config === null || Array.isArray(config)) {
  console.error(`"${shownPath}" must contain a single JSON object — curly braces { } with "name": value pairs inside.`);
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Checks — collect every problem, then report them all at once
// ---------------------------------------------------------------------------

const problems = [];

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim() !== '';
}

// Keys starting with "_" are comments; ignore them everywhere.
function realKeys(obj) {
  return Object.keys(obj).filter((k) => !k.startsWith('_'));
}

// --- Unknown top-level fields (usually typos) ---
const KNOWN_FIELDS = [
  'programFocus', 'rosterIntent', 'roster', 'rosterNotes',
  'benchmarks', 'homeLocation', 'modules', 'moduleOptions', 'lookupBudget',
];
for (const key of realKeys(config)) {
  if (!KNOWN_FIELDS.includes(key)) {
    problems.push(
      `"${key}" is not a field the kit understands — it may be a typo. ` +
      `The fields are: ${KNOWN_FIELDS.join(', ')}. ` +
      `(Keys starting with "_" are treated as comments and ignored.)`
    );
  }
}

// --- programFocus ---
if (!('programFocus' in config)) {
  problems.push(
    `"programFocus" is missing. Add the field of study you want researched, in your own words — ` +
    `for example: "programFocus": "nursing". "undecided" is a fine answer.`
  );
} else if (!isNonEmptyString(config.programFocus)) {
  problems.push(
    `"programFocus" must be text in quotes (for example "undergraduate business"), and not empty.`
  );
}

// --- rosterIntent ---
const INTENTS = ['list', 'discover', 'mix'];
if (!('rosterIntent' in config)) {
  problems.push(
    `"rosterIntent" is missing. Set it to "list" (you supply every school), ` +
    `"discover" (the kit finds candidates for you), or "mix" (you name some, the kit finds the rest).`
  );
} else if (!INTENTS.includes(config.rosterIntent)) {
  problems.push(
    `"rosterIntent" is set to ${JSON.stringify(config.rosterIntent)}, which the kit doesn't recognize. ` +
    `It must be exactly "list", "discover", or "mix".`
  );
}

// --- roster ---
if (!('roster' in config)) {
  problems.push(
    `"roster" is missing. It must be a list of school names in square brackets — ` +
    `for example: "roster": ["Butler University"]. An empty list [] is allowed unless rosterIntent is "list".`
  );
} else if (!Array.isArray(config.roster)) {
  problems.push(`"roster" must be a list in square brackets [ ], even if it holds only one school (or none).`);
} else {
  config.roster.forEach((entry, i) => {
    if (!isNonEmptyString(entry)) {
      problems.push(
        `"roster" entry ${i + 1} is ${JSON.stringify(entry)} — every entry must be a school name in quotes, not empty.`
      );
    }
  });
  if (config.rosterIntent === 'list' && config.roster.length === 0) {
    problems.push(
      `"rosterIntent" is "list" (you supply every school), but "roster" is empty. ` +
      `Add at least one school name, or change rosterIntent to "discover" or "mix".`
    );
  }
}

// --- rosterNotes (optional) ---
if ('rosterNotes' in config && config.rosterNotes !== null && typeof config.rosterNotes !== 'string') {
  problems.push(`"rosterNotes" must be text in quotes (or null if you have no notes).`);
}

// --- benchmarks ---
if (!('benchmarks' in config)) {
  problems.push(
    `"benchmarks" is missing. It must be a list of 0 to 3 reference schools you know well — ` +
    `for example: "benchmarks": ["Penn State"]. Use [] if you have none.`
  );
} else if (!Array.isArray(config.benchmarks)) {
  problems.push(`"benchmarks" must be a list in square brackets [ ], even if it holds only one school (or none).`);
} else {
  config.benchmarks.forEach((entry, i) => {
    if (!isNonEmptyString(entry)) {
      problems.push(
        `"benchmarks" entry ${i + 1} is ${JSON.stringify(entry)} — every entry must be a school name in quotes, not empty.`
      );
    }
  });
  if (config.benchmarks.length > 3) {
    problems.push(
      `"benchmarks" lists ${config.benchmarks.length} schools, but the maximum is 3. ` +
      `Each benchmark gets an extra-thorough fact-check, which costs real time and usage — keep the 3 you know best.`
    );
  }
  const seenBenchmarks = new Set();
  config.benchmarks.forEach((entry) => {
    if (!isNonEmptyString(entry)) return;
    const key = entry.trim().toLowerCase();
    if (seenBenchmarks.has(key)) {
      problems.push(
        `"benchmarks" lists ${JSON.stringify(entry)} more than once. Each benchmark slot (up to 3) should be a different school.`
      );
    }
    seenBenchmarks.add(key);
  });
}

// --- homeLocation (optional unless distance module is on — checked below) ---
if ('homeLocation' in config && config.homeLocation !== null && !isNonEmptyString(config.homeLocation)) {
  problems.push(
    `"homeLocation" must be your home as text like "Philadelphia, PA" (or null if you chose not to provide it).`
  );
}

// --- modules ---
const MODULE_NAMES = ['faithFit', 'campusClimate', 'distance', 'outcomes'];
let modules = null;
if (!('modules' in config)) {
  problems.push(
    `"modules" is missing. It must be an object with four true/false switches: ` +
    `"modules": { "faithFit": false, "campusClimate": false, "distance": false, "outcomes": false }.`
  );
} else if (typeof config.modules !== 'object' || config.modules === null || Array.isArray(config.modules)) {
  problems.push(`"modules" must be an object in curly braces { } holding the four true/false switches.`);
} else {
  modules = config.modules;
  for (const name of MODULE_NAMES) {
    if (!(name in modules)) {
      problems.push(`"modules.${name}" is missing — add it with true or false (no quotes).`);
    } else if (typeof modules[name] !== 'boolean') {
      problems.push(
        `"modules.${name}" is ${JSON.stringify(modules[name])} — it must be true or false, written without quotes.`
      );
    }
  }
  for (const key of realKeys(modules)) {
    if (!MODULE_NAMES.includes(key)) {
      problems.push(
        `"modules.${key}" is not a module the kit knows. The four modules are: ${MODULE_NAMES.join(', ')}.`
      );
    }
  }
}

// --- moduleOptions (optional container; entries required by the switches below) ---
const OPTION_NAMES = ['faithBandDescription', 'climateLens'];
let moduleOptions = {};
if ('moduleOptions' in config) {
  if (typeof config.moduleOptions !== 'object' || config.moduleOptions === null || Array.isArray(config.moduleOptions)) {
    problems.push(`"moduleOptions" must be an object in curly braces { }. Use {} if no module needs extra detail.`);
  } else {
    moduleOptions = config.moduleOptions;
    for (const key of realKeys(moduleOptions)) {
      if (!OPTION_NAMES.includes(key)) {
        problems.push(
          `"moduleOptions.${key}" is not an option the kit understands. The options are: ${OPTION_NAMES.join(', ')}.`
        );
      }
    }
  }
}

// --- cross-field rules (only when the module switches themselves are readable) ---
if (modules) {
  if (modules.campusClimate === true && !isNonEmptyString(moduleOptions.climateLens)) {
    problems.push(
      `The campus-climate module is switched on, but "moduleOptions.climateLens" is missing or empty. ` +
      `Climate notes are written relative to YOUR lens, so describe — in your own words — the campus culture ` +
      `that fits you, or switch "modules.campusClimate" to false.`
    );
  }
  if (modules.distance === true && !isNonEmptyString(config.homeLocation)) {
    problems.push(
      `The distance module is switched on, but "homeLocation" is missing or empty. ` +
      `Distance tiers are measured from your home, so add it like "homeLocation": "Philadelphia, PA", ` +
      `or switch "modules.distance" to false.`
    );
  }
  if (modules.faithFit === true && !isNonEmptyString(moduleOptions.faithBandDescription)) {
    problems.push(
      `The faith-fit module is switched on, but "moduleOptions.faithBandDescription" is missing or empty. ` +
      `Describe — in your own words — the faith environment you're looking for, ` +
      `or switch "modules.faithFit" to false.`
    );
  }
}

// --- lookupBudget ---
if (!('lookupBudget' in config)) {
  problems.push(
    `"lookupBudget" is missing. It is the number of web lookups each school's research agent may spend — ` +
    `add "lookupBudget": 6 (the recommended default).`
  );
} else if (!Number.isInteger(config.lookupBudget) || config.lookupBudget < 1) {
  problems.push(
    `"lookupBudget" is ${JSON.stringify(config.lookupBudget)} — it must be a whole number of 1 or more, ` +
    `written without quotes (the recommended default is 6).`
  );
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

if (problems.length > 0) {
  console.error(`Found ${problems.length} problem${problems.length === 1 ? '' : 's'} in ${shownPath}:\n`);
  problems.forEach((p, i) => console.error(`  ${i + 1}. ${p}\n`));
  console.error('Fix these in the file (or re-run /setup in Claude Code), then check again with:');
  console.error('  node scripts/validate-config.js');
  process.exit(1);
}

console.log(`OK — ${shownPath} is valid. The kit can use this research plan.`);
process.exit(0);
