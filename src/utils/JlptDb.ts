import { SQLiteDatabase } from 'expo-sqlite';

import { NLevel, Grammar } from '@/types/jlpt'

export function GetGrammar(db: SQLiteDatabase, level: NLevel): Promise<Grammar[]> {
  const rows = db.getAllAsync<Grammar>(
    `SELECT romaji, pattern, meaning, examples FROM grammar
     WHERE level=?`, [level]);

  return rows;
}

export function GetGrammarPatterns(db: SQLiteDatabase, pattern: string): Promise<Grammar[]> {
  // Check if pattern has alternatives
  if (pattern.includes('(')) {
    const rows = db.getAllAsync<Grammar>(
      `SELECT romaji, pattern, meaning, examples, formation, level FROM grammar
       WHERE pattern='%?%'`, [pattern.slice(pattern.indexOf('('))]
    );
    return rows;
  }

  const rows = db.getAllAsync<Grammar>(
    `SELECT romaji, pattern, meaning, examples, formation, level FROM grammar
     WHERE pattern=?`, [pattern]
  );
  return rows;
}
