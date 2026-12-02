import { SQLiteProvider } from 'expo-sqlite';
import { StyleSheet, View, Pressable, Text } from 'react-native';
import { useState, useEffect } from 'react';

import { NLevel, Grammar } from '@/types/jlpt';
import { GetGrammar } from '@/utils/JlptDb';

type ButtonsProp = {
  level: NLevel 
};

type ButtonProp = {
  pattern: string
};

function GrammarButton({ pattern }: ButtonProp) {
  return (
    <Pressable onPress={() => alert(`trying to learn pattern ${pattern}`)}>
      <Text style={styles.button}>{pattern}</Text>
    </Pressable>
  );
}

export default function GrammarButtons({ level }: ButtonsProp) {
  const [rows, setRows] = useState<Grammar[]>([]);

  useEffect(() => {
    const getRows = async () => {
      const results = await GetGrammar(level);

      setRows(results);
    };

    getRows();
  }, [level]);

  return (
    <SQLiteProvider
      databaseName="jlpt.db"
      assetSource={{ assetId: require('./assets/openjlpt.db') }} >
      <View>
        {
          rows.map((row) => (
            <GrammarButton key={row.romaji} pattern={row.pattern} />
          ))
        } 
      </View>
    </SQLiteProvider>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#BC00CD',
    borderRadius: '30',
    color: '#FFFFFF',
  },
})
