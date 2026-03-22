import { ChatAnthropic } from '@langchain/anthropic';
import { ChatOpenAI } from '@langchain/openai';

type ChatProvider = 'anthropic' | 'openai';

type BuildChatModelOptions = {
  provider?: ChatProvider;
  anthropicApiKey?: string;
  openaiApiKey?: string;
};

export function getConfiguredProvider(): ChatProvider {
  const envProvider = process.env.EXPO_PUBLIC_LLM_PROVIDER?.toLowerCase();
  return envProvider === 'openai' ? 'openai' : 'anthropic';
}

export function buildChatModel({ provider, anthropicApiKey, openaiApiKey }: BuildChatModelOptions = {}) {
  const resolvedProvider = provider ?? getConfiguredProvider();

  if (resolvedProvider === 'openai') {
    return new ChatOpenAI({
      apiKey: openaiApiKey,
      model: process.env.EXPO_PUBLIC_OPENAI_MODEL ?? 'gpt-4.1-mini',
    });
  }

  return new ChatAnthropic({
    apiKey: anthropicApiKey,
    model: process.env.EXPO_PUBLIC_ANTHROPIC_MODEL ?? 'claude-3-5-sonnet-20240620',
  });
}
