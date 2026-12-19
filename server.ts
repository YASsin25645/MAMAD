import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type ProviderId = 'gemini' | 'openai' | 'anthropic' | 'deepseek' | 'groq' | 'openrouter';

interface ChatMessageInput {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatRequestBody {
  provider?: ProviderId;
  model?: string;
  messages?: ChatMessageInput[];
  systemInstruction?: string;
  thinkingLevel?: 'minimal' | 'low' | 'medium' | 'high';
}

const GEMINI_ALLOWED_MODELS = new Set(['gemini-helium', 'gemini-3.5-flash-lite']);

const OPENAI_COMPAT_ENDPOINTS: Record<
  Exclude<ProviderId, 'gemini' | 'anthropic'>,
  { url: string; envKey: string; defaultModel: string; allowedModels: Set<string>; label: string }
> = {
  openai: {
    url: 'https://api.openai.com/v1/chat/completions',
    envKey: 'OPENAI_API_KEY',
    defaultModel: 'gpt-4o-mini',
    allowedModels: new Set(['gpt-4o-mini', 'gpt-4o', 'o3-mini']),
    label: 'ChatGPT (OpenAI)',
  },
  deepseek: {
    url: 'https://api.deepseek.com/chat/completions',
    envKey: 'DEEPSEEK_API_KEY',
    defaultModel: 'deepseek-chat',
    allowedModels: new Set(['deepseek-chat', 'deepseek-reasoner']),
    label: 'DeepSeek',
  },
  groq: {
    url: 'https://api.groq.com/openai/v1/chat/completions',
    envKey: 'GROQ_API_KEY',
    defaultModel: 'llama-3.3-70b-versatile',
    allowedModels: new Set(['llama-3.3-70b-versatile', 'mixtral-8x7b-32768']),
    label: 'Groq',
  },
  openrouter: {
    url: 'https://openrouter.ai/api/v1/chat/completions',
    envKey: 'OPENROUTER_API_KEY',
    defaultModel: 'google/gemini-2.5-flash',
    allowedModels: new Set([
      'google/gemini-2.5-flash',
      'openai/gpt-4o-mini',
      'anthropic/claude-3.5-sonnet',
      'deepseek/deepseek-chat',
    ]),
    label: 'OpenRouter',
  },
};

function getProviderStatus() {
  return {
    gemini: Boolean(process.env.GEMINI_API_KEY?.trim()),
    openai: Boolean(process.env.OPENAI_API_KEY?.trim()),
    anthropic: Boolean(process.env.ANTHROPIC_API_KEY?.trim()),
    deepseek: Boolean(process.env.DEEPSEEK_API_KEY?.trim()),
    groq: Boolean(process.env.GROQ_API_KEY?.trim()),
    openrouter: Boolean(process.env.OPENROUTER_API_KEY?.trim()),
  };
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function sanitizeMessages(raw: unknown): ChatMessageInput[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 60) {
    return null;
  }
  const cleaned: ChatMessageInput[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') return null;
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') {
      return null;
    }
    const trimmed = content.trim();
    if (!trimmed) continue;
    if (trimmed.length > 32000) return null;
    cleaned.push({ role, content: trimmed });
  }
  if (cleaned.length === 0 || cleaned[cleaned.length - 1].role !== 'user') {
    return null;
  }
  return cleaned;
}

async function handleGeminiChat(
  model: string,
  messages: ChatMessageInput[],
  systemInstruction: string,
  thinkingLevel: ChatRequestBody['thinkingLevel']
): Promise<{ text: string; model: string }> {
  const ai = getGeminiClient();
  if (!ai) {
    throw Object.assign(
      new Error('مفتاح GEMINI_API_KEY غير مهيأ على الخادم. يرجى إضافته في إعدادات الأسرار.'),
      { status: 503, code: 'PROVIDER_NOT_CONFIGURED', envVar: 'GEMINI_API_KEY' }
    );
  }

  const safeModel = GEMINI_ALLOWED_MODELS.has(model) ? model : 'gemini-helium';

  const input =
    messages.length === 1
      ? messages[0].content
      : messages.map((m) =>
          m.role === 'user'
            ? { type: 'user_input' as const, content: [{ type: 'text' as const, text: m.content }] }
            : { type: 'model_output' as const, content: [{ type: 'text' as const, text: m.content }] }
        );

  const generationConfig: { thinking_level?: 'minimal' | 'low' | 'medium' | 'high' } = {};
  if (safeModel === 'gemini-helium' && thinkingLevel && ['minimal', 'low', 'medium', 'high'].includes(thinkingLevel)) {
    generationConfig.thinking_level = thinkingLevel;
  } else if (safeModel === 'gemini-3.5-flash-lite') {
    generationConfig.thinking_level = 'minimal';
  }

  const interaction = await ai.interactions.create({
    model: safeModel,
    input,
    system_instruction: systemInstruction || 'أنت مساعد ذكي يتحدث العربية بطلاقة ووضوح وإيجاز مفيد.',
    ...(Object.keys(generationConfig).length > 0 ? { generation_config: generationConfig } : {}),
    store: false,
  });

  const outputText = interaction.output_text?.trim();
  if (!outputText) {
    throw Object.assign(new Error('لم يُرجِع النموذج نصاً في هذه الاستجابة. حاول إعادة صياغة السؤال.'), {
      status: 502,
      code: 'EMPTY_RESPONSE',
    });
  }

  return { text: outputText, model: safeModel };
}

async function handleOpenAICompatibleChat(
  provider: Exclude<ProviderId, 'gemini' | 'anthropic'>,
  model: string,
  messages: ChatMessageInput[],
  systemInstruction: string
): Promise<{ text: string; model: string }> {
  const cfg = OPENAI_COMPAT_ENDPOINTS[provider];
  const apiKey = process.env[cfg.envKey]?.trim();
  if (!apiKey) {
    throw Object.assign(
      new Error(`مزود ${cfg.label} غير مربوط بعد على الخادم. أضف ${cfg.envKey} في متغيرات البيئة (Secrets / .env) أو استخدم الرابط المباشر للتطبيق الرسمي.`),
      { status: 503, code: 'PROVIDER_NOT_CONFIGURED', envVar: cfg.envKey }
    );
  }

  const safeModel = cfg.allowedModels.has(model) ? model : cfg.defaultModel;
  const payloadMessages = [
    ...(systemInstruction ? [{ role: 'system', content: systemInstruction }] : []),
    ...messages.map((m) => ({ role: m.role, content: m.content })),
  ];

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${apiKey}`,
  };
  if (provider === 'openrouter') {
    headers['X-Title'] = 'Midad AI Hub';
  }

  const upstream = await fetch(cfg.url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: safeModel,
      messages: payloadMessages,
    }),
  });

  const data = (await upstream.json().catch(() => null)) as {
    choices?: Array<{ message?: { content?: string } }>;
    error?: { message?: string };
  } | null;

  if (!upstream.ok) {
    const errMsg = data?.error?.message || `فشل الاتصال بـ ${cfg.label} (HTTP ${upstream.status}).`;
    throw Object.assign(new Error(errMsg), { status: upstream.status, code: 'UPSTREAM_ERROR' });
  }

  const text = data?.choices?.[0]?.message?.content?.trim();
  if (!text) {
    throw Object.assign(new Error(`لم يُرجِع ${cfg.label} نصاً في هذه الاستجابة.`), {
      status: 502,
      code: 'EMPTY_RESPONSE',
    });
  }

  return { text, model: safeModel };
}

async function handleAnthropicChat(
  model: string,
  messages: ChatMessageInput[],
  systemInstruction: string
): Promise<{ text: string; model: string }> {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) {
    throw Object.assign(
      new Error('مزود Claude (Anthropic) غير مربوط بعد على الخادم. أضف ANTHROPIC_API_KEY في متغيرات البيئة (Secrets / .env) أو افتح التطبيق الرسمي مباشرة.'),
      { status: 503, code: 'PROVIDER_NOT_CONFIGURED', envVar: 'ANTHROPIC_API_KEY' }
    );
  }

  const allowedModels = new Set(['claude-3-5-sonnet-latest', 'claude-3-5-haiku-latest']);
  const safeModel = allowedModels.has(model) ? model : 'claude-3-5-haiku-latest';

  const upstream = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: safeModel,
      max_tokens: 2048,
      ...(systemInstruction ? { system: systemInstruction } : {}),
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    }),
  });

  const data = (await upstream.json().catch(() => null)) as {
    content?: Array<{ type?: string; text?: string }>;
    error?: { message?: string };
  } | null;

  if (!upstream.ok) {
    const errMsg = data?.error?.message || `فشل الاتصال بـ Claude (HTTP ${upstream.status}).`;
    throw Object.assign(new Error(errMsg), { status: upstream.status, code: 'UPSTREAM_ERROR' });
  }

  const text = data?.content
    ?.filter((block) => block.type === 'text' && typeof block.text === 'string')
    .map((block) => block.text)
    .join('')
    .trim();

  if (!text) {
    throw Object.assign(new Error('لم يُرجِع Claude نصاً في هذه الاستجابة.'), {
      status: 502,
      code: 'EMPTY_RESPONSE',
    });
  }

  return { text, model: safeModel };
}

async function createServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  const allowedMobileOrigins = new Set([
    'https://localhost',
    'capacitor://localhost',
    'http://localhost',
  ]);
  app.use('/api', (req: Request, res: Response, next) => {
    const origin = req.headers.origin;
    if (origin && allowedMobileOrigins.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }
    }
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/api/providers', (_req: Request, res: Response) => {
    res.json({
      providers: getProviderStatus(),
    });
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as ChatRequestBody;
      const provider: ProviderId =
        body.provider &&
        ['gemini', 'openai', 'anthropic', 'deepseek', 'groq', 'openrouter'].includes(body.provider)
          ? body.provider
          : 'gemini';

      const messages = sanitizeMessages(body.messages);
      if (!messages) {
        res.status(400).json({
          error: 'الرجاء إدخال رسالة صالحة وغير فارغة.',
          code: 'INVALID_MESSAGES',
        });
        return;
      }

      const systemInstruction =
        typeof body.systemInstruction === 'string'
          ? body.systemInstruction.trim().slice(0, 4000)
          : '';
      const model = typeof body.model === 'string' ? body.model.trim() : '';

      const start = Date.now();
      let result: { text: string; model: string };

      if (provider === 'gemini') {
        result = await handleGeminiChat(model, messages, systemInstruction, body.thinkingLevel);
      } else if (provider === 'anthropic') {
        result = await handleAnthropicChat(model, messages, systemInstruction);
      } else {
        result = await handleOpenAICompatibleChat(provider, model, messages, systemInstruction);
      }

      res.json({
        provider,
        model: result.model,
        text: result.text,
        durationMs: Date.now() - start,
      });
    } catch (error: unknown) {
      const err = error as {
        status?: number;
        code?: string;
        envVar?: string;
        message?: string;
      };
      const status = typeof err.status === 'number' && err.status >= 400 && err.status < 600 ? err.status : 500;
      res.status(status).json({
        error: err.message || 'حدث خطأ أثناء الاتصال بالنموذج. يرجى المحاولة مرة أخرى.',
        code: err.code || 'INTERNAL_ERROR',
        ...(err.envVar ? { envVar: err.envVar } : {}),
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Midad AI Hub server listening on http://localhost:${port}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
