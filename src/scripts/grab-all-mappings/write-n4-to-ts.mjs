#!/usr/bin/env node
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, writeFileSync } from 'node:fs';

const db = new DatabaseSync(new URL('../../../assets/openjlpt.db', import.meta.url).pathname);
const rows = db.prepare(
  "SELECT pattern FROM grammar WHERE level='N4' ORDER BY id"
).all();
db.close();

// Organized learning order (by section, then by DB row index)
// I'll write each value in the right position.
const allPatterns = { list: rows.map(r => r.pattern) };

// Read existing file for n5_patterns block to preserve it.
const tsFile = '../../constants/grammar_patterns.ts';
let src = readFileSync(tsFile, 'utf-8');

// Insert after the closing ]; of n5_patterns (finds last occurrence before any existing n4 code)
const firstCloseBracket = src.indexOf('];', src.lastIndexOf('// Named/called'));
if (firstCloseBracket === -1) {
  throw new Error('Could not find end of n5_patterns block');
}

// Build n4 block
const lines = ["export const n4_patterns = ["];
rows.forEach(r => {
  lines.push(`  '${r.pattern}',`);
});
lines.push("];");
const n4Block = lines.join('\n');

// Replace from firstCloseBracket+2 to end of meaningful content, keeping the comment below.
const restOfOriginal = src.slice(firstCloseBracket + 2);

// Write back with n4 block inserted before the final section comments
const lastCommentPos = restOfOriginal.lastIndexOf('// Higher-level patterns');
if (lastCommentPos === -1) {
  // No existing higher-level comment; just append after n5_patterns];
  src = src.slice(0, firstCloseBracket + 2) + '\n\n' + n4Block + '\n';
} else {
  src = src.slice(0, firstCloseBracket + 2) + '\n\n' + n4Block + '\n' + restOfOriginal;
}

writeFileSync(tsFile, src, 'utf-8');
console.log(`Wrote ${rows.length} N4 patterns to grammar_patterns.ts`);
