import React, { useState } from 'react';
import { Check, ExternalLink, Pin, RefreshCw } from 'lucide-react';
import { CONNECTED_APPS } from '../data/catalog';
import type { ProviderStatusMap } from '../types';
import { buildAppHandoffUrl } from '../utils/hubLogic';
import { AppGlyph } from './BrandMark';

interface ConnectedAppsViewProps {
  providerStatuses: ProviderStatusMap;
  pinnedAppIds: string[];
  onTogglePinApp: (appId: string) => void;
  onRefreshStatuses: () => void;
  isRefreshing: boolean;
}

export const ConnectedAppsView: React.FC<ConnectedAppsViewProps> = ({
  providerStatuses,
  pinnedAppIds,
  onTogglePinApp,
  onRefreshStatuses,
  isRefreshing,
}) => {
  const [sharedPrompt, setSharedPrompt] = useState('');

  return (
    <div className="h-full overflow-y-auto px-4 py-6 md:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              التطبيقات المرتبطة
            </h1>
            <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-400">
              اربط محادثاتك مع Gemini وChatGPT وClaude وDeepSeek وPerplexity وCopilot — سواء داخل التطبيق عبر الخادم أو بفتح التطبيق الرسمي مباشرة.
            </p>
          </div>
          <button
            type="button"
            onClick={onRefreshStatuses}
            disabled={isRefreshing}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>تحديث الحالة</span>
          </button>
        </div>

        {/* Shared prompt launcher */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] p-4 md:p-5">
          <label
            htmlFor="shared-app-prompt"
            className="block text-sm font-semibold text-slate-900 dark:text-white"
          >
            إرسال سؤال موحّد إلى التطبيقات الخارجية
          </label>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            اكتب سؤالك هنا ليُمرَّر تلقائياً إلى الروابط المباشرة للتطبيقات التي تدعم ذلك مثل ChatGPT وClaude وPerplexity.
          </p>
          <input
            id="shared-app-prompt"
            type="text"
            value={sharedPrompt}
            onChange={(e) => setSharedPrompt(e.target.value)}
            placeholder="مثال: اقترح 5 أفكار لتطبيقات إنتاجية عربية"
            className="mt-3 h-11 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F8FA] dark:bg-slate-950 px-3.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none"
          />
        </section>

        {/* Apps Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CONNECTED_APPS.map((app) => {
            const isPinned = pinnedAppIds.includes(app.id);
            const serverConnected = app.apiProviderId
              ? providerStatuses[app.apiProviderId]
              : false;
            const launchUrl = buildAppHandoffUrl(app, sharedPrompt);

            return (
              <article
                key={app.id}
                className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white"
                      style={{ backgroundColor: app.accentColor }}
                    >
                      <AppGlyph id={app.id} className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-slate-900 dark:text-white truncate">
                        {app.name}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {app.vendor} · {app.category}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onTogglePinApp(app.id)}
                    aria-pressed={isPinned}
                    aria-label={
                      isPinned
                        ? `إزالة ${app.name} من شريط الدردشة السريع`
                        : `تثبيت ${app.name} في شريط الدردشة السريع`
                    }
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                      isPinned
                        ? 'border-[#0F766E]/40 bg-[#0F766E]/10 text-[#0F766E] dark:border-[#14B8A6]/40 dark:bg-[#14B8A6]/15 dark:text-[#5EEAD4]'
                        : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                  >
                    <Pin className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-3.5 flex-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {app.description}
                </p>

                <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500 dark:text-slate-400">
                      {app.apiProviderId ? (
                        serverConnected ? (
                          <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400">
                            <Check className="h-3.5 w-3.5" />
                            <span>متصل عبر الخادم</span>
                          </span>
                        ) : (
                          <span>
                            متاح كرابط رسمي · أو أضف{' '}
                            <code dir="ltr" className="font-mono text-slate-700 dark:text-slate-300">
                              {app.envVar}
                            </code>
                          </span>
                        )
                      ) : (
                        <span>ربط مباشر عبر التطبيق الرسمي</span>
                      )}
                    </span>
                  </div>

                  <a
                    href={launchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:border-[#0F766E] hover:text-[#0F766E] dark:hover:border-[#14B8A6] dark:hover:text-[#5EEAD4] transition-colors"
                  >
                    <span>
                      {sharedPrompt.trim() && app.queryParam
                        ? `إرسال السؤال إلى ${app.name}`
                        : `فتح ${app.name}`}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {/* Clear Server-Side Note */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111720]/60 p-5 text-sm leading-7 text-slate-600 dark:text-slate-300">
          <h3 className="font-bold text-slate-900 dark:text-white mb-1">
            حول ربط الحسابات والمفاتيح بأمان
          </h3>
          <p>
            يعمل <strong className="text-slate-900 dark:text-white">Google Gemini</strong> مباشرة داخل الدردشة والأدوات بمجرد توفره في إعدادات الخادم. ولربط <strong className="text-slate-900 dark:text-white">ChatGPT</strong> أو <strong className="text-slate-900 dark:text-white">Claude</strong> أو <strong className="text-slate-900 dark:text-white">DeepSeek</strong> داخل التطبيق نفسه، تتم إضافة متغيرات البيئة على الخادم فقط (<code dir="ltr" className="font-mono text-xs">OPENAI_API_KEY</code>، <code dir="ltr" className="font-mono text-xs">ANTHROPIC_API_KEY</code>، <code dir="ltr" className="font-mono text-xs">DEEPSEEK_API_KEY</code>) دون تخزين أي مفتاح داخل المتصفح أو ملف APK.
          </p>
        </section>
      </div>
    </div>
  );
};
