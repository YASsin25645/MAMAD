import test from 'node:test';
import assert from 'node:assert/strict';
import {
  appendMessageToConversation,
  buildAppHandoffUrl,
  createNewConversation,
  deriveConversationTitle,
  exportConversationMarkdown,
  generateCapacitorConfig,
  generateGitHubApkWorkflow,
  isSafeExternalUrl,
  sanitizeAndroidPackageId,
  sortAndFilterConversations,
} from './hubLogic';
import { CONNECTED_APPS } from '../data/catalog';

test('isSafeExternalUrl allows allowlisted HTTPS AI app URLs and blocks unsafe schemes', () => {
  assert.equal(isSafeExternalUrl('https://chatgpt.com/'), true);
  assert.equal(isSafeExternalUrl('https://gemini.google.com/app'), true);
  assert.equal(isSafeExternalUrl('https://claude.ai/new'), true);
  assert.equal(isSafeExternalUrl('javascript:alert(1)'), false);
  assert.equal(isSafeExternalUrl('http://chatgpt.com/'), false);
  assert.equal(isSafeExternalUrl('https://evil.example.com/'), false);
  assert.equal(isSafeExternalUrl('data:text/html,<h1>x</h1>'), false);
});

test('buildAppHandoffUrl attaches encoded prompt for query-enabled apps', () => {
  const chatgpt = CONNECTED_APPS.find((a) => a.id === 'chatgpt')!;
  const gemini = CONNECTED_APPS.find((a) => a.id === 'gemini')!;
  const urlWithPrompt = buildAppHandoffUrl(chatgpt, 'مرحبا بالعالم');
  assert.ok(urlWithPrompt.startsWith('https://chatgpt.com/?q='));
  assert.equal(new URL(urlWithPrompt).searchParams.get('q'), 'مرحبا بالعالم');
  assert.equal(buildAppHandoffUrl(gemini, 'test'), 'https://gemini.google.com/app');
});

test('conversation helpers create, auto-title, sort pinned first, and filter', () => {
  const c1 = createNewConversation('gemini-helium', 'general', 'low');
  const updated = appendMessageToConversation(c1, {
    id: 'm1',
    role: 'user',
    content: 'كيف أقوم بتحويل تطبيقي إلى APK عبر GitHub Actions خطوة بخطوة؟',
    createdAt: 1000,
  });
  assert.ok(updated.title.startsWith('كيف أقوم بتحويل تطبيقي'));
  assert.equal(deriveConversationTitle(''), 'محادثة جديدة');

  const c2 = {
    ...createNewConversation('gemini-helium', 'developer', 'low'),
    title: 'مثبتة',
    pinned: true,
    updatedAt: 500,
  };
  const sorted = sortAndFilterConversations([updated, c2], '');
  assert.equal(sorted[0].id, c2.id);

  const filtered = sortAndFilterConversations([updated, c2], 'APK');
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, updated.id);
});

test('exportConversationMarkdown renders readable Arabic markdown', () => {
  const c = appendMessageToConversation(
    createNewConversation('gemini-helium'),
    { id: 'm1', role: 'user', content: 'اختبار التصدير', createdAt: 100 }
  );
  const md = exportConversationMarkdown(c);
  assert.ok(md.includes('### أنت'));
  assert.ok(md.includes('اختبار التصدير'));
});

test('APK generator sanitizes package IDs and emits valid config and workflow', () => {
  assert.equal(sanitizeAndroidPackageId('Com.My App@123..Hub!'), 'com.myapp123.hub');
  assert.equal(sanitizeAndroidPackageId('invalid'), 'com.midad.aihub');

  const cap = generateCapacitorConfig({
    appName: 'تطبيقي "الذكي"',
    appId: 'com.yassin.aihub',
    serverUrl: 'https://midad-server.run.app/api',
    backgroundColor: '#0F766E',
  });
  assert.ok(cap.includes("appId: 'com.yassin.aihub'"));
  assert.ok(cap.includes("url: 'https://midad-server.run.app'"));
  assert.ok(!cap.includes('"الذكي"'));

  const yml = generateGitHubApkWorkflow({
    appName: 'مداد',
    appId: 'com.yassin.aihub',
    serverUrl: 'https://midad-server.run.app',
    backgroundColor: '#0F766E',
  });
  assert.ok(yml.includes('com-yassin-aihub-debug-apk'));
  assert.ok(yml.includes('./gradlew assembleDebug'));
  assert.ok(yml.includes("VITE_API_BASE_URL: 'https://midad-server.run.app'"));
});
