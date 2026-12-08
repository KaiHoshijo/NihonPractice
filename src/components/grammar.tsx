import { View, Text, ScrollView } from 'react-native';

import { Response } from '@/services/grammarExplains';
import { NLevel } from '@/types/jlpt';

type Props = {
  pattern: string;
  level: NLevel;
  text: Response;
};

export default function GrammarPage({ pattern, level, text }: Props) {
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 20 }}>
      {/* Section A: Header Card */}
      <View style={{ padding: 16, borderWidth: 1, borderRadius: 8 }}>
        <Text style={{ fontSize: 24, fontWeight: 'bold' }}>{pattern}</Text>
        <Text style={{ fontSize: 14, marginTop: 4, color: '#666' }}>{level} JLPT</Text>
      </View>

      {/* Section B: Explanation Card */}
      <View style={{ padding: 16, borderWidth: 1, borderRadius: 8 }}>
        <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>Explanation</Text>
        <Text style={{ lineHeight: 24 }}>{text.explanation}</Text>
      </View>

      {/* Section C: Examples Section */}
      <View style={{ padding: 16, borderWidth: 1, borderRadius: 8 }}>
        <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>Examples</Text>
        {text.examples.map((example, index) => (
          <View key={index} style={{ marginBottom: 12 }}>
            <Text style={{ fontSize: 16, fontWeight: '500' }}>{example.japanese}</Text>
            <Text style={{ fontSize: 14, color: '#555', marginTop: 2 }}>{example.english}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
