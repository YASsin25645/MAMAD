import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Check,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  RefreshCw,
  Square,
  Trash2,
} from 'lucide-react';
import { AI_MODELS, CONNECTED_APPS, PERSONA_PRESETS, QUICK_STARTERS } from '../data/catalog';
import type {
  ConnectedAppItem,
  Conversation,
  ProviderStatusMap,
  ThinkingLevel,
} from '../types';
import {
  buildAppHandoffUrl,
  formatDurationArabic,
  formatTimeArabic,
  getModelById,
} from '../utils/hubLogic';
import { AppGlyph } from './BrandMark';
import { RichMessageText } from './RichMessageText';

interface ChatViewProps {
  conversation: Conversation;
  providerStatuses: ProviderStatusMap;
  pinnedAppIds: string[];
  isSending: boolean;
  onSendMessage: (prompt: string) => void;
  onStopGenerating: () => void;
  onRegenerateLast: () => void;
  onChangeModel: (modelId: string) => void;
  onChangePersona: (personaId: string) => void;
  onChangeThinking: (level: ThinkingLevel) => void;
  onExportMarkdown: () => void;
  onDeleteConversation: () => void;
}

const THINKING_OPTIONS: Array<{ id: ThinkingLevel; label: string }> = [
  { id: 'minimal', label: 'فوري' },
  { id: 'low', label: 'سريع' },
  { id: 'medium', label: 'متوازن' },
  { id: 'high', label: 'عميق' },
];

export const ChatView: React.FC<ChatViewProps> = ({
  conversation,
  providerStatuses,
  pinnedAppIds,
  isSending,
  onSendMessage,
  onStopGenerating,
  onRegenerateLast,
  onChangeModel,
  onChangePersona,
  onChangeThinking,
  onExportMarkdown,
  onDeleteConversation,
}) => {
  const [draft, setDraft] = useState('');
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const activeModel = getModelById(conversation.modelId);
  const activePersona =
    PERSONA_PRESETS.find((p) => p.id === conversation.personaId) || PERSONA_PRESETS[0];

  const lastUserPrompt = [...conversation.messages]
    .reverse()
    .find((m) => m.role === 'user')?.content;

  const handoffApps: ConnectedAppItem[] = CONNECTED_APPS.filter((a) =>
    pinnedAppIds.includes(a.id)
  ).slice(0, 4);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [conversation.messages.length, isSending]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 168)}px`;
  }, [draft]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned || isSending) return;
    setDraft('');
    onSendMessage(cleaned);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMsgId(id);
      window.setTimeout(() => setCopiedMsgId(null), 1500);
    } catch {
      setCopiedMsgId(null);
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Compact Workspace Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-[#0B0F14]/70 px-4 py-2.5 md:px-6 backdrop-blur-xs">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <label htmlFor="chat-model-select" className="sr-only">
            اختيار النموذج
          </label>
          <div className="relative">
            <select
              id="chat-model-select"
              value={conversation.modelId}
              onChange={(e) => onChangeModel(e.target.value)}
              className="h-9 appearance-none rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pr-3 pl-8 text-xs font-medium text-slate-800 dark:text-slate-100 focus:border-[#0F766E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]/30 max-w-[230px]"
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

          <label htmlFor="chat-persona-select" className="sr-only">
            اختيار أسلوب المساعد
          </label>
          <div className="relative">
            <select
              id="chat-persona-select"
              value={conversation.personaId}
              onChange={(e) => onChangePersona(e.target.value)}
              className="h-9 appearance-none rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pr-3 pl-8 text-xs font-medium text-slate-700 dark:text-slate-200 focus:border-[#0F766E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]/30"
            >
              {PERSONA_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          </div>

          {activeModel.supportsThinking && (
            <div
              className="hidden sm:inline-flex items-center gap-0.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 p-0.5"
              role="group"
              aria-label="عمق التفكير"
            >
              {THINKING_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeThinking(opt.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    conversation.thinkingLevel === opt.id
                      ? 'bg-white dark:bg-slate-950 text-[#0F766E] dark:text-[#5EEAD4] shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {conversation.messages.length > 0 && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onExportMarkdown}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
              aria-label="تصدير المحادثة بصيغة Markdown"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">تصدير</span>
            </button>
            <button
              type="button"
              onClick={onDeleteConversation}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
              aria-label="حذف المحادثة الحالية"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Message Feed */}
      <div className="flex-1 overflow-y-auto px-4 py-6 md:px-6">
        <div className="mx-auto max-w-3xl">
          {conversation.messages.length === 0 ? (
            <div className="py-8 md:py-16">
              <div className="mx-auto max-w-2xl text-center">
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                  كل نماذج الذكاء الاصطناعي في محادثة واحدة
                </h1>
                <p className="mt-3 text-[15px] leading-7 text-slate-600 dark:text-slate-400">
                  تحدث مباشرة عبر {activeModel.label} بأسلوب {activePersona.label}، أو قارن النتائج بين النماذج وأرسل سؤالك فوراً إلى Gemini وChatGPT وClaude.
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {QUICK_STARTERS.map((starter) => (
                  <button
                    key={starter.title}
                    type="button"
                    onClick={() => onSendMessage(starter.prompt)}
                    className="group flex flex-col items-start rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] p-4 text-right transition-colors hover:border-[#0F766E]/50 dark:hover:border-[#14B8A6]/50 hover:bg-slate-50 dark:hover:bg-slate-900/80 cursor-pointer"
                  >
                    <span className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-[#0F766E] dark:group-hover:text-[#5EEAD4]">
                      {starter.title}
                    </span>
                    <span className="mt-1.5 text-xs leading-6 text-slate-500 dark:text-slate-400 line-clamp-2">
                      {starter.prompt}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6 pb-4" data-testid="message-list">
              {conversation.messages.map((msg, idx) => {
                const isUser = msg.role === 'user';
                const isLastAssistant = !isUser && idx === conversation.messages.length - 1;
                const modelMeta = msg.modelId ? getModelById(msg.modelId) : activeModel;

                if (isUser) {
                  return (
                    <div key={msg.id} className="flex justify-start">
                      <div className="max-w-[88%] md:max-w-[78%] rounded-2xl rounded-tr-sm bg-[#0F766E] px-4 py-3 text-[15px] leading-7 text-white shadow-xs">
                        <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                        <div className="mt-1 text-[11px] text-teal-100/80 tabular-nums">
                          {formatTimeArabic(msg.createdAt)}
                        </div>
                      </div>
                    </div>
                  );
                }

                return (
                  <article
                    key={msg.id}
                    className={`rounded-2xl border px-4 py-4 md:px-5 ${
                      msg.isError
                        ? 'border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720]'
                    }`}
                  >
                    <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[#0F766E] dark:text-[#5EEAD4]">
                          <AppGlyph id={msg.provider || modelMeta.provider} className="h-4 w-4" />
                        </span>
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {msg.modelLabel || modelMeta.label}
                        </span>
                        {msg.durationMs ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{formatDurationArabic(msg.durationMs)}</span>
                          </>
                        ) : null}
                      </div>

                      {!msg.isError && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleCopy(msg.id, msg.content)}
                            className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                            aria-label="نسخ الرد"
                          >
                            {copiedMsgId === msg.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                                <span>تم النسخ</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                <span>نسخ</span>
                              </>
                            )}
                          </button>

                          {isLastAssistant && !isSending && (
                            <button
                              type="button"
                              onClick={onRegenerateLast}
                              className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                              aria-label="إعادة توليد الرد"
                            >
                              <RefreshCw className="h-3.5 w-3.5" />
                              <span>إعادة</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {msg.isError ? (
                      <div className="space-y-3">
                        <p className="text-sm leading-6 text-amber-900 dark:text-amber-200">
                          {msg.content}
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          {msg.errorCode === 'PROVIDER_NOT_CONFIGURED' && (
                            <button
                              type="button"
                              onClick={() => {
                                onChangeModel('gemini-helium');
                              }}
                              className="rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#0D655E] transition-colors cursor-pointer"
                            >
                              التبديل إلى Gemini Helium المتصل
                            </button>
                          )}
                          <a
                            href={modelMeta.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                          >
                            <span>فتح {modelMeta.providerLabel} الرسمي</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>
                    ) : (
                      <RichMessageText text={msg.content} />
                    )}
                  </article>
                );
              })}

              {isSending && (
                <div
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] px-5 py-4"
                  role="status"
                  aria-live="polite"
                >
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <AppGlyph id={activeModel.provider} className="h-4 w-4 text-[#0F766E] dark:text-[#5EEAD4]" />
                    <span>جارٍ إعداد رد {activeModel.shortLabel}…</span>
                  </div>
                  <div className="mt-3 space-y-2">
                    <div className="h-3 w-4/5 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                    <div className="h-3 w-3/5 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                  </div>
                </div>
              )}

              <div ref={endRef} />
            </div>
          )}
        </div>
      </div>

      {/* Composer */}
      <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B0F14] px-4 py-3 md:px-6">
        <div className="mx-auto max-w-3xl">
          <form onSubmit={handleSubmit} className="flex items-end gap-2 rounded-2xl border border-slate-300 dark:border-slate-700 bg-[#F7F8FA] dark:bg-[#111720] p-2 focus-within:border-[#0F766E] dark:focus-within:border-[#14B8A6] transition-colors">
            <label htmlFor="chat-composer-input" className="sr-only">
              اكتب رسالتك هنا
            </label>
            <textarea
              ref={textareaRef}
              id="chat-composer-input"
              rows={1}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder={`اكتب سؤالك لـ ${activeModel.shortLabel}...`}
              className="max-h-40 flex-1 resize-none bg-transparent px-2.5 py-2 text-[15px] leading-6 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
            />
            {isSending ? (
              <button
                type="button"
                onClick={onStopGenerating}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 dark:bg-slate-200 text-white dark:text-slate-900 hover:opacity-90 transition-opacity cursor-pointer"
                aria-label="إيقاف التوليد"
              >
                <Square className="h-4 w-4 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!draft.trim()}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F766E] text-white hover:bg-[#0D655E] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                aria-label="إرسال الرسالة"
              >
                <ArrowUp className="h-5 w-5" />
              </button>
            )}
          </form>

          {handoffApps.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>إرسال السؤال للتطبيق الرسمي:</span>
              <div className="flex flex-wrap items-center gap-3">
                {handoffApps.map((app) => (
                  <a
                    key={app.id}
                    href={buildAppHandoffUrl(app, draft.trim() || lastUserPrompt)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#0F766E] dark:hover:text-[#5EEAD4] transition-colors whitespace-nowrap"
                  >
                    <span>{app.name}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
