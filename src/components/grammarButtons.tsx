import { useSQLiteContext } from 'expo-sqlite';
import { StyleSheet, ScrollView, Pressable, Text } from 'react-native';
import { useState, useEffect } from 'react';

import { NLevel, Grammar } from '@/types/jlpt';
import { GetGrammar } from '@/utils/JlptDb';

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
  const db = useSQLiteContext();

  useEffect(() => {
    const getRows = async () => {
      if (!db) return;
      const results = await GetGrammar(db, level);
      setRows(results);
    };

    getRows();
  }, [level, db]);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {
        rows.map((row) => (
          <GrammarButton
            key={row.romaji}
            pattern={row.pattern}
            onClick={() => alert(`trying to learn pattern ${row.pattern}`)}
          />
        ))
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
