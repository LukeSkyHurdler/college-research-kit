#!/usr/bin/env node
/**
 * generate.js — deterministic CSV + HTML generator for college-research-kit.
 *
 * Reads:  research-config.json, data/rows/*.json (canonical per-school rows)
 * Writes: output/colleges.csv, output/comparison.html
 *
 * Run from the repo root with no arguments:  node scripts/generate.js
 *
 * Determinism contract: identical inputs produce byte-identical outputs.
 * Rows are sorted by school slug (the row's filename); there are no
 * timestamps, random values, or locale-dependent formatting in the output.
 *
 * Zero npm dependencies by design — every kit user already has Node,
 * because Claude Code requires it.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const ROWS_DIR = path.join(ROOT, 'data', 'rows');
const OUT_DIR = path.join(ROOT, 'output');

// ---------------------------------------------------------------------------
// Column definitions
// ---------------------------------------------------------------------------

// Core + program-focus columns (always emitted). `key` reads the row JSON;
// `type` drives HTML sorting (text vs number).
const BASE_COLUMNS = [
  { key: 'name', label: 'School', type: 'text' },
  { key: 'city', label: 'City', type: 'text' },
  { key: 'state', label: 'State', type: 'text' },
  { key: 'undergradEnrollment', label: 'Undergrad Enrollment', type: 'number' },
  { key: 'acceptanceRatePct', label: 'Acceptance Rate (%)', type: 'number' },
  { key: 'dataYear', label: 'Data Year', type: 'text' },
  { key: 'annualTuitionUSD', label: 'Annual Tuition (USD)', type: 'number' },
  { key: 'annualTotalCostUSD', label: 'Annual Total Cost (USD)', type: 'number' },
  { key: 'meritScholarships', label: 'Merit Scholarships', type: 'text' },
  { key: 'programPathway', label: 'Program Pathway', type: 'text' },
  // Tri-state: true | false | null, where null = "not confirmed within the
  // lookup budget" (a bool can't say "unknown") — rendered as "Unknown".
  { key: 'accelerated', label: 'Accelerated', type: 'text', triState: true },
  { key: 'acceleratedDescription', label: 'Accelerated Description', type: 'text' },
  { key: 'benchmarkComparison', label: 'Benchmark Comparison', type: 'text' },
];

// Module columns are emitted only when the module is enabled in config.
const MODULE_COLUMNS = {
  faithFit: [
    { key: 'faithCategory', label: 'Faith Category', type: 'text' },
    { key: 'faithTradition', label: 'Faith Tradition', type: 'text' },
    { key: 'bandNotes', label: 'Band Notes', type: 'text' },
  ],
  campusClimate: [{ key: 'campusClimate', label: 'Campus Climate', type: 'text' }],
  distance: [
    { key: 'drivingMiles', label: 'Driving Miles', type: 'number' },
    { key: 'distanceTier', label: 'Distance Tier', type: 'text' },
  ],
  outcomes: [
    { key: 'gradRate', label: 'Graduation Rate (%)', type: 'number' },
    { key: 'medianEarnings', label: 'Median Earnings (USD)', type: 'number' },
  ],
};

// ---------------------------------------------------------------------------
// Load inputs
// ---------------------------------------------------------------------------

function loadInputs() {
  const config = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'research-config.json'), 'utf8')
  );
  const files = fs
    .readdirSync(ROWS_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort(); // stable order by slug (filename) — determinism anchor
  const rows = files.map((f) => {
    try {
      return {
        slug: f.replace(/\.json$/, ''),
        data: JSON.parse(fs.readFileSync(path.join(ROWS_DIR, f), 'utf8')),
      };
    } catch (err) {
      console.error(`Could not read school data file "data/rows/${f}": ${err.message}`);
      console.error('Fix or remove that file, then re-run: node scripts/generate.js');
      process.exit(1);
    }
  });
  return { config, rows };
}

function activeColumns(config) {
  const cols = BASE_COLUMNS.slice();
  const modules = config.modules || {};
  for (const [mod, modCols] of Object.entries(MODULE_COLUMNS)) {
    if (modules[mod] === true) cols.push(...modCols);
  }
  return cols;
}

// ---------------------------------------------------------------------------
// CSV
// ---------------------------------------------------------------------------

function csvEscape(value) {
  const s = value == null ? '' : String(value);
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function cellValue(row, col) {
  const v = row[col.key];
  if (v == null) return col.triState ? 'Unknown' : '';
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  if (Array.isArray(v)) return v.join(' | ');
  return v;
}

function buildCsv(columns, rows) {
  const extra = [
    { key: 'sourceUrls', label: 'Source URLs' },
    { key: 'unverifiedFlags', label: 'Unverified Flags' },
  ];
  const header = [...columns, ...extra].map((c) => csvEscape(c.label)).join(',');
  const lines = rows.map(({ data }) =>
    [...columns, ...extra].map((c) => csvEscape(cellValue(data, c))).join(',')
  );
  return [header, ...lines].join('\n') + '\n';
}

// ---------------------------------------------------------------------------
// HTML
// ---------------------------------------------------------------------------

function htmlEscape(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Deterministic thousands separator (no locale dependence).
function formatNumber(n) {
  const [int, frac] = String(n).split('.');
  const withCommas = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return frac ? withCommas + '.' + frac : withCommas;
}

function displayValue(row, col) {
  const v = row[col.key];
  if (v == null) return col.triState ? 'Unknown' : '&mdash;';
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  if (col.type === 'number') return formatNumber(v);
  return htmlEscape(v);
}

function sortValue(row, col) {
  const v = row[col.key];
  if (v == null) return col.triState ? 'unknown' : '';
  if (typeof v === 'boolean') return v ? 'yes' : 'no';
  if (col.type === 'number') return String(v);
  return String(v).toLowerCase();
}

function buildHtml(config, columns, rows) {
  const headerCells = columns
    .map(
      (c, i) =>
        `<th data-col="${i}" data-type="${c.type}" tabindex="0" role="button" aria-label="Sort by ${htmlEscape(c.label)}">${htmlEscape(c.label)}<span class="arrow"></span></th>`
    )
    .join('');

  const bodyRows = rows
    .map(({ slug, data }) => {
      const cells = columns
        .map(
          (c) => `<td data-sort="${htmlEscape(sortValue(data, c))}">${displayValue(data, c)}</td>`
        )
        .join('');
      const flags = Array.isArray(data.unverifiedFlags) ? data.unverifiedFlags : [];
      const sources = Array.isArray(data.sourceUrls) ? data.sourceUrls : [];
      const flagItems = flags.map((f) => `<li>${htmlEscape(f)}</li>`).join('');
      const sourceItems = sources
        .map((u) => `<li><a href="${htmlEscape(u)}">${htmlEscape(u)}</a></li>`)
        .join('');
      const details =
        `<details><summary>${flags.length} unverified flag${flags.length === 1 ? '' : 's'}, ` +
        `${sources.length} source${sources.length === 1 ? '' : 's'}</summary>` +
        (flags.length ? `<p class="dl">Unverified flags (single-pass research — do not treat as confirmed):</p><ul>${flagItems}</ul>` : '') +
        (sources.length ? `<p class="dl">Sources:</p><ul>${sourceItems}</ul>` : '') +
        `</details>`;
      return `<tr data-slug="${htmlEscape(slug)}">${cells}<td class="flags">${details}</td></tr>`;
    })
    .join('\n');

  const focus = htmlEscape(config.programFocus || 'not specified');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>College Comparison</title>
<style>
:root {
  --bg: #ffffff; --fg: #1a1a1a; --muted: #555; --line: #d9d9d9;
  --head: #f3f3f3; --hover: #f0f4fa; --accent: #2456a6;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #16181c; --fg: #e8e8e8; --muted: #a5a5a5; --line: #3a3d44;
    --head: #22252b; --hover: #262c36; --accent: #7aa5e0;
  }
}
* { box-sizing: border-box; }
body { margin: 1.5rem; background: var(--bg); color: var(--fg);
  font: 15px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; }
h1 { font-size: 1.4rem; margin: 0 0 .25rem; }
p.sub { color: var(--muted); margin: 0 0 1rem; }
input#filter { width: min(28rem, 100%); padding: .5rem .7rem; margin: 0 0 1rem;
  border: 1px solid var(--line); border-radius: 6px; background: var(--bg);
  color: var(--fg); font: inherit; }
.tablewrap { overflow-x: auto; border: 1px solid var(--line); border-radius: 8px; }
table { border-collapse: collapse; width: 100%; min-width: 60rem; }
th, td { padding: .55rem .7rem; border-bottom: 1px solid var(--line);
  text-align: left; vertical-align: top; }
th { background: var(--head); cursor: pointer; user-select: none;
  white-space: nowrap; position: sticky; top: 0; }
th:focus { outline: 2px solid var(--accent); }
th .arrow { display: inline-block; width: 1em; color: var(--accent); }
tbody tr:hover { background: var(--hover); }
td.flags { min-width: 16rem; }
details summary { cursor: pointer; color: var(--accent); }
details p.dl { margin: .5rem 0 .1rem; font-weight: 600; color: var(--muted); }
details ul { margin: .2rem 0 .5rem; padding-left: 1.2rem; }
a { color: var(--accent); word-break: break-all; }
p.note { color: var(--muted); font-size: .85rem; margin-top: 1rem; }
</style>
</head>
<body>
<h1>College Comparison</h1>
<p class="sub">Program focus: ${focus}. Single-pass research — check each row's unverified flags before trusting a figure. Dollar figures carry their academic year in the Data Year column.</p>
<input id="filter" type="search" placeholder="Filter rows (any text)&hellip;" aria-label="Filter rows">
<div class="tablewrap">
<table id="cmp">
<thead><tr>${headerCells}<th class="noSort">Flags &amp; Sources</th></tr></thead>
<tbody>
${bodyRows}
</tbody>
</table>
</div>
<p class="note">Generated by scripts/generate.js from data/rows/*.json &mdash; regenerate rather than hand-editing this file. Self-contained: works offline, makes no network requests.</p>
<script>
(function () {
  'use strict';
  var table = document.getElementById('cmp');
  var tbody = table.tBodies[0];
  var headers = table.tHead.rows[0].cells;

  // --- Sorting: click (or Enter/Space on) a header to toggle asc/desc ---
  var sortCol = -1, sortDir = 1;
  function sortBy(colIdx, type) {
    sortDir = (sortCol === colIdx) ? -sortDir : 1;
    sortCol = colIdx;
    var rows = Array.prototype.slice.call(tbody.rows);
    rows.sort(function (a, b) {
      var av = a.cells[colIdx].getAttribute('data-sort');
      var bv = b.cells[colIdx].getAttribute('data-sort');
      if (type === 'number') {
        var an = av === '' ? -Infinity : parseFloat(av);
        var bn = bv === '' ? -Infinity : parseFloat(bv);
        return (an - bn) * sortDir;
      }
      return av < bv ? -sortDir : av > bv ? sortDir : 0;
    });
    rows.forEach(function (r) { tbody.appendChild(r); });
    for (var i = 0; i < headers.length; i++) {
      var arrow = headers[i].querySelector('.arrow');
      if (arrow) arrow.textContent = (i === colIdx) ? (sortDir === 1 ? '\\u25B2' : '\\u25BC') : '';
    }
  }
  Array.prototype.forEach.call(headers, function (th) {
    if (th.classList.contains('noSort')) return;
    var idx = parseInt(th.getAttribute('data-col'), 10);
    var type = th.getAttribute('data-type');
    th.addEventListener('click', function () { sortBy(idx, type); });
    th.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sortBy(idx, type); }
    });
  });

  // --- Filter: case-insensitive substring match across the whole row ---
  document.getElementById('filter').addEventListener('input', function () {
    var q = this.value.toLowerCase();
    Array.prototype.forEach.call(tbody.rows, function (row) {
      row.style.display = row.textContent.toLowerCase().indexOf(q) === -1 ? 'none' : '';
    });
  });
})();
</script>
</body>
</html>
`;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function main() {
  const { config, rows } = loadInputs();
  const columns = activeColumns(config);

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, 'colleges.csv'), buildCsv(columns, rows));
  fs.writeFileSync(path.join(OUT_DIR, 'comparison.html'), buildHtml(config, columns, rows));

  console.log(
    `Generated output/colleges.csv and output/comparison.html ` +
      `(${rows.length} school${rows.length === 1 ? '' : 's'}, ${columns.length} data columns).`
  );
}

main();
