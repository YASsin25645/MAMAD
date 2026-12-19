export type ProviderId =
  | 'gemini'
  | 'openai'
  | 'anthropic'
  | 'deepseek'
  | 'groq'
  | 'openrouter';

export type ExternalAppId =
  | 'gemini'
  | 'chatgpt'
  | 'claude'
  | 'deepseek'
  | 'perplexity'
  | 'copilot';

export type ThinkingLevel = 'minimal' | 'low' | 'medium' | 'high';

export type AppView = 'chat' | 'compare' | 'tools' | 'apps' | 'apk';

export interface AIModelOption {
  id: string;
  provider: ProviderId;
  label: string;
  shortLabel: string;
  providerLabel: string;
  description: string;
  supportsThinking?: boolean;
  externalUrl: string;
  envVar: string;
}

export interface PersonaPreset {
  id: string;
  label: string;
  description: string;
  systemInstruction: string;
}

export interface AIToolSpec {
  id: string;
  title: string;
  description: string;
  placeholder: string;
  inputLabel: string;
  systemInstruction: string;
  options?: Array<{
    id: string;
    label: string;
    promptSuffix: string;
  }>;
  buildPrompt: (input: string, optionId?: string) => string;
  sampleInput: string;
}

export interface ConnectedAppItem {
  id: ExternalAppId;
  name: string;
  vendor: string;
  description: string;
  category: string;
  baseUrl: string;
  queryParam?: string;
  apiProviderId?: ProviderId;
  envVar?: string;
  accentColor: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  modelId?: string;
  modelLabel?: string;
  provider?: ProviderId;
  durationMs?: number;
  createdAt: number;
  isError?: boolean;
  errorCode?: string;
  envVar?: string;
}

export interface Conversation {
  id: string;
  title: string;
  modelId: string;
  personaId: string;
  thinkingLevel: ThinkingLevel;
  pinned: boolean;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export type ProviderStatusMap = Record<ProviderId, boolean>;

export interface APKConfigInput {
  appName: string;
  appId: string;
  serverUrl: string;
  backgroundColor: string;
}
