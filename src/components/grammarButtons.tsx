import { useSQLiteContext } from 'expo-sqlite';
import { StyleSheet, ScrollView, Pressable, Text } from 'react-native';
import { useState, useEffect, useTransition } from 'react';

import { NLevel, Grammar } from '@/types/jlpt';
import { GetGrammar, GetGrammarPatterns } from '@/utils/JlptDb';
import { ExplainGrammar, Response } from '@/services/grammarExplains';
import GrammarPage from '@/components/grammar';

type ButtonsProp = {
  level: NLevel 
};

type ButtonProp = {
  pattern: string;
  onClick: () => void;
};

function GrammarButton({ pattern, onClick }: ButtonProp) {
  return (
    <Pressable onPress={onClick}>
      <Text style={styles.button}>{pattern}</Text>
    </Pressable>
  );
}

export default function GrammarButtons({ level }: ButtonsProp) {
  const [rows, setRows] = useState<Grammar[]>([]);
  const [grammarText, setGrammarText] = useState<Response>({ explanation: '', examples: [] });
  const [selectedLevel, setSelectedLevel] = useState<NLevel | ''>('');
  const [selectedPattern, setSelectedPattern] = useState<string>('');
  const [isPending, startTransition] = useTransition();
  const db = useSQLiteContext();

  useEffect(() => {
    const getRows = async () => {
      if (!db) return;
      const results = await GetGrammar(db, level);
      setRows(results);
    };

    getRows();
  }, [level, db]);

  const handleClick = (row: Grammar) => {
    startTransition(async () => {
      // Get all rows for pattern
      const pattern_rows = await GetGrammarPatterns(db, row.pattern);
      const response = await ExplainGrammar(row.pattern, pattern_rows);
      if (response) {
        setGrammarText(response);
        setSelectedLevel(row.level as NLevel);
        setSelectedPattern(row.pattern);
      }
    })
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {rows.map((row) => (
          <GrammarButton
            key={row.romaji ?? row.pattern}
            pattern={row.pattern}
            onClick={() => handleClick(row)}
          />
        ))
      } 
      {grammarText.explanation.length > 0 && (
          <GrammarPage
            text={grammarText}
            pattern={selectedPattern}
            level={selectedLevel as NLevel} />
        )
      }
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  contentContainer: {
    gap: 5,
  },
  button: {
    backgroundColor: '#BC002D',
    borderRadius: 30,
    color: '#FFFFFF',
    fontSize: 30,
    padding: 20,
    flexShrink: 1,
    textAlign: 'center',
  },
});
