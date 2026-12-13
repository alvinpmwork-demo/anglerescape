#!/usr/bin/env node
// Fails if built HTML / text output (including the RSC payload) still contains
// raw markdown link syntax such as "](/play/...)". llms*.txt are markdown by design and skipped.
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, basename } from "node:path";

const dir = process.argv[2] || "out";
const LEAK = /\]\(\/[^)]*\)/;

if (!existsSync(dir)) {
  console.error(`check-inline-link-leak: directory not found: ${dir}`);
  process.exit(2);
}

function* walk(d) {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}

const bad = [];
let scanned = 0;
for (const f of walk(dir)) {
  if (!/\.(html|txt)$/.test(f)) continue;
  if (/^llms.*\.txt$/.test(basename(f))) continue;
  scanned++;
  const m = readFileSync(f, "utf8").match(LEAK);
  if (m) bad.push(`${f}: ${m[0]}`);
}

if (bad.length) {
  console.error(`check-inline-link-leak: markdown link syntax leaked into ${bad.length} file(s):`);
  for (const b of bad) console.error(`  ${b}`);
  process.exit(1);
}
console.log(`check-inline-link-leak: OK (${scanned} files scanned in ${dir})`);
