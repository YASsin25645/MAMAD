import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Smartphone } from 'lucide-react';
import {
  generateCapacitorConfig,
  generateGitHubApkWorkflow,
  sanitizeAndroidPackageId,
  sanitizeAppName,
} from '../utils/hubLogic';
import { PWAInstallButton } from './PWAInstallButton';

function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const GUIDE_STEPS = [
  {
    number: '01',
    title: 'تصدير المشروع إلى GitHub',
    detail:
      'انقل التطبيق إلى مستودع GitHub خاص بك. تم تجهيز ملفي capacitor.config.ts و .github/workflows/build-apk.yml داخل المشروع مسبقاً.',
  },
  {
    number: '02',
    title: 'إضافة رابط الخادم في GitHub Variables',
    detail:
      'إذا كنت تنشر التطبيق، افتح Settings ← Secrets and variables ← Actions ← Variables وأضف متغيراً باسم VITE_API_BASE_URL يساوي رابط خادمك حتى تعمل الدردشة داخل APK.',
  },
  {
    number: '03',
    title: 'تشغيل بناء APK تلقائياً',
    detail:
      'افتح تبويب Actions في مستودعك، اختر Build Android APK واضغط Run workflow. سيقوم GitHub ببناء ملف app-debug.apk تلقائياً خلال دقائق.',
  },
  {
    number: '04',
    title: 'تحميل الملف والتثبيت على هاتف أندرويد',
    detail:
      'بعد اكتمال البناء، انزل إلى قسم Artifacts وحمّل ملف APK، ثم انقله لهاتفك وثبّته مع السماح بالتثبيت من هذا المصدر عند الطلب.',
  },
];

export const ApkSetupView: React.FC = () => {
  const [appName, setAppName] = useState('مداد');
  const [appId, setAppId] = useState('com.midad.aihub');
  const [serverUrl, setServerUrl] = useState('');
  const [activeFile, setActiveFile] = useState<'capacitor' | 'workflow'>('workflow');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const sanitizedId = useMemo(() => sanitizeAndroidPackageId(appId), [appId]);
  const sanitizedName = useMemo(() => sanitizeAppName(appName), [appName]);

  const capacitorCode = useMemo(
    () =>
      generateCapacitorConfig({
        appName,
        appId,
        serverUrl,
        backgroundColor: '#0F766E',
      }),
    [appName, appId, serverUrl]
  );

  const workflowCode = useMemo(
    () =>
      generateGitHubApkWorkflow({
        appName,
        appId,
        serverUrl,
        backgroundColor: '#0F766E',
      }),
    [appName, appId, serverUrl]
  );

  const displayedCode = activeFile === 'workflow' ? workflowCode : capacitorCode;
  const displayedFilename =
    activeFile === 'workflow' ? 'build-apk.yml' : 'capacitor.config.ts';

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      setCopiedKey(null);
    }
  };

  const handleDownloadGuide = () => {
    const md = `# دليل بناء APK لتطبيق ${sanitizedName}\n\n- معرف الحزمة (Package ID): ${sanitizedId}\n\n${GUIDE_STEPS.map((s) => `## ${s.number}. ${s.title}\n${s.detail}\n`).join('\n')}`;
    downloadTextFile('APK_GITHUB_GUIDE_AR.md', md, 'text/markdown;charset=utf-8');
  };

  return (
    <div className="h-full overflow-y-auto px-4 py-6 md:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              تجهيز وتثبيت APK عبر GitHub
            </h1>
            <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-400">
              ملفات Capacitor وGitHub Actions مدمجة بالفعل في هذا المشروع لتحويله إلى ملف أندرويد APK جاهز للتثبيت على هاتفك.
            </p>
          </div>
          <PWAInstallButton variant="prominent" />
        </div>

        {/* Customizer + Steps */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-5 items-stretch">
          <section className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] p-5 space-y-4">
            <div className="flex items-center gap-2.5 text-slate-900 dark:text-white">
              <Smartphone className="h-5 w-5 text-[#0F766E] dark:text-[#5EEAD4]" />
              <h2 className="text-base font-bold">إعدادات حزمة أندرويد</h2>
            </div>

            <div>
              <label
                htmlFor="apk-app-name"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                اسم التطبيق على الهاتف
              </label>
              <input
                id="apk-app-name"
                type="text"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F7F8FA] dark:bg-slate-950 px-3 text-sm text-slate-900 dark:text-white focus:border-[#0F766E] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="apk-package-id"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                معرّف الحزمة (Package ID)
              </label>
              <input
                id="apk-package-id"
                type="text"
                dir="ltr"
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F7F8FA] dark:bg-slate-950 px-3 text-sm font-mono text-slate-900 dark:text-white focus:border-[#0F766E] focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                المعرّف المعتمد: <span dir="ltr" className="font-mono">{sanitizedId}</span>
              </p>
            </div>

            <div>
              <label
                htmlFor="apk-server-url"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5"
              >
                رابط الخادم المستضاف (اختياري)
              </label>
              <input
                id="apk-server-url"
                type="url"
                dir="ltr"
                value={serverUrl}
                onChange={(e) => setServerUrl(e.target.value)}
                placeholder="https://your-app.run.app"
                className="h-10 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F7F8FA] dark:bg-slate-950 px-3 text-sm font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none"
              />
            </div>

            <div className="pt-2 space-y-2">
              <button
                type="button"
                onClick={() =>
                  downloadTextFile('capacitor.config.ts', capacitorCode)
                }
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F766E] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0D655E] transition-colors cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>تحميل capacitor.config.ts</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadTextFile('build-apk.yml', workflowCode, 'text/yaml;charset=utf-8')
                }
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>تحميل build-apk.yml</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadGuide}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-medium text-[#0F766E] dark:text-[#5EEAD4] hover:bg-[#0F766E]/5 transition-colors cursor-pointer"
              >
                <span>تحميل الدليل العربي (Markdown)</span>
              </button>
            </div>
          </section>

          <section className="lg:col-span-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] p-5 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              خطوات التحويل والتثبيت على هاتفك
            </h2>
            <ol className="divide-y divide-slate-100 dark:divide-slate-800">
              {GUIDE_STEPS.map((step) => (
                <li key={step.number} className="py-3.5 first:pt-1 last:pb-1 flex items-start gap-3.5">
                  <span className="text-sm font-mono font-semibold text-[#0F766E] dark:text-[#5EEAD4] tabular-nums shrink-0 mt-0.5">
                    {step.number}.
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-xs leading-6 text-slate-600 dark:text-slate-400">
                      {step.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Live Config Preview */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-950 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3">
            <div className="flex items-center gap-1 rounded-lg bg-slate-900 p-1">
              <button
                type="button"
                dir="ltr"
                onClick={() => setActiveFile('workflow')}
                className={`rounded-md px-3 py-1.5 text-xs font-mono font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeFile === 'workflow'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                .github/workflows/build-apk.yml
              </button>
              <button
                type="button"
                dir="ltr"
                onClick={() => setActiveFile('capacitor')}
                className={`rounded-md px-3 py-1.5 text-xs font-mono font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeFile === 'capacitor'
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                capacitor.config.ts
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleCopy(activeFile, displayedCode)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {copiedKey === activeFile ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>تم النسخ</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>نسخ {displayedFilename}</span>
                </>
              )}
            </button>
          </div>
          <pre
            dir="ltr"
            className="max-h-[400px] overflow-auto p-4 text-[13px] leading-6 font-mono text-slate-100"
          >
            <code data-testid="apk-config-preview">{displayedCode}</code>
          </pre>
        </section>
      </div>
    </div>
  );
};
