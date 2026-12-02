import { StyleSheet, View, Text, Pressable } from 'react-native';
import { useState } from 'react';

import GrammarButtons from '@/components/grammarButtons';
import { NLevel } from '@/types/jlpt';

export default function Learn() {
  const [N5, setN5] = useState<boolean>(false);

  return (
    <View style={styles.container}>
      <Pressable onPress={() => setN5(true)} disabled={N5}>
        <Text style={styles.button}>N5</Text>
      </Pressable>

      {N5 && <GrammarButtons level={NLevel.N5} />};
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  button: {
    backgroundColor: '#BC00CD',
    borderRadius: '30',
    color: '#FFFFFF',
  },
});
