import { StyleSheet, ScrollView, View, Text, Pressable } from 'react-native';
import { useState } from 'react';

import GrammarButtons from '@/components/grammarButtons';
import { NLevel } from '@/types/jlpt';

export default function Learn() {
  const [selectedLevel, setSelectedLevel] = useState<NLevel | null>(null);

  return (
    <ScrollView contentContainerStyle={styles.contentContainer} style={styles.container}>
      {selectedLevel ? (
        <>
          <View style={styles.header}>
            <Pressable onPress={() => setSelectedLevel(null)} style={styles.backButton}>
              <Text style={styles.backText}>Back</Text>
            </Pressable>
            <Text style={styles.text}>{selectedLevel}</Text>
          </View>
          <GrammarButtons level={selectedLevel} />
        </>
      ) : (
        Object.values(NLevel).map((level) => (
          <View key={level} style={styles.levelContainer}>
            <Pressable onPress={() => setSelectedLevel(level)}>
              <Text style={styles.button}>{level}</Text>
            </Pressable>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  contentContainer: {
    alignItems: 'center',
    flexGrow: 1,
  },
  levelContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  header: {
    width: '100%',
    backgroundColor: '#CD002D',
    borderBottomWidth: 1,
    borderBottomColor: '#DDD',
    alignItems: 'center',
    flexDirection: 'row',
    padding: 20,
  },
  backButton: {
    padding: 25,
  },
  backText: {
    fontSize: 20,
    color: '#FFFFFF',
  },
  text: {
    fontSize: 50,
    color: '#FFFFFF',
  },
  button: {
    backgroundColor: '#BC002D',
    borderRadius: 60,
    color: '#FFFFFF',
    fontSize: 50,
    padding: 20,
  },
});
