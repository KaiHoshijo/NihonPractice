import { StyleSheet, ScrollView, View, Text, Pressable } from 'react-native';

import GrammarButtons from '@/components/grammarButtons';
import { NLevel } from '@/types/jlpt';

export default function Learn() {
  // Need a level for all N levels
  const levels = new Map<NLevel, boolean>();
  if (levels.size === 0) {
    Object.values(NLevel).forEach((level) => {
      levels.set(level, false);
    });
  }

  return (
    <ScrollView style={styles.container}>
      {
        Array.from(levels).map(([level, enabled]) => {
          return (enabled ? (
            <>
              <View style={styles.header}>
                <View style={styles.sideColumn}>
                <Pressable onPress={() => levels.set(level, false)} style={styles.backButton}>
                  <Text style={styles.backText}>Back</Text>
                </Pressable>
                </View>
                <View style={styles.centerColumn}>
                  <Text style={styles.text}>{level}</Text>
                </View>
                <View style={styles.sideColumn} />
              </View>
              <GrammarButtons level={level} />
            </>
          ) : (
            <View style={styles.levelContainer}>
              <Pressable onPress={() => levels.set(level, true)} disabled={enabled}>
                <Text style={styles.button}>{level}</Text>
              </Pressable>
            </View>
          )
        )})
      }
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  levelContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  sideColumn: {
    flex: 2,
  },
  centerColumn: {
    flex: 1,
    alignItems: 'center',
  },
  backButton: {
    padding: 20,
  },
  backText: {
    fontSize: 20,
    color: '#FFFFFF',
  },
  contentWrapper: {
    alignItems: 'center',
    gap: 20,
  },
  header: {
    width: '100%',
    backgroundColor: '#CD002D',
    borderBottomWidth: 1,
    borderBottomColor: '#DDD',
    alignItems: 'center',
    // justifyContent: 'center',
    flexDirection: 'row',
    padding: 20,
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
