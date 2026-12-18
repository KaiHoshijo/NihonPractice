import { useSQLiteContext } from 'expo-sqlite';
import { ActivityIndicator, StyleSheet, ScrollView, Pressable, Text, View } from 'react-native';
import { useState, useEffect, useTransition } from 'react';
import { useRouter } from 'expo-router';

import { NLevel, Grammar } from '@/types/jlpt';
import { GetGrammar, GetGrammarPatterns, SaveGrammarExplanation, GetGrammarExplanation, CreateExplanationTable } from '@/utils/JlptDb';
import { ExplainGrammar } from '@/services/grammarExplains';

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
  // const [grammarText, setGrammarText] = useState<Response>({ explanation: '', examples: [] });
  const [selectedLevel, setSelectedLevel] = useState<NLevel | ''>('');
  const [selectedPattern, setSelectedPattern] = useState<string>('');
  const [isPending, startTransition] = useTransition();
  const db = useSQLiteContext();
  const router = useRouter();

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
      // Check if the pattern is known
      const explanation = await GetGrammarExplanation(db, row.pattern);
      if (explanation !== null) {
        setSelectedLevel(row.level as NLevel);
        setSelectedPattern(row.pattern);
        router.navigate(({ pathname: `/explain/[pattern]`, params: { pattern: row.pattern } }))
        return;
      }
      const response = await ExplainGrammar(row.pattern, pattern_rows);
      if (response) {
        await CreateExplanationTable(db);
        await SaveGrammarExplanation(db, row.pattern, row.level as NLevel, response);
        // setGrammarText(response);
        setSelectedLevel(row.level as NLevel);
        setSelectedPattern(row.pattern);
        // Navigate to the new grammar page
        router.navigate(({ pathname: `/explain/[pattern]`, params: { pattern: row.pattern } }))
      }
    })
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Loading Card */}
      {isPending && (
        <View style={styles.loadingCard}>
          <Text style={styles.loadingPattern}>{selectedPattern || 'Loading...'}</Text>
          <Text style={styles.loadingLevel}>{selectedLevel || ''} JLPT</Text>
          <ActivityIndicator size="large" color="#BC002D" />
          <Text style={styles.loadingText}>Generating explanation...</Text>
        </View>
      )}

      {/* Content (grayed out while loading) */}
      <View style={[styles.contentWrapper, { opacity: isPending ? 0.3 : 1 }]}>
        {rows.map((row) => (
            <GrammarButton
              key={row.romaji ?? row.pattern}
              pattern={row.pattern}
              onClick={() => handleClick(row)}
            />
          ))
        } 
      </View>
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
    paddingTop: 16,
  },
  loadingCard: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
    alignItems: 'center',
  },
  loadingPattern: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  loadingLevel: {
    color: '#666',
    marginBottom: 12,
  },
  loadingText: {
    marginTop: 8,
    fontSize: 14,
    color: '#777',
  },
  contentWrapper: {
    gap: 5,
    marginTop: 10,
  },
  button: {
    backgroundColor: '#BC002D',
    borderRadius: 30,
    color: '#FFF',
    fontSize: 30,
    padding: 20,
    flexShrink: 1,
    textAlign: 'center',
  },
});
