import { useSQLiteContext } from 'expo-sqlite';

import { NLevel, Grammar } from '@/types/jlpt'

export function GetGrammar(level: NLevel): Promise<Grammar[]> {
  const db = useSQLiteContext();

  const rows = db.getAllAsync<Grammar>(
  `SELECT romaji, pattern, meaning, examples from grammar
   WHERE level=?`, [level]);

  return rows;
}
