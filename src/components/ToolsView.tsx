import React, { useState } from 'react';
import { ArrowLeft, Check, ChevronDown, Copy, Play } from 'lucide-react';
import { AI_MODELS, AI_TOOLS } from '../data/catalog';
import { sendChatRequest } from '../services/aiClient';
import type { ProviderStatusMap } from '../types';
import { formatDurationArabic, getModelById } from '../utils/hubLogic';
import { RichMessageText } from './RichMessageText';

interface ToolsViewProps {
  providerStatuses: ProviderStatusMap;
  onSaveToChat: (title: string, prompt: string, modelId: string, answer: string) => void;
}

export const ToolsView: React.FC<ToolsViewProps> = ({
  providerStatuses,
  onSaveToChat,
}) => {
  const [activeToolId, setActiveToolId] = useState(AI_TOOLS[0].id);
  const [selectedModelId, setSelectedModelId] = useState('gemini-helium');
  const [selectedOptionId, setSelectedOptionId] = useState(
    AI_TOOLS[0].options?.[0]?.id || ''
  );
  const [inputText, setInputText] = useState('');
  const [resultText, setResultText] = useState('');
  const [durationMs, setDurationMs] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const activeTool = AI_TOOLS.find((t) => t.id === activeToolId) || AI_TOOLS[0];
  const activeModel = getModelById(selectedModelId);

  const handleSelectTool = (toolId: string) => {
    const next = AI_TOOLS.find((t) => t.id === toolId) || AI_TOOLS[0];
    setActiveToolId(toolId);
    setSelectedOptionId(next.options?.[0]?.id || '');
    setErrorMsg('');
    setResultText('');
  };

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputText.trim();
    if (!cleaned || isLoading) return;

    setIsLoading(true);
    setErrorMsg('');
    setResultText('');

    try {
      const prompt = activeTool.buildPrompt(cleaned, selectedOptionId);
      const res = await sendChatRequest({
        provider: activeModel.provider,
        model: activeModel.id,
        messages: [{ role: 'user', content: prompt }],
        systemInstruction: activeTool.systemInstruction,
        thinkingLevel: activeModel.id === 'gemini-helium' ? 'low' : 'minimal',
      });
      setResultText(res.text);
      setDurationMs(res.durationMs);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'تعذر تنفيذ الأداة حالياً. حاول مجدداً.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(resultText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto px-4 py-6 md:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            أدوات الذكاء الاصطناعي
          </h1>
          <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-400">
            قوالب جاهزة للتلخيص والترجمة والبرمجة والكتابة والتخطيط — تعمل مباشرة عبر النماذج المتصلة.
          </p>
        </div>

        {/* Tool selector tabs */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {AI_TOOLS.map((tool) => {
            const isActive = tool.id === activeTool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => handleSelectTool(tool.id)}
                className={`flex flex-col items-start rounded-xl border p-3.5 text-right transition-colors cursor-pointer ${
                  isActive
                    ? 'border-[#0F766E] bg-[#0F766E]/5 dark:border-[#14B8A6] dark:bg-[#14B8A6]/10'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <span
                  className={`text-sm font-semibold ${
                    isActive
                      ? 'text-[#0F766E] dark:text-[#5EEAD4]'
                      : 'text-slate-900 dark:text-white'
                  }`}
                >
                  {tool.title}
                </span>
                <span className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400 line-clamp-2">
                  {tool.description}
                </span>
              </button>
            );
          })}
        </div>

        {/* Workspace */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 items-stretch">
          <form
            onSubmit={handleRun}
            className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {activeTool.title}
              </h2>
              <button
                type="button"
                onClick={() => setInputText(activeTool.sampleInput)}
                className="text-xs font-medium text-[#0F766E] dark:text-[#5EEAD4] hover:underline cursor-pointer"
              >
                تعبئة نص تجريبي
              </button>
            </div>

            {activeTool.options && activeTool.options.length > 0 && (
              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 p-1 w-fit">
                {activeTool.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedOptionId(opt.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      selectedOptionId === opt.id
                        ? 'bg-white dark:bg-slate-950 text-[#0F766E] dark:text-[#5EEAD4] shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            <div className="flex-1">
              <label
                htmlFor="tool-input"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
              >
                {activeTool.inputLabel}
              </label>
              <textarea
                id="tool-input"
                rows={7}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={activeTool.placeholder}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-[#F7F8FA] dark:bg-slate-950 p-3 text-sm leading-6 text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="relative">
                <select
                  aria-label="النموذج المستخدم للأداة"
                  value={selectedModelId}
                  onChange={(e) => setSelectedModelId(e.target.value)}
                  className="h-10 appearance-none rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pr-3 pl-8 text-xs font-medium text-slate-800 dark:text-slate-100 focus:border-[#0F766E] focus:outline-none"
                >
                  {AI_MODELS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.shortLabel}
                      {providerStatuses[m.provider] ? ' — متصل' : ' — خارجي'}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              </div>

              <button
                type="submit"
                disabled={!inputText.trim() || isLoading}
                className="inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0D655E] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="h-4 w-4" />
                <span>{isLoading ? 'جارٍ التنفيذ…' : 'تنفيذ الأداة'}</span>
              </button>
            </div>
          </form>

          {/* Output Panel */}
          <section className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] p-5">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                النتيجة
              </span>
              {durationMs > 0 && resultText && (
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {formatDurationArabic(durationMs)}
                </span>
              )}
            </div>

            <div className="flex-1 py-4 min-h-[240px]">
              {isLoading ? (
                <div className="space-y-2.5" role="status">
                  <div className="h-3 w-5/6 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                  <div className="h-3 w-3/4 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                  <div className="h-3 w-2/3 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                </div>
              ) : errorMsg ? (
                <p className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 p-4 text-sm leading-6 text-amber-900 dark:text-amber-200">
                  {errorMsg}
                </p>
              ) : resultText ? (
                <RichMessageText text={resultText} />
              ) : (
                <p className="text-sm leading-7 text-slate-500 dark:text-slate-400">
                  أدخل النص في الجهة اليمنى ثم اضغط على «تنفيذ الأداة» لعرض النتيجة هنا. يمكنك أيضاً حفظ النتيجة مباشرة داخل محادثة جديدة.
                </p>
              )}
            </div>

            {resultText && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      <span>تم النسخ</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>نسخ النتيجة</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onSaveToChat(
                      activeTool.title,
                      activeTool.buildPrompt(inputText.trim(), selectedOptionId),
                      activeModel.id,
                      resultText
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] dark:text-[#5EEAD4] hover:underline cursor-pointer"
                >
                  <span>فتح في محادثة جديدة</span>
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
