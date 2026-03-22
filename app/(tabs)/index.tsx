import { useMemo, useState } from 'react';
import { Button, Pressable, ScrollView, StyleSheet, TextInput } from 'react-native';

import { ChatPromptTemplate } from '@langchain/core/prompts';
import { HumanMessage, type BaseMessage } from '@langchain/core/messages';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { buildChatModel, getConfiguredProvider } from '@/lib/chat-model';

type Provider = 'anthropic' | 'openai';

export default function HomeScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const isDark = colorScheme === 'dark';
  const defaultProvider = getConfiguredProvider();
  const [provider, setProvider] = useState<Provider>(defaultProvider);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<BaseMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const model = useMemo(() => {
    return buildChatModel({
      provider,
      anthropicApiKey: process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY,
      openaiApiKey: process.env.EXPO_PUBLIC_OPENAI_API_KEY,
    });
  }, [provider]);

  const sendMessage = async () => {
    if (!input.trim() || isSending) {
      return;
    }

    const prompt = ChatPromptTemplate.fromMessages([
      ['system', 'You are a concise assistant for a mobile chat app.'],
      ['placeholder', '{messages}'],
    ]);

    const originalInput = input;
    const currentMessages = [...messages, new HumanMessage(originalInput)];

    setInput('');
    setIsSending(true);
    setErrorMessage(null);
    setMessages(currentMessages);

    try {
      const chain = prompt.pipe(model);
      const response = await chain.invoke({ messages: currentMessages });
      setMessages((prev) => [...prev, response]);
    } catch {
      setMessages((prev) => prev.slice(0, -1));
      setInput(originalInput);
      setErrorMessage('Message failed. Check API key/provider configuration.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <ThemedView style={styles.screen}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.headerTitle}>
          LangChain Chat
        </ThemedText>
        <ThemedText>SDK 54 app with selectable model provider</ThemedText>
      </ThemedView>

      <ThemedView style={styles.providerRow}>
        <Pressable
          onPress={() => setProvider('anthropic')}
          style={[
            styles.providerButton,
            {
              borderColor: provider === 'anthropic' ? Colors[colorScheme].tint : isDark ? '#3c3f44' : '#c8c8c8',
              backgroundColor: provider === 'anthropic' ? (isDark ? '#1d323a' : '#e6f5fa') : 'transparent',
            },
          ]}>
          <ThemedText type="defaultSemiBold">Anthropic</ThemedText>
        </Pressable>
        <Pressable
          onPress={() => setProvider('openai')}
          style={[
            styles.providerButton,
            {
              borderColor: provider === 'openai' ? Colors[colorScheme].tint : isDark ? '#3c3f44' : '#c8c8c8',
              backgroundColor: provider === 'openai' ? (isDark ? '#1d323a' : '#e6f5fa') : 'transparent',
            },
          ]}>
          <ThemedText type="defaultSemiBold">OpenAI</ThemedText>
        </Pressable>
      </ThemedView>

      <ScrollView style={styles.messagesContainer} contentContainerStyle={styles.messagesContent}>
        {messages.length === 0 ? (
          <ThemedText>
            Ask a question to start chatting. Set EXPO_PUBLIC_LLM_PROVIDER and the matching API key.
          </ThemedText>
        ) : null}

        {messages.map((message, i) => {
          const isHuman = message._getType() === 'human';
          return (
            <ThemedView
              key={`${message._getType()}-${i}`}
              style={[
                isHuman ? styles.humanMessage : styles.aiMessage,
                {
                  backgroundColor: isHuman
                    ? isDark
                      ? '#27424f'
                      : '#d9edf4'
                    : isDark
                      ? '#2a2d33'
                      : '#edf0f3',
                  borderColor: isDark ? '#3a3d43' : 'transparent',
                },
              ]}>
              <ThemedText style={[styles.messageText, { color: isDark ? '#f1f3f5' : '#11181C' }]}> 
                {typeof message.content === 'string'
                  ? message.content
                  : JSON.stringify(message.content)}
              </ThemedText>
            </ThemedView>
          );
        })}

        {errorMessage ? (
          <ThemedText style={[styles.errorText, { color: isDark ? '#ff8f88' : '#c5221f' }]}> 
            {errorMessage}
          </ThemedText>
        ) : null}
      </ScrollView>

      <TextInput
        style={[
          styles.messageInput,
          {
            borderColor: isDark ? '#3c3f44' : '#d8d8d8',
            backgroundColor: isDark ? '#1d1f22' : '#ffffff',
            color: Colors[colorScheme].text,
          },
        ]}
        placeholderTextColor={isDark ? '#9aa0a6' : '#7a7a7a'}
        placeholder="Ask a question..."
        value={input}
        editable={!isSending}
        onChangeText={setInput}
        onSubmitEditing={sendMessage}
      />
      <Button title={isSending ? 'Sending...' : 'Send'} onPress={sendMessage} disabled={isSending} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingTop: 56,
    paddingHorizontal: 12,
    paddingBottom: 12,
    gap: 10,
  },
  header: {
    gap: 4,
  },
  headerTitle: {
    lineHeight: 38,
  },
  providerRow: {
    flexDirection: 'row',
    gap: 10,
  },
  providerButton: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    gap: 10,
    paddingVertical: 6,
  },
  humanMessage: {
    marginLeft: 'auto',
    maxWidth: '88%',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  aiMessage: {
    marginRight: 'auto',
    maxWidth: '88%',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  messageInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 48,
    fontSize: 17,
  },
  errorText: {
    color: '#c5221f',
  },
});
