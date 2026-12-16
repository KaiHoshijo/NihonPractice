import { StyleSheet, View, Text, ScrollView, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';

import { NLevel, Response } from '@/types/jlpt';
import DiscussPanel from '@/components/discussPanel';

type Props = {
  pattern: string;
  level: NLevel;
  text: Response;
};

export default function GrammarPage({ pattern, level, text }: Props) {
  const [discussOpen, setDiscussOpen] = React.useState(false);

  const systemPrompt = `You are an expert Japanese grammar tutor helping a student study for the JLPT ${level}.

## Grammar Pattern
${pattern}

## Explanation
${text.explanation}

## Example Sentences
${text.examples.map((e) => e.japanese + '\n' + e.english).join('\n\n')}

## Instructions
- Respond in clear, plain English unless the question involves Japanese text.
- Build on the explanation and examples above—do not repeat them verbatim.
- When explaining grammar, break things down step by step (meaning → structure → usage nuance).
- Give a new example sentence whenever it helps clarify a point, and always provide its English translation.
- Keep answers concise: prefer 2–4 short paragraphs over long ones.
- If the user asks something outside JLPT grammar, politely redirect to help them with their studying.`;

  return (
    <ScrollView contentContainerStyle={styles.contentContainer}>
      {/* Section A: Header Card */}
      <View style={styles.card}>
        <Text style={styles.patternText}>{pattern}</Text>
        <Text style={styles.levelText}>{level} JLPT</Text>
      </View>

      {/* Section B: Explanation Card */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Explanation</Text>
        <Text style={styles.descriptionText}>{text.explanation}</Text>
      </View>

      {/* Section C: Examples Section */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Examples</Text>
        {text.examples.map((example, index) => (
          <View key={index} style={styles.exampleRow}>
            <Text style={styles.exampleJapanese}>{example.japanese}</Text>
            <Text style={styles.exampleEnglish}>{example.english}</Text>
          </View>
        ))}
      </View>

      {/* Discuss icon */}
      <Pressable
        style={styles.discussArrow}
        onPress={() => setDiscussOpen(true)}
      >
        <Ionicons name="chatbubble-ellipses" size={30} color="black" />
      </Pressable>

      <DiscussPanel
        visible={discussOpen}
        onClose={() => setDiscussOpen(false)}
        systemPrompt={systemPrompt}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    padding: 16,
    gap: 20,
  },
  card: {
    padding: 16,
    borderWidth: 1,
    borderRadius: 8,
  },
  patternText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  levelText: {
    fontSize: 14,
    marginTop: 4,
    color: '#666',
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 8,
  },
  descriptionText: {
    lineHeight: 24,
  },
  exampleRow: {
    marginBottom: 12,
  },
  exampleJapanese: {
    fontSize: 16,
    fontWeight: '500',
  },
  exampleEnglish: {
    fontSize: 14,
    color: '#555',
    marginTop: 2,
  },
  discussArrow: {
    position: "absolute",
    bottom: 30,
    right: 30,
  }
});
