import { ScrollView, View, Text, TextInput, StyleSheet, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { useState } from 'react';

import { askModel } from '@/services/initModel';

interface AgentDiscussProps {
  systemPrompt: string,
  maxMessages?: number
};

interface MessageProp {
  content: string
}

function UserMessage({ content }: MessageProp) {
  return (
    <View style={styles.userMessage}>
      <Text>{content || ' '}</Text>
    </View>
  );
}

function AgentMessage({ content }: MessageProp) {
  return (
    <View style={styles.agentMessage}>
      <Text>{content || ' '}</Text>
    </View>
  );
}

export default function AgentDiscuss({ systemPrompt, maxMessages }: AgentDiscussProps) {
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant', content: string }[]>([]);
  const [inputString, setInput] = useState<string>('');
  const [isLoading, setLoading] = useState<boolean>(false);

  const askQuestion = async () => {
    setLoading(true);
    const userMessage: { role: 'user' | 'assistant', content: string } = { role: 'user', content: inputString };
    setMessages(prevItems => [...prevItems, userMessage]);
    setInput('');
    
    const conversation: { role: 'user' | 'assistant', content: string }[] = [...messages, userMessage];
    const response = await askModel({ systemPrompt: systemPrompt, messages: conversation });
    setMessages(prevItems => [...prevItems, { role: 'assistant', content: response }]);
    setLoading(false);
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {messages.map(({role, content}, index) => (
          role === 'user' ? (<UserMessage content={content} key={index} />) : (<AgentMessage content={content} key={index} />)
        ))}
      </ScrollView>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          onChangeText={setInput}
          value={inputString}
          placeholder="Enter your questions here..."
          placeholderTextColor="#888888"
          blurOnSubmit
        />
        <Pressable
          style={styles.sendWrapper}
          disabled={isLoading || !inputString.trim()}
          onPress={askQuestion}
        >
          <Text style={[styles.send, { color: '#000000' }]}>{isLoading ? '...' : 'Send'}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  send: {
    fontSize: 20,
  },
  userMessage: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 12,
    maxWidth: '80%',
    alignSelf: 'flex-end',
    marginBottom: 6,
  },
  agentMessage: {
    backgroundColor: '#F0F0F5',
    padding: 12,
    borderRadius: 12,
    maxWidth: '80%',
    alignSelf: 'flex-start',
    marginLeft: 8,
    marginBottom: 6,
  },
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 16,
    gap: 6,
  },
  inputContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    gap: 8,
    zIndex: 1,
  },
  textInput: {
    flex: 1,
    padding: 12,
    borderRadius: 24,
    backgroundColor: '#F5F5F5',
    fontSize: 16,
    color: '#000000',
  },
  sendWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E8E8ED',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
