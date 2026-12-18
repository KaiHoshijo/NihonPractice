#!/usr/bin/env node
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync(new URL('../../../assets/openjlpt.db', import.meta.url).pathname);

function has(rows, needle) {
  return rows.some(r => r.pattern.includes(needle));
}

// 尊敬語 formation patterns
const sonkeigoForms = ['いらっしゃる', '召し上がる', 'おっしゃる', 'なさる', 'ご覧になる', 'くださる'];
const kenjouForms   = ['参る', 'おる', 'いただく', '申す', 'いたす', '拝見する', '伺う'];

const n4All = db.prepare(`SELECT id, pattern FROM grammar WHERE level='N4' ORDER BY id`).all();

console.log('尊敬語 patterns already in N4 list?');
sonkeigoForms.forEach(f => {
  const found = has(n4All, f);
  console.log(`  ${f} → ${found ? 'YES ✓' : 'NO ✗'}`);
});

console.log();
console.log('謙譲語 patterns already in N4 list?');
kenjouForms.forEach(f => {
  const found = has(n4All, f);
  console.log(`  ${f} → ${found ? 'YES ✓' : 'NO ✗'}`);
});

db.close();
