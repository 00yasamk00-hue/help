import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpLeft,
  Check,
  Copy,
  ExternalLink,
  FileText,
  Menu,
  SendHorizontal,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  STARTER_INQUIRIES,
  TRIAGE_CATEGORIES,
} from '../data/defaultKnowledgeBase';
import type {
  AssistantStatus,
  ChatMessage,
  KnowledgeRecord,
  TriageCategory,
} from '../types';
import { FormattedMessage } from './FormattedMessage';

interface AssistantWorkspaceProps {
  messages: ChatMessage[];
  isLoading: boolean;
  errorMessage: string | null;
  knowledgeRecords: KnowledgeRecord[];
  onSendMessage: (text: string) => void;
  onOpenKnowledgeBase: (recordId?: string) => void;
}

const STATUS_LABELS: Record<AssistantStatus, { label: string; toneClass: string }> = {
  grounded_answer: {
    label: 'إجراء معتمد من السجل',
    toneClass: 'text-[#14532D]',
  },
  needs_clarification: {
    label: 'مطلوب استيضاح',
    toneClass: 'text-[#78350F]',
  },
  missing_info: {
    label: 'غير متوفر في السجلات المعتمدة',
    toneClass: 'text-[#78350F]',
  },
  escalation: {
    label: 'تصعيد رسمي للقسم المختص',
    toneClass: 'text-[#9A3412]',
  },
  guardrail_refusal: {
    label: 'ضوابط الخدمة الرسمية',
    toneClass: 'text-[#57534E]',
  },
};

const SENSITIVE_ID_REGEX = /\b\d{9}\b/g;
const SENSITIVE_SECRET_REGEX = /(كلمة\s*المرور|كلمة\s*السر|باسورد|password\s*[:=])/i;

export const AssistantWorkspace: React.FC<AssistantWorkspaceProps> = ({
  messages,
  isLoading,
  errorMessage,
  knowledgeRecords,
  onSendMessage,
  onOpenKnowledgeBase,
}) => {
  const [input, setInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    Exclude<TriageCategory, 'عام / خارج النطاق'> | null
  >(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mobileRailOpen, setMobileRailOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const activeRecords = knowledgeRecords.filter((r) => r.active);
  const hasNineDigitId = /\b\d{9}\b/.test(input);
  const hasSecretHint = SENSITIVE_SECRET_REGEX.test(input);
  const showPrivacyGuard = hasNineDigitId || hasSecretHint;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }, [input]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    onSendMessage(trimmed);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleRedactSensitive = () => {
    setInput((prev) => prev.replace(SENSITIVE_ID_REGEX, '[تم إخفاء رقم الهوية]'));
    textareaRef.current?.focus();
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
    } catch {
      // Clipboard API may be restricted in some iframe contexts
    }
  };

  const filteredStarters = selectedCategory
    ? STARTER_INQUIRIES.filter((s) => s.category === selectedCategory)
    : STARTER_INQUIRIES;

  const findRecordIdByLabel = (label: string): string | undefined => {
    const normalized = label.trim();
    const exact = knowledgeRecords.find(
      (r) =>
        r.title.includes(normalized) ||
        normalized.includes(r.title) ||
        r.refNumber === normalized ||
        normalized.includes(r.refNumber)
    );
    return exact?.id;
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Triage Categories */}
      <div className="p-5 border-b border-[#E2DDD5]">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-sans text-xs font-semibold text-[#57534E]">
            تصنيفات الخدمة الرسمية
          </h2>
          {selectedCategory && (
            <button
              type="button"
              onClick={() => setSelectedCategory(null)}
              className="text-xs text-[#14532D] hover:underline cursor-pointer"
            >
              عرض الكل
            </button>
          )}
        </div>

        <ul className="divide-y divide-[#EFECE6]">
          {TRIAGE_CATEGORIES.map((category, idx) => {
            const count = activeRecords.filter((r) => r.category === category).length;
            const isSelected = selectedCategory === category;
            return (
              <li key={category}>
                <button
                  type="button"
                  onClick={() => {
                    if (messages.length > 0) {
                      onSendMessage(`أحتاج إرشاداً رسمياً بخصوص: ${category}`);
                      setMobileRailOpen(false);
                    } else {
                      setSelectedCategory(isSelected ? null : category);
                      setMobileRailOpen(false);
                    }
                  }}
                  className={`w-full py-2.5 px-2 text-right flex items-center justify-between gap-2 text-sm rounded transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#14532D]/8 text-[#14532D] font-medium'
                      : 'text-[#292524] hover:bg-[#EFECE6]/70'
                  }`}
                >
                  <span className="truncate">
                    <span className="font-mono tabular-nums text-[11px] text-[#78716C] me-2">
                      0{idx + 1}
                    </span>
                    {category}
                  </span>
                  <span className="font-mono tabular-nums text-xs text-[#78716C] shrink-0">
                    {count}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Knowledge Base Grounding Summary */}
      <div className="p-5 border-b border-[#E2DDD5]">
        <h2 className="font-sans text-xs font-semibold text-[#57534E] mb-2">
          قاعدة المعرفة المعتمدة
        </h2>
        <p className="text-xs text-[#57534E] leading-relaxed">
          تعتمد جميع الإجابات حصراً على السجلات والتعاميم النشطة أدناه دون تخمين أو اجتهاد خارجي.
        </p>
        <div className="mt-3 flex items-center justify-between text-xs">
          <span className="font-mono tabular-nums text-[#1C1917] font-medium">
            {activeRecords.length} سجلات نشطة
          </span>
          <button
            type="button"
            onClick={() => {
              setMobileRailOpen(false);
              onOpenKnowledgeBase();
            }}
            className="inline-flex items-center gap-1 text-[#14532D] font-medium hover:underline cursor-pointer"
          >
            <span>إدارة السجلات</span>
            <ArrowUpLeft
              className="w-3.5 h-3.5"
              role="img"
              aria-label="الانتقال إلى إدارة قاعدة المعرفة"
            />
          </button>
        </div>
      </div>

      {/* Privacy & Official Guardrails */}
      <div className="p-5 mt-auto">
        <h2 className="font-sans text-xs font-semibold text-[#57534E] mb-2">
          حماية البيانات والخصوصية
        </h2>
        <p className="text-xs text-[#57534E] leading-relaxed">
          لا تُدخل رقم الهوية الكامل أو كلمات المرور أو البيانات الحساسة داخل المحادثة العامة؛
          تُستخدم النماذج الرسمية فقط للبيانات الشخصية.
        </p>
      </div>
    </div>
  );

  return (
    <div className="max-w-[1440px] mx-auto flex h-[calc(100vh-107px)] md:h-[calc(100vh-65px)] relative">
      {/* Desktop Sidebar Rail */}
      <aside className="hidden lg:block w-[300px] shrink-0 border-l border-[#E2DDD5] bg-[#F4F2EC]/70 overflow-y-auto">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileRailOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1C1917]/30"
            onClick={() => setMobileRailOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-[300px] max-w-[85vw] bg-[#F8F7F4] border-l border-[#E2DDD5] h-full overflow-y-auto shadow-lg">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2DDD5]">
              <span className="text-sm font-semibold text-[#1C1917]">التصنيفات والسجل</span>
              <button
                type="button"
                onClick={() => setMobileRailOpen(false)}
                className="p-2 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
                aria-label="إغلاق القائمة الجانبية"
              >
                <X className="w-4 h-4" role="img" aria-label="أيقونة إغلاق القائمة" />
              </button>
            </div>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Conversation Column */}
      <section
        className="flex-1 flex flex-col min-w-0 bg-[#F8F7F4]"
        aria-label="مساحة المحادثة مع المساعد الرقمي الرسمي"
      >
        {/* Screen-reader announcement for clipboard copy */}
        <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {copiedId ? 'تم نسخ النص إلى الحافظة بنجاح.' : ''}
        </div>

        {/* Mobile Context Strip (lightweight, single line) */}
        <div className="lg:hidden flex items-center justify-between px-4 py-2.5 border-b border-[#E2DDD5] bg-[#F8F7F4] text-xs text-[#57534E]">
          <button
            type="button"
            onClick={() => setMobileRailOpen(true)}
            className="inline-flex items-center gap-1.5 text-[#1C1917] font-medium py-1 cursor-pointer"
          >
            <Menu className="w-4 h-4" role="img" aria-label="أيقونة فتح قائمة التصنيفات" />
            <span>التصنيفات الرسمية</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenKnowledgeBase()}
            className="font-mono tabular-nums text-[#14532D] hover:underline py-1 cursor-pointer"
          >
            {activeRecords.length} سجلات نشطة
          </button>
        </div>

        {/* Messages Scroll Viewport */}
        <div
          className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 sm:py-8"
          role="log"
          aria-live="polite"
          aria-relevant="additions text"
          aria-atomic="false"
          aria-label="منطقة رسائل المحادثة مع المساعد الرقمي"
        >
          <div className="max-w-3xl mx-auto">
            {messages.length === 0 ? (
              <div className="space-y-8">
                {/* Institutional Masthead */}
                <div className="border-b border-[#E2DDD5] pb-6">
                  <p className="text-xs text-[#57534E] mb-2">
                    خدمة الجمهور والطلبة والمعلمين <span aria-hidden="true">·</span> إجابات موثّقة
                    وفق قاعدة المعرفة المعتمدة
                  </p>
                  <h1 className="text-3xl sm:text-4xl font-bold text-[#1C1917] leading-tight">
                    المساعد الرقمي الرسمي
                  </h1>
                  <p className="mt-3 text-[15px] text-[#57534E] max-w-2xl leading-relaxed">
                    اطرح استفسارك باللغة العربية أو الإنجليزية حول امتحانات الثانوية العامة،
                    الشهادات والتصديق، نقل الطلبة، التعليم الإلكتروني، أو شؤون المعلمين لتوجيهك
                    للإجراء الصحيح مباشرة.
                  </p>
                </div>

                {/* Starter Inquiries Grid */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-sans text-sm font-semibold text-[#1C1917]">
                      {selectedCategory
                        ? `نماذج استفسارات: ${selectedCategory}`
                        : 'استفسارات شائعة للبدء المباشر'}
                    </h2>
                    {selectedCategory && (
                      <button
                        type="button"
                        onClick={() => setSelectedCategory(null)}
                        className="text-xs text-[#14532D] hover:underline cursor-pointer"
                      >
                        إظهار جميع التصنيفات
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {filteredStarters.map((starter) => (
                      <button
                        key={starter.title}
                        type="button"
                        onClick={() => onSendMessage(starter.prompt)}
                        className="group text-right bg-white border border-[#E2DDD5] hover:border-[#14532D]/50 rounded-lg p-4 transition-colors cursor-pointer flex flex-col justify-between"
                      >
                        <div>
                          <div className="text-xs text-[#57534E] mb-1.5">
                            {starter.category}
                          </div>
                          <div className="text-sm font-semibold text-[#1C1917] group-hover:text-[#14532D] transition-colors">
                            {starter.title}
                          </div>
                          <p className="text-xs text-[#57534E] mt-1.5 leading-relaxed line-clamp-2">
                            {starter.prompt}
                          </p>
                        </div>
                        <div className="mt-3 pt-2.5 border-t border-[#EFECE6] flex items-center justify-end text-xs font-medium text-[#14532D]">
                          <span>طرح الاستفسار</span>
                          <ArrowUpLeft
                            className="w-3.5 h-3.5 ms-1"
                            role="img"
                            aria-label="بدء هذا الاستفسار"
                          />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {messages.map((msg, idx) => {
                  const isLastAssistant =
                    msg.role === 'assistant' && idx === messages.length - 1;

                  if (msg.role === 'user') {
                    return (
                      <article
                        key={msg.id}
                        className="bg-[#EFECE6]/75 border border-[#E2DDD5] rounded-lg px-5 py-4"
                      >
                        <div className="flex items-center justify-between gap-3 text-xs text-[#57534E] mb-2">
                          <span className="font-semibold text-[#1C1917]">المستفيد</span>
                          <span className="font-mono tabular-nums">{msg.timestamp}</span>
                        </div>
                        <p className="text-[15px] leading-[1.7] text-[#1C1917] whitespace-pre-wrap">
                          {msg.text}
                        </p>
                      </article>
                    );
                  }

                  const statusInfo = msg.meta?.status
                    ? STATUS_LABELS[msg.meta.status]
                    : null;

                  return (
                    <article
                      key={msg.id}
                      className={`bg-white border rounded-lg px-5 py-5 ${
                        msg.isError ? 'border-[#9A3412]/40' : 'border-[#E2DDD5]'
                      }`}
                    >
                      {/* Unboxed Metadata Header Line (Zero-Pill Discipline) */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3.5 border-b border-[#EFECE6] text-xs text-[#57534E]">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-semibold text-[#1C1917]">
                            المساعد الرقمي الرسمي
                          </span>
                          {msg.meta?.category && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{msg.meta.category}</span>
                            </>
                          )}
                          {statusInfo && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className={`font-medium ${statusInfo.toneClass}`}>
                                {statusInfo.label}
                              </span>
                            </>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="font-mono tabular-nums">{msg.timestamp}</span>
                          {!msg.isError && (
                            <button
                              type="button"
                              onClick={() => handleCopy(msg.id, msg.text)}
                              className="inline-flex items-center gap-1 text-[#57534E] hover:text-[#14532D] transition-colors cursor-pointer"
                              aria-label="نسخ الإجابة"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check
                                    className="w-3.5 h-3.5 text-[#14532D]"
                                    role="img"
                                    aria-label="تم نسخ الإجابة بنجاح"
                                  />
                                  <span className="text-[#14532D]">تم النسخ</span>
                                </>
                              ) : (
                                <>
                                  <Copy
                                    className="w-3.5 h-3.5"
                                    role="img"
                                    aria-label="أيقونة نسخ الإجابة"
                                  />
                                  <span>نسخ</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Formatted Answer Prose */}
                      <FormattedMessage text={msg.text} />

                      {/* Smart Escalation Structured Summary */}
                      {msg.meta?.escalationSummary && (
                        <div className="mt-5 p-4 bg-[#FAF8F5] border border-[#D6CEBE] rounded-md">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                            <div className="flex items-center gap-2 text-xs font-semibold text-[#78350F]">
                              <AlertTriangle
                                className="w-4 h-4 shrink-0"
                                role="img"
                                aria-label="أيقونة تنبيه التصعيد الرسمي"
                              />
                              <span>ملخص الطلب الجاهز للتصعيد الرسمي</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const es = msg.meta!.escalationSummary!;
                                const formatted = [
                                  `الجهة المختصة: ${es.department}`,
                                  `الموضوع: ${es.subject}`,
                                  `التفاصيل:`,
                                  ...es.points.map((p, i) => `${i + 1}. ${p}`),
                                ].join('\n');
                                handleCopy(`${msg.id}-esc`, formatted);
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#D6CEBE] hover:border-[#14532D] text-[#1C1917] rounded transition-colors cursor-pointer whitespace-nowrap"
                            >
                              {copiedId === `${msg.id}-esc` ? (
                                <>
                                  <Check
                                    className="w-3.5 h-3.5 text-[#14532D]"
                                    role="img"
                                    aria-label="تم نسخ ملخص الطلب"
                                  />
                                  <span>تم نسخ الملخص</span>
                                </>
                              ) : (
                                <>
                                  <Copy
                                    className="w-3.5 h-3.5"
                                    role="img"
                                    aria-label="أيقونة نسخ ملخص الطلب"
                                  />
                                  <span>نسخ ملخص الطلب</span>
                                </>
                              )}
                            </button>
                          </div>

                          <dl className="space-y-1.5 text-xs text-[#292524] mb-3">
                            <div className="flex flex-wrap gap-2">
                              <dt className="font-semibold text-[#57534E]">الجهة المعنية:</dt>
                              <dd>{msg.meta.escalationSummary.department}</dd>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <dt className="font-semibold text-[#57534E]">موضوع الطلب:</dt>
                              <dd>{msg.meta.escalationSummary.subject}</dd>
                            </div>
                          </dl>

                          {msg.meta.escalationSummary.points.length > 0 && (
                            <ol className="space-y-1.5 text-xs text-[#292524] border-t border-[#E2DDD5] pt-3">
                              {msg.meta.escalationSummary.points.map((pt, i) => (
                                <li key={i} className="flex items-start gap-2 leading-relaxed">
                                  <span className="font-mono tabular-nums text-[#78350F] font-medium">
                                    {i + 1}.
                                  </span>
                                  <span>{pt}</span>
                                </li>
                              ))}
                            </ol>
                          )}

                          {msg.meta.escalationSummary.officialUrl && (
                            <div className="mt-3 pt-3 border-t border-[#E2DDD5]">
                              <a
                                href={msg.meta.escalationSummary.officialUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14532D] hover:underline"
                              >
                                <span>الانتقال إلى بوابة التقديم والشكاوى الرسمية</span>
                                <ExternalLink
                                  className="w-3.5 h-3.5"
                                  role="img"
                                  aria-label="رابط خارجي يفتح في نافذة جديدة"
                                />
                              </a>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Grounded Sources Line */}
                      {msg.meta?.sourcesUsed && msg.meta.sourcesUsed.length > 0 && (
                        <div className="mt-4 pt-3 border-t border-[#EFECE6] flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#57534E]">
                          <FileText
                            className="w-3.5 h-3.5 text-[#78716C] shrink-0"
                            role="img"
                            aria-label="أيقونة وثيقة المصدر المعتمد"
                          />
                          <span>المصدر المعتمد:</span>
                          {msg.meta.sourcesUsed.map((src, sIdx) => {
                            const matchedId = findRecordIdByLabel(src);
                            return (
                              <React.Fragment key={`${src}-${sIdx}`}>
                                {sIdx > 0 && <span aria-hidden="true">·</span>}
                                {matchedId ? (
                                  <button
                                    type="button"
                                    onClick={() => onOpenKnowledgeBase(matchedId)}
                                    className="text-[#14532D] hover:underline cursor-pointer text-right"
                                  >
                                    {src}
                                  </button>
                                ) : (
                                  <span className="text-[#292524]">{src}</span>
                                )}
                              </React.Fragment>
                            );
                          })}
                        </div>
                      )}

                      {/* Quick Follow-Up Choices (for clarifying questions) */}
                      {isLastAssistant &&
                        !isLoading &&
                        msg.meta?.suggestedFollowUps &&
                        msg.meta.suggestedFollowUps.length > 0 && (
                          <div className="mt-4 pt-3 border-t border-[#EFECE6] flex flex-wrap gap-2">
                            {msg.meta.suggestedFollowUps.map((option) => (
                              <button
                                key={option}
                                type="button"
                                onClick={() => onSendMessage(option)}
                                className="px-3.5 py-2 text-xs font-medium text-[#1C1917] bg-[#F8F7F4] border border-[#D6CEBE] hover:border-[#14532D] hover:text-[#14532D] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                              >
                                {option}
                              </button>
                            ))}
                          </div>
                        )}
                    </article>
                  );
                })}

                {/* Loading Skeleton */}
                {isLoading && (
                  <div
                    className="bg-white border border-[#E2DDD5] rounded-lg px-5 py-5"
                    aria-live="polite"
                    aria-busy="true"
                  >
                    <div className="flex items-center gap-2 text-xs text-[#57534E] pb-3 mb-3 border-b border-[#EFECE6]">
                      <span className="font-semibold text-[#1C1917]">المساعد الرقمي الرسمي</span>
                      <span aria-hidden="true">·</span>
                      <span>جارٍ مراجعة السجلات المعتمدة وصياغة الإجابة...</span>
                    </div>
                    <div className="space-y-2.5 max-w-xl animate-pulse">
                      <div className="h-3.5 bg-[#EFECE6] rounded w-3/4" />
                      <div className="h-3.5 bg-[#EFECE6] rounded w-full" />
                      <div className="h-3.5 bg-[#EFECE6] rounded w-2/3" />
                    </div>
                  </div>
                )}

                {errorMessage && !isLoading && (
                  <div
                    role="alert"
                    aria-live="assertive"
                    className="bg-[#FFF7F5] border border-[#9A3412]/30 rounded-lg px-4 py-3 text-xs text-[#9A3412] flex items-start gap-2"
                  >
                    <AlertTriangle
                      className="w-4 h-4 shrink-0 mt-0.5"
                      role="img"
                      aria-label="أيقونة تنبيه خطأ"
                    />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>

        {/* Composer Footer */}
        <div className="border-t border-[#E2DDD5] bg-white px-4 sm:px-8 py-3.5">
          <div className="max-w-3xl mx-auto">
            {/* Client-Side Privacy Guard Banner */}
            {showPrivacyGuard && (
              <div
                role="alert"
                aria-live="assertive"
                className="mb-3 px-3.5 py-2.5 bg-[#FAF5EB] border border-[#D6CEBE] rounded-md flex flex-wrap items-center justify-between gap-2 text-xs text-[#78350F]"
              >
                <div className="flex items-center gap-2">
                  <ShieldAlert
                    className="w-4 h-4 shrink-0"
                    role="img"
                    aria-label="أيقونة تحذير حماية الخصوصية"
                  />
                  <span>
                    تنبيه خصوصية: يُنصح بعدم إدخال رقم الهوية الكامل أو كلمات المرور داخل المحادثة
                    العامة.
                  </span>
                </div>
                {hasNineDigitId && (
                  <button
                    type="button"
                    onClick={handleRedactSensitive}
                    className="px-2.5 py-1 bg-white border border-[#D6CEBE] hover:border-[#78350F] rounded font-medium text-[#78350F] whitespace-nowrap cursor-pointer"
                  >
                    إخفاء الرقم تلقائياً
                  </button>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex items-end gap-2.5">
              <div className="flex-1 relative">
                <label htmlFor="assistant-composer" className="sr-only">
                  اكتب استفسارك هنا
                </label>
                <textarea
                  id="assistant-composer"
                  ref={textareaRef}
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="اكتب استفسارك حول خدمات الوزارة أو المديريات (بالعربية أو الإنجليزية)..."
                  disabled={isLoading}
                  className="w-full resize-none rounded-lg border border-[#D6CEBE] bg-[#F8F7F4] focus:bg-white focus:border-[#14532D] px-4 py-3 text-[15px] text-[#1C1917] placeholder:text-[#78716C] leading-relaxed transition-colors disabled:opacity-60"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="min-h-[46px] px-5 py-2.5 bg-[#14532D] hover:bg-[#166534] disabled:bg-[#A8A29E] text-white text-sm font-medium rounded-lg transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
              >
                <span>إرسال</span>
                <SendHorizontal
                  className="w-4 h-4 rotate-180"
                  role="img"
                  aria-label="أيقونة إرسال الاستفسار"
                />
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};
