import { SQLiteDatabase } from 'expo-sqlite';

import { NLevel, Grammar, Explanation, Response } from '@/types/jlpt'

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

export function CreateExplanationTable(db: SQLiteDatabase) {
  db.runAsync(`CREATE TABLE IF NOT EXISTS explanations (id INTEGER PRIMARY KEY, pattern TEXT UNIQUE, level TEXT, explanation TEXT, examples TEXT)`);
}

export function SaveGrammarExplanation(db: SQLiteDatabase, pattern: string, level: NLevel, response: Response) {
  return db.runAsync(
    `INSERT OR REPLACE INTO explanations (pattern, level, explanation, examples) VALUES (?, ?, ?, ?)`,
    [pattern, level, response.explanation, JSON.stringify(response.examples)]
  );
}

export function GetGrammarExplanation(db: SQLiteDatabase, pattern: string): Promise<Explanation | null> {
  return db.getFirstAsync<Explanation>(`
    SELECT pattern, level, explanation, examples FROM explanations WHERE pattern=?
  `, [pattern]);
}

export function RemoveGrammarExplanation(db: SQLiteDatabase, pattern: string) {
  db.runAsync(`
    DELETE FROM explanations WHERE pattern=?
  `, [pattern]);
}
