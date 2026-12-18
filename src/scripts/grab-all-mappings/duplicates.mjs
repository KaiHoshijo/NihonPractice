#!/usr/bin/env node
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync(new URL('../../../assets/openjlpt.db', import.meta.url).pathname);

// Find patterns that appear more than once in N4
const dupes = db.prepare(
  `SELECT pattern, GROUP_CONCAT(id,', ') as ids FROM grammar WHERE level='N4' GROUP BY pattern HAVING COUNT(*) > 1`
).all();

db.close();
console.log('Duplicate N4 patterns:\n');
dupes.forEach(r => {
  console.log(`Pattern: "${r.pattern}"`);
  console.log(`  IDs: ${r.ids}\n`);
});
