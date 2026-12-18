#!/usr/bin/env node
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync(new URL('../../../assets/openjlpt.db', import.meta.url).pathname);

// All N4 distinct patterns, ordered by id (including the two label rows)
const rows = db.prepare(`SELECT DISTINCT pattern FROM grammar WHERE level='N4' ORDER BY id`).all();
db.close();

rows.forEach(r => console.log(`  '${r.pattern}',`));
