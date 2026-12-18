#!/usr/bin/env node
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync(new URL('../../../assets/openjlpt.db', import.meta.url).pathname);

const rows = db.prepare(
  `SELECT id, pattern, reading, romaji, meaning, formation FROM grammar WHERE level='N4' AND (pattern='謙譲語' OR pattern='尊敬語')`
).all();

db.close();

rows.forEach(r => {
  console.log('---');
  console.log('id:', r.id);
  console.log('pattern:', r.pattern);
  console.log('reading:', r.reading);
  console.log('romaji:', r.romaji);
  console.log('meaning:', r.meaning);
  console.log('formation:', r.formation);
  console.log();
});
