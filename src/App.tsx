import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Blocks,
  Columns2,
  Menu,
  MessageSquare,
  Moon,
  Pin,
  Plus,
  Search,
  Smartphone,
  Sun,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import { PERSONA_PRESETS } from './data/catalog';
import { AIRequestError, fetchProviderStatuses, sendChatRequest } from './services/aiClient';
import type {
  AppView,
  ChatMessage,
  Conversation,
  ProviderStatusMap,
  ThinkingLevel,
} from './types';
import {
  appendMessageToConversation,
  createId,
  createNewConversation,
  exportConversationMarkdown,
  getModelById,
  sortAndFilterConversations,
} from './utils/hubLogic';
import { ApkSetupView } from './components/ApkSetupView';
import { MidadLogo } from './components/BrandMark';
import { ChatView } from './components/ChatView';
import { CompareView } from './components/CompareView';
import { ConnectedAppsView } from './components/ConnectedAppsView';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { ToolsView } from './components/ToolsView';

const STORAGE_CONVS = 'midad_conversations_v1';
const STORAGE_ACTIVE = 'midad_active_conv_v1';
const STORAGE_PINNED_APPS = 'midad_pinned_apps_v1';
const STORAGE_THEME = 'midad_theme_v1';

const NAV_ITEMS: Array<{ id: AppView; label: string; shortLabel: string; icon: typeof MessageSquare }> = [
  { id: 'chat', label: 'الدردشة الموحّدة', shortLabel: 'الدردشة', icon: MessageSquare },
  { id: 'compare', label: 'مقارنة النماذج', shortLabel: 'المقارنة', icon: Columns2 },
  { id: 'tools', label: 'أدوات الذكاء', shortLabel: 'الأدوات', icon: Wrench },
  { id: 'apps', label: 'التطبيقات المرتبطة', shortLabel: 'التطبيقات', icon: Blocks },
  { id: 'apk', label: 'تثبيت APK', shortLabel: 'APK', icon: Smartphone },
];

function loadInitialConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(STORAGE_CONVS);
    if (raw) {
      const parsed = JSON.parse(raw) as Conversation[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return [createNewConversation('gemini-helium', 'general', 'low')];
}

function loadPinnedApps(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_PINNED_APPS);
    if (raw) {
      const parsed = JSON.parse(raw) as string[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return ['gemini', 'chatgpt', 'claude', 'perplexity'];
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('chat');
  const [conversations, setConversations] = useState<Conversation[]>(loadInitialConversations);
  const [activeConvId, setActiveConvId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_ACTIVE) || '';
    } catch {
      return '';
    }
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [pinnedAppIds, setPinnedAppIds] = useState<string[]>(loadPinnedApps);
  const [providerStatuses, setProviderStatuses] = useState<ProviderStatusMap>({
    gemini: true,
    openai: false,
    anthropic: false,
    deepseek: false,
    groq: false,
    openrouter: false,
  });
  const [isRefreshingProviders, setIsRefreshingProviders] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
    } catch {
      // ignore
    }
    return false;
  });

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_THEME, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CONVS, JSON.stringify(conversations));
    } catch {
      // ignore
    }
  }, [conversations]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACTIVE, activeConvId);
    } catch {
      // ignore
    }
  }, [activeConvId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PINNED_APPS, JSON.stringify(pinnedAppIds));
    } catch {
      // ignore
    }
  }, [pinnedAppIds]);

  const refreshProviders = useCallback(async () => {
    setIsRefreshingProviders(true);
    try {
      const statuses = await fetchProviderStatuses();
      setProviderStatuses(statuses);
    } catch {
      // Keep previous status if offline
    } finally {
      setIsRefreshingProviders(false);
    }
  }, []);

  useEffect(() => {
    refreshProviders();
  }, [refreshProviders]);

  const activeConversation = useMemo(() => {
    return conversations.find((c) => c.id === activeConvId) || conversations[0];
  }, [conversations, activeConvId]);

  const filteredConversations = useMemo(
    () => sortAndFilterConversations(conversations, searchQuery),
    [conversations, searchQuery]
  );

  const activeNavMeta = NAV_ITEMS.find((n) => n.id === activeView) || NAV_ITEMS[0];

  const handleNewChat = () => {
    const fresh = createNewConversation(
      activeConversation?.modelId || 'gemini-helium',
      activeConversation?.personaId || 'general',
      activeConversation?.thinkingLevel || 'low'
    );
    setConversations((prev) => [fresh, ...prev]);
    setActiveConvId(fresh.id);
    setActiveView('chat');
    setMobileDrawerOpen(false);
  };

  const handleSelectConversation = (id: string) => {
    setActiveConvId(id);
    setActiveView('chat');
    setMobileDrawerOpen(false);
  };

  const handleTogglePinConv = (id: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c))
    );
  };

  const handleDeleteConversation = (id: string) => {
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (next.length === 0) {
        const replacement = createNewConversation('gemini-helium', 'general', 'low');
        setActiveConvId(replacement.id);
        return [replacement];
      }
      if (id === activeConversation?.id) {
        setActiveConvId(next[0].id);
      }
      return next;
    });
  };

  const handleTogglePinApp = (appId: string) => {
    setPinnedAppIds((prev) =>
      prev.includes(appId) ? prev.filter((id) => id !== appId) : [...prev, appId]
    );
  };

  const updateActiveConversation = (updater: (conv: Conversation) => Conversation) => {
    const targetId = activeConversation.id;
    setConversations((prev) =>
      prev.map((c) => (c.id === targetId ? updater(c) : c))
    );
  };

  const executeGeneration = async (
    targetConv: Conversation,
    historyMessages: ChatMessage[]
  ) => {
    const model = getModelById(targetConv.modelId);
    const persona =
      PERSONA_PRESETS.find((p) => p.id === targetConv.personaId) || PERSONA_PRESETS[0];

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setIsSending(true);

    try {
      const apiMessages = historyMessages
        .filter((m) => !m.isError)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await sendChatRequest({
        provider: model.provider,
        model: model.id,
        messages: apiMessages,
        systemInstruction: persona.systemInstruction,
        thinkingLevel: targetConv.thinkingLevel,
        signal: controller.signal,
      });

      const assistantMsg: ChatMessage = {
        id: createId('msg'),
        role: 'assistant',
        content: res.text,
        modelId: model.id,
        modelLabel: model.label,
        provider: res.provider,
        durationMs: res.durationMs,
        createdAt: Date.now(),
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConv.id ? appendMessageToConversation(c, assistantMsg) : c
        )
      );
    } catch (err: unknown) {
      if ((err as { name?: string })?.name === 'AbortError') {
        return;
      }
      const isReqErr = err instanceof AIRequestError;
      const errMsg: ChatMessage = {
        id: createId('err'),
        role: 'assistant',
        content:
          err instanceof Error
            ? err.message
            : 'تعذر الوصول إلى النموذج حالياً. يرجى المحاولة مرة أخرى.',
        modelId: model.id,
        modelLabel: model.label,
        provider: model.provider,
        createdAt: Date.now(),
        isError: true,
        errorCode: isReqErr ? err.code : 'UNKNOWN',
        envVar: isReqErr ? err.envVar : undefined,
      };
      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetConv.id ? appendMessageToConversation(c, errMsg) : c
        )
      );
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setIsSending(false);
    }
  };

  const handleSendMessage = async (prompt: string) => {
    const userMsg: ChatMessage = {
      id: createId('msg'),
      role: 'user',
      content: prompt,
      createdAt: Date.now(),
    };
    const updatedConv = appendMessageToConversation(activeConversation, userMsg);
    setConversations((prev) =>
      prev.map((c) => (c.id === activeConversation.id ? updatedConv : c))
    );
    await executeGeneration(updatedConv, updatedConv.messages);
  };

  const handleStopGenerating = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsSending(false);
  };

  const handleRegenerateLast = async () => {
    if (isSending) return;
    const msgs = [...activeConversation.messages];
    if (msgs.length > 0 && msgs[msgs.length - 1].role === 'assistant') {
      msgs.pop();
    }
    if (msgs.length === 0 || msgs[msgs.length - 1].role !== 'user') return;

    const trimmedConv: Conversation = {
      ...activeConversation,
      messages: msgs,
      updatedAt: Date.now(),
    };
    setConversations((prev) =>
      prev.map((c) => (c.id === activeConversation.id ? trimmedConv : c))
    );
    await executeGeneration(trimmedConv, msgs);
  };

  const handleExportMarkdown = () => {
    const md = exportConversationMarkdown(activeConversation);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `midad-chat-${Date.now()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleSaveResultToChat = (
    title: string,
    prompt: string,
    modelId: string,
    answer: string
  ) => {
    const now = Date.now();
    const model = getModelById(modelId);
    const fresh: Conversation = {
      id: createId('conv'),
      title,
      modelId,
      personaId: 'general',
      thinkingLevel: 'low',
      pinned: false,
      messages: [
        { id: createId('msg'), role: 'user', content: prompt, createdAt: now },
        {
          id: createId('msg'),
          role: 'assistant',
          content: answer,
          modelId: model.id,
          modelLabel: model.label,
          provider: model.provider,
          createdAt: now + 1,
        },
      ],
      createdAt: now,
      updatedAt: now + 1,
    };
    setConversations((prev) => [fresh, ...prev]);
    setActiveConvId(fresh.id);
    setActiveView('chat');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white dark:bg-[#0F141B] border-l border-slate-200 dark:border-slate-800">
      <div className="flex items-center justify-between gap-2 px-4 py-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <MidadLogo className="h-8 w-8" />
          <span className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
            مداد
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(false)}
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="إغلاق القائمة الجانبية"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-3 pb-3">
        <button
          type="button"
          onClick={handleNewChat}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 text-sm font-medium text-white hover:bg-[#0D655E] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>محادثة جديدة</span>
        </button>
      </div>

      <nav className="px-2 pb-3 space-y-0.5" aria-label="التنقل الرئيسي">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveView(item.id);
                setMobileDrawerOpen(false);
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`flex h-10 w-full items-center gap-2.5 rounded-lg px-3 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[#0F766E]/10 text-[#0F766E] dark:bg-[#14B8A6]/15 dark:text-[#5EEAD4]'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Conversations List */}
      <div className="flex min-h-0 flex-1 flex-col border-t border-slate-100 dark:border-slate-800/80 pt-3">
        <div className="px-3 pb-2">
          <div className="relative">
            <Search className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <label htmlFor="conv-search" className="sr-only">
              بحث في المحادثات
            </label>
            <input
              id="conv-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث في المحادثات..."
              className="h-9 w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F7F8FA] dark:bg-slate-950 pr-8 pl-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-0.5" data-testid="conversation-list">
          {filteredConversations.length === 0 ? (
            <p className="px-3 py-4 text-xs text-slate-400 text-center">
              لا توجد محادثات مطابقة
            </p>
          ) : (
            filteredConversations.map((conv) => {
              const isSelected = conv.id === activeConversation?.id && activeView === 'chat';
              return (
                <div
                  key={conv.id}
                  className={`group flex items-center gap-1 rounded-lg px-2 py-1.5 transition-colors ${
                    isSelected
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSelectConversation(conv.id)}
                    className="flex min-w-0 flex-1 items-center gap-2 text-right text-xs font-medium py-1 cursor-pointer"
                  >
                    {conv.pinned && <Pin className="h-3 w-3 shrink-0 text-[#0F766E] dark:text-[#5EEAD4]" />}
                    <span className="truncate">{conv.title}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePinConv(conv.id)}
                    className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                    aria-label={conv.pinned ? `إلغاء تثبيت "${conv.title}"` : `تثبيت "${conv.title}"`}
                  >
                    <Pin className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteConversation(conv.id)}
                    className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 rounded hover:bg-rose-100 dark:hover:bg-rose-950/60 text-slate-400 hover:text-rose-600 cursor-pointer"
                    aria-label={`حذف "${conv.title}"`}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="border-t border-slate-200 dark:border-slate-800 p-3 space-y-2">
        <PWAInstallButton variant="sidebar" />
        <button
          type="button"
          onClick={() => setIsDark((prev) => !prev)}
          className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          <span>{isDark ? 'الوضع الفاتح' : 'الوضع الداكن'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div dir="rtl" className="flex h-dvh w-full overflow-hidden bg-[#F7F8FA] text-[#111827] dark:bg-[#0B0F14] dark:text-[#F1F5F9]">
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-[272px] shrink-0">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <button
            type="button"
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
            aria-label="إغلاق القائمة"
          />
          <aside className="relative z-10 h-full w-[280px] max-w-[82vw] shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Compact Top Bar (<= 56px on mobile) */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B] px-4 md:px-6 pt-safe">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="md:hidden inline-flex h-10 w-10 -mr-2 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="فتح سجل المحادثات والقائمة"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-display text-base font-bold text-slate-900 dark:text-white truncate whitespace-nowrap">
              {activeView === 'chat' ? activeConversation.title : activeNavMeta.label}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label={isDark ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن'}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setActiveView('apk')}
              className="md:hidden inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0F766E] px-3 text-xs font-medium text-white hover:bg-[#0D655E] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>APK</span>
            </button>
            {activeView !== 'apk' && (
              <button
                type="button"
                onClick={() => setActiveView('apk')}
                className="hidden md:inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-[#0F766E] hover:text-[#0F766E] dark:hover:border-[#14B8A6] dark:hover:text-[#5EEAD4] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>تصدير APK</span>
              </button>
            )}
          </div>
        </header>

        {/* Active View Viewport */}
        <main className="min-h-0 flex-1 overflow-hidden pb-16 md:pb-0">
          {activeView === 'chat' && (
            <ChatView
              conversation={activeConversation}
              providerStatuses={providerStatuses}
              pinnedAppIds={pinnedAppIds}
              isSending={isSending}
              onSendMessage={handleSendMessage}
              onStopGenerating={handleStopGenerating}
              onRegenerateLast={handleRegenerateLast}
              onChangeModel={(modelId) =>
                updateActiveConversation((c) => ({ ...c, modelId }))
              }
              onChangePersona={(personaId) =>
                updateActiveConversation((c) => ({ ...c, personaId }))
              }
              onChangeThinking={(level: ThinkingLevel) =>
                updateActiveConversation((c) => ({ ...c, thinkingLevel: level }))
              }
              onExportMarkdown={handleExportMarkdown}
              onDeleteConversation={() => handleDeleteConversation(activeConversation.id)}
            />
          )}

          {activeView === 'compare' && (
            <CompareView
              providerStatuses={providerStatuses}
              onContinueInChat={(prompt, modelId, answer) =>
                handleSaveResultToChat('نتيجة مقارنة', prompt, modelId, answer)
              }
            />
          )}

          {activeView === 'tools' && (
            <ToolsView
              providerStatuses={providerStatuses}
              onSaveToChat={handleSaveResultToChat}
            />
          )}

          {activeView === 'apps' && (
            <ConnectedAppsView
              providerStatuses={providerStatuses}
              pinnedAppIds={pinnedAppIds}
              onTogglePinApp={handleTogglePinApp}
              onRefreshStatuses={refreshProviders}
              isRefreshing={isRefreshingProviders}
            />
          )}

          {activeView === 'apk' && <ApkSetupView />}
        </main>
      </div>

      {/* Mobile Fixed Bottom Tab Bar (60px height; total sticky header+bottom = 116px <= 13.7% of 844px) */}
      <nav
        aria-label="التنقل السفلي"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 h-15 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0F141B]/95 backdrop-blur-md pb-safe"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveView(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#0F766E] dark:text-[#5EEAD4]'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] font-medium whitespace-nowrap">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>

      <OfflineIndicator />
    </div>
  );
}
