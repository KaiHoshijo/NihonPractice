import { Alert, Text, View, Pressable, StyleSheet, TextInput } from "react-native";
import { useEffect, useCallback, useState } from 'react';

import getModel from '@/services/getModel'; 
import askModel from '@/services/initModel'; 

import { LFM } from '@/constants/models';

export default function Index() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'downloading' | 'done' | 'error'>('idle');
  const [userInput, setUserInput] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [generating, setGenerating] = useState(false);

  const modelState = getModel({
    modelUrl: LFM.model_url,
    modelFilename: LFM.model_filename,
  });
  const { progress, fileUri } = modelState;
  if (progress === 100) {
    setStatus('done');
  }

  useEffect(() => {
    if (status === 'downloading') {
      if (progress === 100) {
        setStatus('done');
        setLoading(false);
      } else if (progress === -1) {
        setStatus('error');
        setLoading(false);
      }
    }
  }, [progress]);

  const modelSetup = useCallback(async () => {
    if (status === 'done') {
      return;
    }
    if (status === 'error') {
      return;
    }
    const { downloadModel } = modelState;
    setLoading(true);
    setStatus('downloading');
    downloadModel();
  }, [status, modelState]);

  const onGenerate = useCallback(async () => {
    if (!fileUri) return;
    setGenerating(true);
    setAiResponse('');
    try {
      await askModel({
        modelPath: fileUri,
        userContent: userInput,
        setText: setAiResponse,
      });
    } catch (err) {
      Alert.alert('Error', 'Model generation failed.');
    } finally {
      setGenerating(false);
    }
  }, [fileUri, userInput]);

  let content: React.ReactNode;
  if (status === 'idle') {
    content = (
      <>
        <Text>Need to check if the model is downloaded.</Text>
        <Pressable onPress={() => modelSetup()} disabled={loading}>
          <Text>Download model</Text>
        </Pressable>
      </>
    );
  } else if (status === 'downloading') {
    content = (
      <>
        <Text>Model Download Progress</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressValue, {width: 250 * progress / 100}]}>
          </View>
        </View>
      </>
    )
  } else if (status === 'done') {
    content = (
      <>
        <TextInput
          style={styles.input}
          placeholder="Ask a Japanese question..."
          value={userInput}
          onChangeText={setUserInput}
          multiline
        />
        <Pressable onPress={() => onGenerate()} disabled={generating}>
          <Text>
            {generating ? 'Generating...' : 'Generate'}
          </Text>
        </Pressable>
        {aiResponse ? (
          <View style={styles.responseBox}>
            <Text>{aiResponse}</Text>
          </View>
        ) : null}
      </>
    )
  } else {
    content = (
      <>
        <Text>Failed to download</Text>
        <Pressable onPress={() => modelSetup()} disabled={loading}>
          <Text>Retry</Text>
        </Pressable>
      </>
    )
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
    alignItems: "center",
    justifyContent: "center",
  },
  progressBar: {
    width: 250,
    height: 16,
    overflow: 'hidden',
    backgroundColor: '#090909',
    borderRadius: 15,
  },
  progressValue: {
    flexShrink: 0,
    height: 16,
    backgroundColor: '#0000CC',
    borderRadius: 15,
  },
  input: {
    width: 280,
    minHeight: 80,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  responseBox: {
    width: 300,
    minHeight: 60,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 12,
    marginTop: 16,
  }
});
