import type { ProviderId, ProviderStatusMap, ThinkingLevel } from '../types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

function apiUrl(route: string): string {
  return API_BASE ? `${API_BASE}${route}` : route;
}

export interface SendChatPayload {
  provider: ProviderId;
  model: string;
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  systemInstruction?: string;
  thinkingLevel?: ThinkingLevel;
  signal?: AbortSignal;
}

export interface SendChatResult {
  provider: ProviderId;
  model: string;
  text: string;
  durationMs: number;
}

export class AIRequestError extends Error {
  status: number;
  code: string;
  envVar?: string;

  constructor(message: string, status: number, code: string, envVar?: string) {
    super(message);
    this.name = 'AIRequestError';
    this.status = status;
    this.code = code;
    this.envVar = envVar;
  }
}

export async function fetchProviderStatuses(): Promise<ProviderStatusMap> {
  const response = await fetch(apiUrl('/api/providers'), {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error('تعذر جلب حالة اتصال النماذج.');
  }
  const data = (await response.json()) as { providers?: Partial<ProviderStatusMap> };
  return {
    gemini: Boolean(data.providers?.gemini),
    openai: Boolean(data.providers?.openai),
    anthropic: Boolean(data.providers?.anthropic),
    deepseek: Boolean(data.providers?.deepseek),
    groq: Boolean(data.providers?.groq),
    openrouter: Boolean(data.providers?.openrouter),
  };
}

export async function sendChatRequest(payload: SendChatPayload): Promise<SendChatResult> {
  const response = await fetch(apiUrl('/api/chat'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: payload.signal,
    body: JSON.stringify({
      provider: payload.provider,
      model: payload.model,
      messages: payload.messages,
      systemInstruction: payload.systemInstruction,
      thinkingLevel: payload.thinkingLevel,
    }),
  });

  const data = (await response.json().catch(() => null)) as
    | (SendChatResult & { error?: string; code?: string; envVar?: string })
    | null;

  if (!response.ok) {
    throw new AIRequestError(
      data?.error || 'حدث خطأ أثناء الاتصال بالنموذج.',
      response.status,
      data?.code || 'REQUEST_FAILED',
      data?.envVar
    );
  }

  if (!data?.text) {
    throw new AIRequestError('لم يتم استلام نص من النموذج.', 502, 'EMPTY_RESPONSE');
  }

  return {
    provider: data.provider,
    model: data.model,
    text: data.text,
    durationMs: data.durationMs || 0,
  };
}
