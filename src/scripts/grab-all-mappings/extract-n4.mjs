#!/usr/bin/env node
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync(new URL('../../../assets/openjlpt.db', import.meta.url).pathname);
const rows = db.prepare('SELECT DISTINCT pattern, id FROM grammar WHERE level = ? ORDER BY id').all('N4');
db.close();
rows.forEach((r) => console.log(`  '${r.pattern}',`));
