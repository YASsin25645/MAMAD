import { ALLOWED_EXTERNAL_HOSTS, AI_MODELS } from '../data/catalog';
import type {
  APKConfigInput,
  ChatMessage,
  ConnectedAppItem,
  Conversation,
  ThinkingLevel,
} from '../types';

export function createId(prefix = 'id'): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `${prefix}_${Date.now()}_${rand}`;
}

export function isSafeExternalUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    return ALLOWED_EXTERNAL_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function buildAppHandoffUrl(app: ConnectedAppItem, prompt?: string): string {
  if (!isSafeExternalUrl(app.baseUrl)) {
    return '#';
  }
  const trimmed = prompt?.trim();
  if (!trimmed || !app.queryParam) {
    return app.baseUrl;
  }
  try {
    const url = new URL(app.baseUrl);
    url.searchParams.set(app.queryParam, trimmed.slice(0, 1500));
    const finalStr = url.toString();
    return isSafeExternalUrl(finalStr) ? finalStr : app.baseUrl;
  } catch {
    return app.baseUrl;
  }
}

export function createNewConversation(
  modelId = 'gemini-helium',
  personaId = 'general',
  thinkingLevel: ThinkingLevel = 'low'
): Conversation {
  const now = Date.now();
  return {
    id: createId('conv'),
    title: 'محادثة جديدة',
    modelId,
    personaId,
    thinkingLevel,
    pinned: false,
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function deriveConversationTitle(text: string): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'محادثة جديدة';
  if (cleaned.length <= 42) return cleaned;
  return `${cleaned.slice(0, 42).trim()}…`;
}

export function appendMessageToConversation(
  conv: Conversation,
  message: ChatMessage
): Conversation {
  const nextMessages = [...conv.messages, message];
  const isFirstUser =
    message.role === 'user' &&
    conv.messages.every((m) => m.role !== 'user') &&
    conv.title === 'محادثة جديدة';

  return {
    ...conv,
    title: isFirstUser ? deriveConversationTitle(message.content) : conv.title,
    messages: nextMessages,
    updatedAt: message.createdAt,
  };
}

export function sortAndFilterConversations(
  conversations: Conversation[],
  query: string
): Conversation[] {
  const q = query.trim().toLowerCase();
  const filtered = q
    ? conversations.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.messages.some((m) => m.content.toLowerCase().includes(q))
      )
    : conversations;

  return [...filtered].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.updatedAt - a.updatedAt;
  });
}

export function exportConversationMarkdown(conv: Conversation): string {
  const header = `# ${conv.title}\n\n- عدد الرسائل: ${conv.messages.length}\n- النموذج: ${conv.modelId}\n\n---\n\n`;
  const body = conv.messages
    .map((m) => {
      const speaker = m.role === 'user' ? 'أنت' : m.modelLabel || 'المساعد';
      return `### ${speaker}\n\n${m.content}\n`;
    })
    .join('\n---\n\n');
  return header + body;
}

export function getModelById(modelId: string) {
  return AI_MODELS.find((m) => m.id === modelId) || AI_MODELS[0];
}

export function sanitizeAndroidPackageId(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9.]/g, '')
    .replace(/\.{2,}/g, '.')
    .replace(/^\.+|\.+$/g, '');

  const parts = cleaned
    .split('.')
    .map((p) => p.replace(/^[0-9]+/, ''))
    .filter(Boolean);

  if (parts.length < 2) {
    return 'com.midad.aihub';
  }
  return parts.join('.');
}

export function sanitizeAppName(raw: string): string {
  const trimmed = raw.replace(/['"`\\]/g, '').trim();
  return trimmed.slice(0, 40) || 'مداد';
}

export function sanitizeServerUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    return parsed.origin;
  } catch {
    return '';
  }
}

export function generateCapacitorConfig(input: APKConfigInput): string {
  const appId = sanitizeAndroidPackageId(input.appId);
  const appName = sanitizeAppName(input.appName);
  const serverUrl = sanitizeServerUrl(input.serverUrl);
  const bg = /^#[0-9a-fA-F]{6}$/.test(input.backgroundColor.trim())
    ? input.backgroundColor.trim()
    : '#0F766E';

  const serverBlock = serverUrl
    ? `  server: {\n    androidScheme: 'https',\n    url: '${serverUrl}',\n  },`
    : `  server: {\n    androidScheme: 'https',\n    // لربط التطبيق بخادمك المستضاف مباشرة، أزل التعليق وأضف الرابط:\n    // url: 'https://your-deployed-app-url.example.com',\n  },`;

  return `interface LocalCapacitorConfig {
  appId: string;
  appName: string;
  webDir: string;
  server?: {
    androidScheme?: 'https' | 'http';
    url?: string;
  };
  android?: {
    allowMixedContent?: boolean;
    backgroundColor?: string;
  };
}

const config: LocalCapacitorConfig = {
  appId: '${appId}',
  appName: '${appName}',
  webDir: 'dist',
${serverBlock}
  android: {
    allowMixedContent: false,
    backgroundColor: '${bg}',
  },
};

export default config;
`;
}

export function generateGitHubApkWorkflow(input: APKConfigInput): string {
  const appId = sanitizeAndroidPackageId(input.appId);
  const safeArtifactName = appId.replace(/[^a-z0-9-]/gi, '-') + '-debug-apk';
  const serverUrl = sanitizeServerUrl(input.serverUrl);
  const apiUrlExpr = serverUrl ? `'${serverUrl}'` : '${{ vars.VITE_API_BASE_URL }}';

  return `name: Build Android APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

permissions:
  contents: read

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js 22
        uses: actions/setup-node@v4
        with:
          node-version: '22'

      - name: Setup Java 21
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '21'

      - name: Setup Android SDK
        uses: android-actions/setup-android@v3

      - name: Install dependencies
        run: npm install

      - name: Install Capacitor packages
        run: npm install @capacitor/core @capacitor/cli @capacitor/android

      - name: Build web app
        env:
          VITE_API_BASE_URL: ${apiUrlExpr}
        run: npm run build

      - name: Add Android platform (if missing) and sync
        run: |
          if [ ! -d "android" ]; then
            npx cap add android
          fi
          npx cap sync android

      - name: Make Gradle wrapper executable
        run: chmod +x android/gradlew

      - name: Build Debug APK
        working-directory: android
        run: ./gradlew assembleDebug

      - name: Upload APK artifact
        uses: actions/upload-artifact@v4
        with:
          name: ${safeArtifactName}
          path: android/app/build/outputs/apk/debug/app-debug.apk
          retention-days: 30
`;
}

export function formatDurationArabic(ms?: number): string {
  if (!ms || ms <= 0) return '';
  if (ms < 1000) return `${ms} مللي ثانية`;
  return `${(ms / 1000).toFixed(1)} ثانية`;
}

export function formatTimeArabic(ts: number): string {
  try {
    return new Intl.DateTimeFormat('ar', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  } catch {
    return '';
  }
}
