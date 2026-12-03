import { StyleSheet, View, Text, Pressable } from 'react-native';
import { useState } from 'react';

import GrammarButtons from '@/components/grammarButtons';
import { NLevel } from '@/types/jlpt';

export default function Learn() {
  const [N5, setN5] = useState<boolean>(false);

  return (
    <View style={styles.container}>
    {
      N5 ? (
        <>
          <View style={styles.header}>
            <View style={styles.sideColumn}>
            <Pressable onPress={() => setN5(false)} style={styles.backButton}>
              <Text style={styles.backText}>Back</Text>
            </Pressable>
            </View>
            <View style={styles.centerColumn}>
              <Text style={styles.text}>N5</Text>
            </View>
            <View style={styles.sideColumn} />
          </View>
          <GrammarButtons level={NLevel.N5} />
        </>
      ) : (
        <View style={styles.levelContainer}>
          <Pressable onPress={() => setN5(true)} disabled={N5}>
            <Text style={styles.button}>N5</Text>
          </Pressable>
        </View>
      )
    }
    </View>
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
