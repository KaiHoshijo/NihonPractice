import { Alert, Text, View, Pressable, StyleSheet, TextInput, ScrollView } from "react-native";
import { useCallback, useState } from 'react';

import { GetModel } from '@/services/getModel'; 
import { askModel } from '@/services/initModel'; 

import { Qwen } from '@/constants/models';

export default function Index() {
  const [loading, setLoading] = useState(false);
  const [userInput, setUserInput] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [generating, setGenerating] = useState(false);
  // const [displayStatus, setStatus] = useState('idle');

  const modelState = GetModel({
    modelUrl: Qwen.model_url,
    modelFilename: Qwen.model_filename,
  });
  const { progress, fileUri, resetState } = modelState;

  let displayStatus = 'idle';
  if (loading) {
    displayStatus = 'downloading';
  }
  if (progress >= 100) {
    displayStatus = 'done';
  } else if (progress === -1) {
    displayStatus = 'error';
  }

  const modelSetup = useCallback(async () => {
    if (displayStatus === 'done' || displayStatus === 'error') {
      return;
    }
    const { downloadModel } = modelState;
    setLoading(true);
    await downloadModel();
  }, [displayStatus, modelState]);

  const onGenerate = useCallback(async () => {
    if (!fileUri) return;
    setGenerating(true);
    setAiResponse('');
    try {
      const response = await askModel({
        systemPrompt: 'You are a Japanese tutor. Respond in English and maintain a N5 level when answering the question',
        messages: [ { role: 'user', 'content': userInput } ] 
      });
      setAiResponse(response);
    } catch (e) {
      Alert.alert('Error', `Model generation failed due to ${e}`);
    } finally {
      setGenerating(false);
    }
  }, [fileUri, userInput]);

  let content: React.ReactNode;
  if (displayStatus === 'idle') {
    content = (
      <View style={styles.centered}>
        <Text style={styles.label}>Download the model to get started.</Text>
        <Pressable onPress={modelSetup} disabled={loading} style={styles.primaryButton}>
          <Text style={styles.buttonText}>{loading ? 'Downloading…' : 'Download Model'}</Text>
        </Pressable>
      </View>
    );
  } else if (displayStatus === 'downloading') {
    content = (
      <View style={styles.centered}>
        <Text style={styles.label}>Model Download Progress</Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.percentText}>{Math.round(progress)}%</Text>
      </View>
    );
  } else if (displayStatus === 'done') {
    content = (
      <View style={styles.chatContainer}>
        <TextInput
          style={styles.input}
          placeholder="Ask a Japanese question…"
          placeholderTextColor="#777777"
          value={userInput}
          onChangeText={setUserInput}
          multiline
          editable={!generating}
        />
        <Pressable onPress={onGenerate} disabled={generating || !userInput.trim()} style={styles.primaryButton}>
          <Text style={styles.buttonText}>{generating ? 'Generating…' : 'Ask'}</Text>
        </Pressable>
        <Pressable onPress={() => {resetState(); setLoading(false);}} style={styles.primaryButton}>
          <Text style={styles.buttonText}>Delete Model</Text>
        </Pressable>
        {aiResponse ? (
          <View style={styles.responseContainer} pointerEvents="box-none">
            <ScrollView contentContainerStyle={styles.responseContent}>
              <Text style={styles.responseText}>{aiResponse}</Text>
            </ScrollView>
          </View>
        ) : null}
      </View>
    );
  } else {
    content = (
      <View style={styles.centered}>
        <Text style={[styles.label, styles.errorText]}>Failed to download.</Text>
        <Pressable onPress={modelSetup} disabled={loading} style={styles.primaryButton}>
          <Text style={styles.buttonText}>{loading ? 'Retrying…' : 'Retry'}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  label: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
  },
  errorText: {
    color: '#E53935',
  },
  primaryButton: {
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 28,
    backgroundColor: '#0000CC',
    alignItems: 'center',
    minWidth: 180,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
  progressTrack: {
    width: 260,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#E0E0E0',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#0000CC',
    borderRadius: 6,
  },
  percentText: {
    fontSize: 14,
    color: '#888',
    marginTop: 8,
  },
  chatContainer: {
    flex: 1,
    padding: 16,
    gap: 12,
    backgroundColor: '#a9a9a9',
  },
  input: {
    width: '100%',
    minHeight: 80,
    maxHeight: 140,
    backgroundColor: '#F5F5F5',
    borderRadius: 16,
    padding: 14,
    fontSize: 16,
    textAlignVertical: 'top',
    color: '#000000',
  },
  responseContainer: {
    flex: 1,
    backgroundColor: '#F0F0FF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DADAFE',
    marginTop: 4,
  },
  responseContent: {
    padding: 12,
  },
  responseText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#222',
  },
});
