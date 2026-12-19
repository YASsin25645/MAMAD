import React, { useState } from 'react';
import { ArrowLeft, Check, ChevronDown, Copy, ExternalLink, Send } from 'lucide-react';
import { AI_MODELS } from '../data/catalog';
import { sendChatRequest } from '../services/aiClient';
import type { ProviderStatusMap } from '../types';
import { formatDurationArabic, getModelById } from '../utils/hubLogic';
import { AppGlyph } from './BrandMark';
import { RichMessageText } from './RichMessageText';

interface CompareSlot {
  id: string;
  modelId: string;
  status: 'idle' | 'loading' | 'done' | 'error';
  text: string;
  error?: string;
  durationMs?: number;
}

interface CompareViewProps {
  providerStatuses: ProviderStatusMap;
  onContinueInChat: (prompt: string, modelId: string, answer: string) => void;
}

export const CompareView: React.FC<CompareViewProps> = ({
  providerStatuses,
  onContinueInChat,
}) => {
  const [prompt, setPrompt] = useState('');
  const [submittedPrompt, setSubmittedPrompt] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [slots, setSlots] = useState<CompareSlot[]>([
    { id: 'slot-1', modelId: 'gemini-helium', status: 'idle', text: '' },
    { id: 'slot-2', modelId: 'gemini-3.5-flash-lite', status: 'idle', text: '' },
  ]);

  const isRunning = slots.some((s) => s.status === 'loading');

  const updateSlotModel = (slotId: string, modelId: string) => {
    setSlots((prev) =>
      prev.map((s) => (s.id === slotId ? { ...s, modelId } : s))
    );
  };

  const handleRunCompare = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = prompt.trim();
    if (!cleaned || isRunning) return;

    setSubmittedPrompt(cleaned);
    setSlots((prev) =>
      prev.map((s) => ({
        ...s,
        status: 'loading',
        text: '',
        error: undefined,
        durationMs: undefined,
      }))
    );

    await Promise.allSettled(
      slots.map(async (slot) => {
        const model = getModelById(slot.modelId);
        try {
          const res = await sendChatRequest({
            provider: model.provider,
            model: model.id,
            messages: [{ role: 'user', content: cleaned }],
            systemInstruction:
              slot.id === 'slot-1'
                ? 'قدّم إجابة تحليلية منظمة ومفيدة باللغة العربية.'
                : 'قدّم إجابة مركّزة ومباشرة ومختصرة باللغة العربية.',
            thinkingLevel: model.id === 'gemini-helium' ? 'low' : 'minimal',
          });
          setSlots((prev) =>
            prev.map((s) =>
              s.id === slot.id
                ? {
                    ...s,
                    status: 'done',
                    text: res.text,
                    durationMs: res.durationMs,
                  }
                : s
            )
          );
        } catch (err: unknown) {
          const message =
            err instanceof Error ? err.message : 'تعذر إكمال المقارنة لهذا النموذج.';
          setSlots((prev) =>
            prev.map((s) =>
              s.id === slot.id
                ? { ...s, status: 'error', error: message }
                : s
            )
          );
        }
      })
    );
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className="h-full overflow-y-auto px-4 py-6 md:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            مقارنة النماذج جنباً إلى جنب
          </h1>
          <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-400">
            أرسل سؤالاً واحداً إلى نموذجين في الوقت نفسه وقارن جودة الإجابة وسرعة الاستجابة مباشرة.
          </p>
        </div>

        <form
          onSubmit={handleRunCompare}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] p-4 md:p-5 space-y-4"
        >
          <div>
            <label
              htmlFor="compare-prompt"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-2"
            >
              السؤال المشترك للمقارنة
            </label>
            <textarea
              id="compare-prompt"
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="مثال: اقترح هيكل مجلدات مثالي لتطبيق أندرويد مبني بـ React وCapacitor مع شرح مختصر لكل مجلد."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F8FA] dark:bg-slate-950 p-3 text-sm leading-6 text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() =>
                setPrompt('ما أفضل طريقة لتوزيع تطبيق ويب على هواتف أندرويد: APK أم PWA؟ أجب بمقارنة عملية واضحة.')
              }
              className="text-xs font-medium text-[#0F766E] dark:text-[#5EEAD4] hover:underline cursor-pointer"
            >
              استخدم مثالاً جاهزاً
            </button>
            <button
              type="submit"
              disabled={!prompt.trim() || isRunning}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0D655E] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
            >
              <Send className="h-4 w-4" />
              <span>{isRunning ? 'جارٍ المقارنة…' : 'مقارنة الآن'}</span>
            </button>
          </div>
        </form>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 items-stretch">
          {slots.map((slot, index) => {
            const model = getModelById(slot.modelId);
            const isConfigured = providerStatuses[model.provider];

            return (
              <section
                key={slot.id}
                className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] overflow-hidden"
                data-testid={`compare-col-${index + 1}`}
              >
                <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-4 py-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[#0F766E] dark:text-[#5EEAD4]">
                      <AppGlyph id={model.provider} className="h-4 w-4" />
                    </span>
                    <label htmlFor={`compare-select-${slot.id}`} className="sr-only">
                      اختيار النموذج رقم {index + 1}
                    </label>
                    <div className="relative">
                      <select
                        id={`compare-select-${slot.id}`}
                        value={slot.modelId}
                        onChange={(e) => updateSlotModel(slot.id, e.target.value)}
                        className="appearance-none rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pr-2.5 pl-7 py-1.5 text-xs font-medium text-slate-900 dark:text-white focus:border-[#0F766E] focus:outline-none"
                      >
                        {AI_MODELS.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.shortLabel}
                            {providerStatuses[m.provider] ? ' — متصل' : ' — خارجي'}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    </div>
                  </div>

                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                    {slot.durationMs
                      ? formatDurationArabic(slot.durationMs)
                      : isConfigured
                      ? 'جاهز'
                      : 'ربط خارجي'}
                  </span>
                </div>

                <div className="flex-1 p-4 md:p-5 min-h-[220px]">
                  {slot.status === 'idle' && (
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-7">
                      {model.description}
                    </p>
                  )}

                  {slot.status === 'loading' && (
                    <div className="space-y-2.5" role="status">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        جارٍ انتظار رد {model.shortLabel}…
                      </p>
                      <div className="h-3 w-11/12 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                      <div className="h-3 w-4/5 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                      <div className="h-3 w-2/3 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                    </div>
                  )}

                  {slot.status === 'error' && (
                    <div className="space-y-3 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 p-4">
                      <p className="text-sm leading-6 text-amber-900 dark:text-amber-200">
                        {slot.error}
                      </p>
                      <a
                        href={model.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F766E] dark:text-[#5EEAD4] hover:underline"
                      >
                        <span>فتح {model.providerLabel} الرسمي</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}

                  {slot.status === 'done' && <RichMessageText text={slot.text} />}
                </div>

                {slot.status === 'done' && (
                  <div className="flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() => handleCopy(slot.id, slot.text)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                    >
                      {copiedId === slot.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          <span>تم النسخ</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>نسخ الإجابة</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onContinueInChat(submittedPrompt || prompt, model.id, slot.text)
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] dark:text-[#5EEAD4] hover:underline cursor-pointer"
                    >
                      <span>إكمال في المحادثة</span>
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
};
