import { SQLiteDatabase } from 'expo-sqlite';

import { NLevel, Grammar } from '@/types/jlpt'

export function GetGrammar(db: SQLiteDatabase, level: NLevel): Promise<Grammar[]> {
  const rows = db.getAllAsync<Grammar>(
    `SELECT romaji, pattern, meaning, examples FROM grammar
     WHERE level=?`, [level]);

  return rows;
}
