import { Text, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import GrammarPage from '@/components/grammar';

import { Explanation, NLevel, Response } from '@/types/jlpt'
import { GetGrammarExplanation } from '@/utils/JlptDb';

export default function Pattern() {
  const [explanation, setExplanation] = useState<Explanation | null>(null);
  const [response, setResponse] = useState<Response | null>(null);
  const { pattern } = useLocalSearchParams<{ pattern: string }>();
  const db = useSQLiteContext();
  
  useEffect(() => {
    async function loadExplanation() {
      const row = await GetGrammarExplanation(db, pattern);
      if (row !== null) {
        setResponse({ explanation: row.explanation, 
                      examples: JSON.parse(row.examples) as { japanese: string, english: string }[] });
        setExplanation(row);
      }
    }

    loadExplanation();
  }, [db, pattern]);

  // if (explanation === null) {
  //   throw new Error(`Explanantion is not found for pattern ${pattern}`);
  // }

  return (
    <View>
      {explanation ? (
        <GrammarPage
          text={response}
          pattern={pattern}
          level={explanation.level as NLevel} />
      ) : (
        <Text>Retrieving explanation</Text>
      )}
    </View>
  );
}
