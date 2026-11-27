import { useEffect, useState } from 'react';
import { AssistantWorkspace } from './components/AssistantWorkspace';
import { KnowledgeBaseManager } from './components/KnowledgeBaseManager';
import { MinistryEmblem } from './components/MinistryEmblem';
import { ServicesDirectory } from './components/ServicesDirectory';
import {
  DEFAULT_KNOWLEDGE_RECORDS,
  DEFAULT_PORTAL_SETTINGS,
} from './data/defaultKnowledgeBase';
import type {
  ChatApiResponse,
  ChatMessage,
  KnowledgeRecord,
  PortalSettings,
} from './types';

type ActiveTab = 'assistant' | 'knowledge' | 'directory';

const STORAGE_KEYS = {
  records: 'mohe_gaza_kb_records_v1',
  settings: 'mohe_gaza_portal_settings_v1',
};

function formatTimeNow(): string {
  return new Date().toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function loadStoredRecords(): KnowledgeRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.records);
    if (!raw) return DEFAULT_KNOWLEDGE_RECORDS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_KNOWLEDGE_RECORDS;
  } catch {
    return DEFAULT_KNOWLEDGE_RECORDS;
  }
}

function loadStoredSettings(): PortalSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.settings);
    if (!raw) return DEFAULT_PORTAL_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      officialPortalUrl:
        parsed?.officialPortalUrl || DEFAULT_PORTAL_SETTINGS.officialPortalUrl,
      complaintsPortalUrl:
        parsed?.complaintsPortalUrl || DEFAULT_PORTAL_SETTINGS.complaintsPortalUrl,
      elearningPortalUrl:
        parsed?.elearningPortalUrl || DEFAULT_PORTAL_SETTINGS.elearningPortalUrl,
    };
  } catch {
    return DEFAULT_PORTAL_SETTINGS;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('assistant');
  const [knowledgeRecords, setKnowledgeRecords] = useState<KnowledgeRecord[]>(loadStoredRecords);
  const [portalSettings, setPortalSettings] = useState<PortalSettings>(loadStoredSettings);
  const [selectedKbRecordId, setSelectedKbRecordId] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.records, JSON.stringify(knowledgeRecords));
    } catch {
      // Ignore storage quota issues
    }
  }, [knowledgeRecords]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(portalSettings));
    } catch {
      // Ignore storage quota issues
    }
  }, [portalSettings]);

  const handleSendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: formatTimeNow(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setErrorMessage(null);
    setIsLoading(true);
    setActiveTab('assistant');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory
            .filter((m) => !m.isError)
            .map((m) => ({ role: m.role, text: m.text })),
          knowledgeRecords,
          portalSettings,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const errText =
          typeof data?.error === 'string'
            ? data.error
            : 'تعذّر الاتصال بخدمة المساعد الرقمي حالياً.';
        setErrorMessage(errText);
        return;
      }

      const apiResult = data as ChatApiResponse;
      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: apiResult.reply,
        timestamp: formatTimeNow(),
        meta: {
          category: apiResult.category,
          status: apiResult.status,
          sourcesUsed: apiResult.sourcesUsed || [],
          suggestedFollowUps: apiResult.suggestedFollowUps || [],
          escalationSummary: apiResult.escalationSummary || null,
        },
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setErrorMessage(
        'تعذّر الوصول إلى الخادم. يرجى التحقق من الاتصال والمحاولة مرة أخرى.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setErrorMessage(null);
    setActiveTab('assistant');
  };

  const handleOpenKnowledgeBase = (recordId?: string) => {
    setSelectedKbRecordId(recordId || null);
    setActiveTab('knowledge');
  };

  const handleResetDefaults = () => {
    setKnowledgeRecords(DEFAULT_KNOWLEDGE_RECORDS);
    setPortalSettings(DEFAULT_PORTAL_SETTINGS);
    setSelectedKbRecordId(DEFAULT_KNOWLEDGE_RECORDS[0].id);
  };

  const handleTestRecordInChat = (record: KnowledgeRecord) => {
    setActiveTab('assistant');
    handleSendMessage(`ما هي الإجراءات المعتمدة بخصوص: ${record.title}؟`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#1C1917]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 h-[65px] bg-white/95 backdrop-blur-xs border-b border-[#E2DDD5]">
        <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-8 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line institutional wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('assistant')}
            className="flex items-center gap-2.5 text-right whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MinistryEmblem className="w-8 h-8 shrink-0" />
            <span className="font-editorial text-lg sm:text-xl font-bold text-[#1C1917] tracking-tight">
              وزارة التربية والتعليم – قطاع غزة
            </span>
          </button>

          {/* Zone 2: Clean single-line text navigation links */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => setActiveTab('assistant')}
              className={`py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'assistant'
                  ? 'border-[#14532D] text-[#14532D]'
                  : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              المساعد الرقمي
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('knowledge')}
              className={`py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'knowledge'
                  ? 'border-[#14532D] text-[#14532D]'
                  : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              قاعدة المعرفة
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('directory')}
              className={`py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'directory'
                  ? 'border-[#14532D] text-[#14532D]'
                  : 'border-transparent text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              دليل الخدمات
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleNewChat}
              className="px-4 py-2 text-xs font-medium text-white bg-[#14532D] hover:bg-[#166534] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              محادثة جديدة
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Strip (visible only below md) */}
      <nav
        aria-label="تنقل الجوال"
        className="md:hidden bg-white border-b border-[#E2DDD5] px-4 flex items-center justify-around text-xs font-medium"
      >
        <button
          type="button"
          onClick={() => setActiveTab('assistant')}
          className={`py-2.5 border-b-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'assistant'
              ? 'border-[#14532D] text-[#14532D]'
              : 'border-transparent text-[#57534E]'
          }`}
        >
          المساعد الرقمي
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('knowledge')}
          className={`py-2.5 border-b-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'knowledge'
              ? 'border-[#14532D] text-[#14532D]'
              : 'border-transparent text-[#57534E]'
          }`}
        >
          قاعدة المعرفة
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('directory')}
          className={`py-2.5 border-b-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'directory'
              ? 'border-[#14532D] text-[#14532D]'
              : 'border-transparent text-[#57534E]'
          }`}
        >
          دليل الخدمات
        </button>
      </nav>

      {/* Active Workspace View */}
      <main className="flex-1">
        {activeTab === 'assistant' && (
          <AssistantWorkspace
            messages={messages}
            isLoading={isLoading}
            errorMessage={errorMessage}
            knowledgeRecords={knowledgeRecords}
            onSendMessage={handleSendMessage}
            onOpenKnowledgeBase={handleOpenKnowledgeBase}
          />
        )}

        {activeTab === 'knowledge' && (
          <KnowledgeBaseManager
            records={knowledgeRecords}
            portalSettings={portalSettings}
            initialSelectedId={selectedKbRecordId}
            onSaveRecords={setKnowledgeRecords}
            onSavePortalSettings={setPortalSettings}
            onResetDefaults={handleResetDefaults}
            onTestRecordInChat={handleTestRecordInChat}
          />
        )}

        {activeTab === 'directory' && (
          <ServicesDirectory
            records={knowledgeRecords}
            portalSettings={portalSettings}
            onAskAboutTopic={handleSendMessage}
            onOpenKnowledgeRecord={(id) => handleOpenKnowledgeBase(id)}
          />
        )}
      </main>
    </div>
  );
}
