#!/usr/bin/env node
// grab-all-mappings — Export grammar patterns and their meanings to JSON or TS arrays.

import { DatabaseSync } from 'node:sqlite';
import { writeFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_PATH = new URL('../../../assets/openjlpt.db', import.meta.url).pathname;
const PROJECT_ROOT    = join(__dirname, '..' , '..' , '..') ;
const OUTPUT_JSON     = join(PROJECT_ROOT, 'grammar-mappings.json');
const TS_FILE         = join(PROJECT_ROOT, 'src/constants/grammar_patterns.ts');

// --- helpers ---

function fetchRows(db, level) {
  return db.prepare('SELECT * FROM grammar WHERE level = ? ORDER BY id').all(level);
}

/** Extract unique patterns (by first appearance) + collect all distinct meanings per pattern. */
function extract(rows) {
  const seen     = new Set();
  const result   = [];
  const meaningMap = new Map();

  for (const row of rows) {
    if (!seen.has(row.pattern)) {
      let examples;
      try { examples = JSON.parse(row.examples || '[]'); } catch { examples = []; }
      result.push({ pattern: row.pattern, reading: row.reading, romaji: row.romaji, meaning: row.meaning, formation: row.formation, examples, tags: JSON.parse(row.tags || '[]') });
      seen.add(row.pattern);
    }
    if (!meaningMap.has(row.pattern)) meaningMap.set(row.pattern, new Set());
    meaningMap.get(row.pattern).add(row.meaning);
  }
  return { result, meaningMap };
}

function formatJson(rows) {
  const { result: unique, meaningMap } = extract(rows);
  return unique.map(e => ({
    pattern:        e.pattern,
    romaji:         e.romaji,
    reading:        e.reading,
    meaning:        e.meaning,
    all_meanings:   Array.from(meaningMap.get(e.pattern)),
    formation:      e.formation,
    level:          rows[0]?.level,
    examples:       e.examples,
    tags:           e.tags,
  }));
}

function formatTsArray(rows) {
  const { result: unique } = extract(rows);
  return unique.map(e => `  '${e.pattern}',`).join('\n');
}

// --- args handling ---

const args    = process.argv.slice(2);
const levels  = (args.includes('--all') ? ['N5','N4','N3'] :
                 args.filter(a => /^N[1-5]$/.test(a)).length
                   ? args.filter(a => /^N[1-5]$/.test(a))
                   : ['N5']);

const jsonOnly = args.includes('--json') || args.includes('-j');
const tsOnly   = args.includes('--ts')   || args.includes('-t');

// --- main ---

for (const lvl of levels) {
  const db = new DatabaseSync(DB_PATH);
  const rows = fetchRows(db, lvl);
  db.close();
  if (!rows.length) { console.warn(`No ${lvl} rows.`); continue; }

  // Write JSON (default + --json, unless --ts only)
  if (!tsOnly) {
    const allRows = [];
    for (const l of levels) {
      const d2 = new DatabaseSync(DB_PATH);
      allRows.push(...fetchRows(d2, l));
      d2.close();
    }
    const out = formatJson(allRows);
    writeFileSync(OUTPUT_JSON, JSON.stringify(out, null, 2), 'utf-8');
    console.log(`JSON → ${out.length} unique mappings (${jsonOnly ? '[json-only]' : ''})`);
  }

  // Update TS file (default + --ts, unless --json only)
  if (!jsonOnly) {
    const patterns = formatTsArray(rows);
    writeTSLevel(lvl, patterns);
  }
}

function writeTSLevel(level, patterns) {
  let src;
  try { src = readFileSync(TS_FILE, 'utf-8'); } catch { return; }
  const block = `export const ${level.toLowerCase()}_patterns = [\n${patterns}\n];\n`;

  // Replace existing placeholder block (// export const n4_patterns = [...];) or append after last '];'
  if (src.includes(`// export const ${level.toLowerCase()}_patterns`)) {
    const placeholderIdx = src.indexOf(`// export const ${level.toLowerCase()}_patterns`);
    const openBracket = src.indexOf('[', placeholderIdx);
    const closeBracket = src.indexOf('];', openBracket);
    if (openBracket !== -1 && closeBracket !== -1) {
      src = src.slice(0, openBracket) + block + src.slice(closeBracket + 2);
    } else {
      // fallback: append after last ];
      const end = src.lastIndexOf('];');
      if (end !== -1) src = src.slice(0, end + 2) + '\n\n' + block;
      else src += '\n' + block;
    }
  } else {
    // Insert after the last '];' (end of n5_patterns)
    const end = src.lastIndexOf('];');
    if (end !== -1) {
      src = src.slice(0, end + 2) + '\n\n' + block;
    } else {
      src += '\n' + block;
    }
  }
  writeFileSync(TS_FILE, src, 'utf-8');
  console.log(`TS → ${level.toLowerCase()}_patterns updated (${patterns.split('\n').length - 1} patterns)`);
}
