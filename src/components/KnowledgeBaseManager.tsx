import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpLeft,
  Check,
  Download,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { TRIAGE_CATEGORIES } from '../data/defaultKnowledgeBase';
import type { KnowledgeRecord, PortalSettings, TriageCategory } from '../types';

interface KnowledgeBaseManagerProps {
  records: KnowledgeRecord[];
  portalSettings: PortalSettings;
  initialSelectedId?: string | null;
  onSaveRecords: (records: KnowledgeRecord[]) => void;
  onSavePortalSettings: (settings: PortalSettings) => void;
  onResetDefaults: () => void;
  onTestRecordInChat: (record: KnowledgeRecord) => void;
}

type CategoryFilter = 'الكل' | Exclude<TriageCategory, 'عام / خارج النطاق'>;

export const KnowledgeBaseManager: React.FC<KnowledgeBaseManagerProps> = ({
  records,
  portalSettings,
  initialSelectedId,
  onSaveRecords,
  onSavePortalSettings,
  onResetDefaults,
  onTestRecordInChat,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('الكل');
  const [selectedId, setSelectedId] = useState<string>(
    initialSelectedId || records[0]?.id || ''
  );
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (initialSelectedId) {
      setSelectedId(initialSelectedId);
    }
  }, [initialSelectedId]);

  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      const matchesCat = categoryFilter === 'الكل' || rec.category === categoryFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        rec.title.toLowerCase().includes(q) ||
        rec.refNumber.toLowerCase().includes(q) ||
        rec.content.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [records, categoryFilter, searchQuery]);

  const activeRecord =
    records.find((r) => r.id === selectedId) || filteredRecords[0] || null;

  const activeCount = records.filter((r) => r.active).length;

  const triggerSavedFeedback = () => {
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 1800);
  };

  const updateRecord = (id: string, patch: Partial<KnowledgeRecord>) => {
    const next = records.map((rec) => (rec.id === id ? { ...rec, ...patch } : rec));
    onSaveRecords(next);
    triggerSavedFeedback();
  };

  const handleAddRecord = () => {
    const today = new Date().toISOString().slice(0, 10);
    const num = String(records.length + 1).padStart(2, '0');
    const newRecord: KnowledgeRecord = {
      id: `kb-custom-${Date.now()}`,
      refNumber: `تعميم-${num}`,
      title: 'تعميم أو إجراء رسمي جديد',
      category:
        categoryFilter === 'الكل' ? 'امتحانات وثانوية عامة' : categoryFilter,
      updatedAt: today,
      officialUrl: portalSettings.officialPortalUrl,
      active: true,
      content:
        'أدرج هنا النص الرسمي المعتمد للتعميم أو الإجراء، شاملاً المستندات المطلوبة وجهة التقديم والخطوة التالية والتواريخ المعتمدة إن وجدت.',
    };
    onSaveRecords([newRecord, ...records]);
    setSelectedId(newRecord.id);
    triggerSavedFeedback();
  };

  const handleDeleteRecord = (id: string) => {
    const remaining = records.filter((r) => r.id !== id);
    onSaveRecords(remaining);
    if (selectedId === id) {
      setSelectedId(remaining[0]?.id || '');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const cleanName = file.name.replace(/\.(txt|md|json)$/i, '');
      const today = new Date().toISOString().slice(0, 10);
      const newRecord: KnowledgeRecord = {
        id: `kb-upload-${Date.now()}`,
        refNumber: `مرفق-${String(records.length + 1).padStart(2, '0')}`,
        title: cleanName || 'ملف تعميم مرفق',
        category:
          categoryFilter === 'الكل' ? 'امتحانات وثانوية عامة' : categoryFilter,
        updatedAt: today,
        officialUrl: portalSettings.officialPortalUrl,
        active: true,
        content: text.trim().slice(0, 12000),
      };
      onSaveRecords([newRecord, ...records]);
      setSelectedId(newRecord.id);
      setUploadNotice(`تم استيراد الملف "${file.name}" وتفعيله فوراً في قاعدة المعرفة.`);
      setTimeout(() => setUploadNotice(null), 4000);
    } catch {
      setUploadNotice('تعذّر قراءة الملف. يرجى استخدام ملف نصي (.txt أو .md).');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleExportJson = () => {
    const payload = JSON.stringify({ portalSettings, records }, null, 2);
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mohe-gaza-knowledge-base-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E2DDD5] pb-6">
        <div>
          <p className="text-xs text-[#57534E] mb-1.5">
            المصدر الوحيد للحقيقة <span aria-hidden="true">·</span>{' '}
            <span className="font-mono tabular-nums">{activeCount}</span> سجل نشط من أصل{' '}
            <span className="font-mono tabular-nums">{records.length}</span>
          </p>
          <h1 className="text-3xl font-bold text-[#1C1917]">إدارة قاعدة المعرفة المعتمدة</h1>
          <p className="mt-2 text-sm text-[#57534E] max-w-2xl leading-relaxed">
            أي تعديل أو تعميم جديد تضيفه هنا ينعكس فوراً على ردود المساعد الرقمي، بينما يمتنع
            المساعد عن اختلاق أي مواعيد أو رسوم غير واردة صراحةً في هذه السجلات.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.md,.json"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3.5 py-2 text-xs font-medium text-[#1C1917] bg-white border border-[#D6CEBE] hover:border-[#14532D] rounded-md inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" role="img" aria-label="أيقونة رفع ملف" />
            <span>رفع ملف تعميم</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="px-3.5 py-2 text-xs font-medium text-[#1C1917] bg-white border border-[#D6CEBE] hover:border-[#14532D] rounded-md inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" role="img" aria-label="أيقونة تصدير السجل" />
            <span>تصدير السجل</span>
          </button>
          <button
            type="button"
            onClick={onResetDefaults}
            className="px-3.5 py-2 text-xs font-medium text-[#57534E] bg-white border border-[#D6CEBE] hover:border-[#78350F] hover:text-[#78350F] rounded-md inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" role="img" aria-label="أيقونة استعادة الافتراضي" />
            <span>استعادة الافتراضي</span>
          </button>
          <button
            type="button"
            onClick={handleAddRecord}
            className="px-4 py-2 text-xs font-medium text-white bg-[#14532D] hover:bg-[#166534] rounded-md inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" role="img" aria-label="أيقونة إضافة سجل جديد" />
            <span>إضافة تعميم / سجل</span>
          </button>
        </div>
      </div>

      {uploadNotice && (
        <div
          role="status"
          aria-live="polite"
          className="px-4 py-3 bg-[#F0F7F2] border border-[#14532D]/30 rounded-md text-xs text-[#14532D]"
        >
          {uploadNotice}
        </div>
      )}

      {/* Official Portal URLs Configuration */}
      <section className="bg-white border border-[#E2DDD5] rounded-lg p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-sans text-sm font-semibold text-[#1C1917]">
            الروابط الرسمية المعتمدة (تُستخدم تلقائياً في بروتوكول غياب المعلومة والتصعيد)
          </h2>
          {savedFeedback && (
            <span
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#14532D]"
            >
              <Check className="w-3.5 h-3.5" role="img" aria-label="أيقونة تأكيد الحفظ" />
              <span>تم الحفظ تلقائياً</span>
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="portal-official-url"
              className="block text-xs font-medium text-[#57534E] mb-1.5"
            >
              رابط المنصة الرسمية للوزارة
            </label>
            <input
              id="portal-official-url"
              type="url"
              dir="ltr"
              value={portalSettings.officialPortalUrl}
              onChange={(e) => {
                onSavePortalSettings({
                  ...portalSettings,
                  officialPortalUrl: e.target.value,
                });
                triggerSavedFeedback();
              }}
              className="w-full px-3 py-2 text-xs font-mono bg-[#F8F7F4] border border-[#D6CEBE] focus:bg-white focus:border-[#14532D] rounded-md text-[#1C1917]"
            />
          </div>
          <div>
            <label
              htmlFor="portal-complaints-url"
              className="block text-xs font-medium text-[#57534E] mb-1.5"
            >
              رابط بوابة الشكاوى والتظلمات
            </label>
            <input
              id="portal-complaints-url"
              type="url"
              dir="ltr"
              value={portalSettings.complaintsPortalUrl}
              onChange={(e) => {
                onSavePortalSettings({
                  ...portalSettings,
                  complaintsPortalUrl: e.target.value,
                });
                triggerSavedFeedback();
              }}
              className="w-full px-3 py-2 text-xs font-mono bg-[#F8F7F4] border border-[#D6CEBE] focus:bg-white focus:border-[#14532D] rounded-md text-[#1C1917]"
            />
          </div>
          <div>
            <label
              htmlFor="portal-elearning-url"
              className="block text-xs font-medium text-[#57534E] mb-1.5"
            >
              رابط بوابة التعليم الإلكتروني
            </label>
            <input
              id="portal-elearning-url"
              type="url"
              dir="ltr"
              value={portalSettings.elearningPortalUrl}
              onChange={(e) => {
                onSavePortalSettings({
                  ...portalSettings,
                  elearningPortalUrl: e.target.value,
                });
                triggerSavedFeedback();
              }}
              className="w-full px-3 py-2 text-xs font-mono bg-[#F8F7F4] border border-[#D6CEBE] focus:bg-white focus:border-[#14532D] rounded-md text-[#1C1917]"
            />
          </div>
        </div>
      </section>

      {/* Search & Category Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative w-full lg:w-80">
          <Search
            className="w-4 h-4 text-[#78716C] absolute top-1/2 -translate-y-1/2 right-3 pointer-events-none"
            role="img"
            aria-label="أيقونة البحث في السجلات"
          />
          <input
            type="search"
            aria-label="بحث في العناوين أو أرقام التعاميم"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث في العناوين أو أرقام التعاميم..."
            className="w-full pr-9 pl-3 py-2 text-sm bg-white border border-[#D6CEBE] focus:border-[#14532D] rounded-md text-[#1C1917] placeholder:text-[#78716C]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#EFECE6] rounded-md overflow-x-auto">
          {(['الكل', ...TRIAGE_CATEGORIES] as CategoryFilter[]).map((cat) => {
            const isActive = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Master-Detail Knowledge Base Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Records List */}
        <div className="lg:col-span-5 bg-white border border-[#E2DDD5] rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E2DDD5] bg-[#F8F7F4] flex items-center justify-between text-xs text-[#57534E]">
            <span className="font-medium text-[#1C1917]">السجلات والوثائق المعتمدة</span>
            <span className="font-mono tabular-nums">{filteredRecords.length} سجل</span>
          </div>

          {filteredRecords.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-[#57534E] mb-3">
                لا توجد سجلات مطابقة لمعايير البحث الحالية.
              </p>
              <button
                type="button"
                onClick={handleAddRecord}
                className="px-4 py-2 text-xs font-medium text-white bg-[#14532D] hover:bg-[#166534] rounded-md cursor-pointer"
              >
                إضافة أول سجل في هذا التصنيف
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#EFECE6] max-h-[640px] overflow-y-auto">
              {filteredRecords.map((rec) => {
                const isSelected = activeRecord?.id === rec.id;
                return (
                  <li key={rec.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(rec.id)}
                      className={`w-full text-right px-4 py-3.5 transition-colors cursor-pointer block ${
                        isSelected ? 'bg-[#14532D]/6' : 'hover:bg-[#FAF9F6]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#57534E] mb-1">
                        <span className="font-mono tabular-nums">{rec.refNumber}</span>
                        <span>
                          {rec.active ? (
                            <span className="text-[#14532D] font-medium">نشط</span>
                          ) : (
                            <span className="text-[#78716C]">موقوف مؤقتاً</span>
                          )}
                          <span aria-hidden="true"> · </span>
                          <span className="font-mono tabular-nums">{rec.updatedAt}</span>
                        </span>
                      </div>
                      <div
                        className={`text-sm font-semibold leading-snug ${
                          isSelected ? 'text-[#14532D]' : 'text-[#1C1917]'
                        }`}
                      >
                        {rec.title}
                      </div>
                      <div className="text-xs text-[#57534E] mt-1">{rec.category}</div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Record Detail Editor */}
        <div className="lg:col-span-7 bg-white border border-[#E2DDD5] rounded-lg p-6">
          {!activeRecord ? (
            <div className="py-16 text-center text-sm text-[#57534E]">
              اختر سجلاً من القائمة لتعديله أو أضف تعميماً جديداً.
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EFECE6]">
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-[#1C1917] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={activeRecord.active}
                      onChange={(e) =>
                        updateRecord(activeRecord.id, { active: e.target.checked })
                      }
                      className="w-4 h-4 accent-[#14532D] cursor-pointer"
                    />
                    <span>
                      {activeRecord.active
                        ? 'مفعّل في قاعدة المعرفة'
                        : 'غير مفعّل (مستبعد من إجابات المساعد)'}
                    </span>
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onTestRecordInChat(activeRecord)}
                    className="px-3 py-1.5 text-xs font-medium text-[#14532D] bg-[#F0F7F2] hover:bg-[#E1EFE5] rounded-md inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                  >
                    <span>اختبار في المساعد</span>
                    <ArrowUpLeft
                      className="w-3.5 h-3.5"
                      role="img"
                      aria-label="أيقونة اختبار السجل في المحادثة"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteRecord(activeRecord.id)}
                    className="px-3 py-1.5 text-xs font-medium text-[#9A3412] hover:bg-[#FFF7F5] rounded-md inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" role="img" aria-label="أيقونة حذف السجل" />
                    <span>حذف</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="rec-title"
                    className="block text-xs font-medium text-[#57534E] mb-1.5"
                  >
                    عنوان التعميم أو الدليل الإجرائي
                  </label>
                  <input
                    id="rec-title"
                    type="text"
                    value={activeRecord.title}
                    onChange={(e) =>
                      updateRecord(activeRecord.id, { title: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F8F7F4] border border-[#D6CEBE] focus:bg-white focus:border-[#14532D] rounded-md text-[#1C1917]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="rec-category"
                    className="block text-xs font-medium text-[#57534E] mb-1.5"
                  >
                    التصنيف الرسمي
                  </label>
                  <select
                    id="rec-category"
                    value={activeRecord.category}
                    onChange={(e) =>
                      updateRecord(activeRecord.id, {
                        category: e.target.value as Exclude<
                          TriageCategory,
                          'عام / خارج النطاق'
                        >,
                      })
                    }
                    className="w-full px-3 py-2 text-sm bg-[#F8F7F4] border border-[#D6CEBE] focus:bg-white focus:border-[#14532D] rounded-md text-[#1C1917]"
                  >
                    {TRIAGE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="rec-ref"
                      className="block text-xs font-medium text-[#57534E] mb-1.5"
                    >
                      رقم المرجع
                    </label>
                    <input
                      id="rec-ref"
                      type="text"
                      value={activeRecord.refNumber}
                      onChange={(e) =>
                        updateRecord(activeRecord.id, { refNumber: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs font-mono bg-[#F8F7F4] border border-[#D6CEBE] focus:bg-white focus:border-[#14532D] rounded-md text-[#1C1917]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="rec-date"
                      className="block text-xs font-medium text-[#57534E] mb-1.5"
                    >
                      تاريخ التحديث
                    </label>
                    <input
                      id="rec-date"
                      type="date"
                      dir="ltr"
                      value={activeRecord.updatedAt}
                      onChange={(e) =>
                        updateRecord(activeRecord.id, { updatedAt: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-[#F8F7F4] border border-[#D6CEBE] focus:bg-white focus:border-[#14532D] rounded-md text-[#1C1917]"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="rec-url"
                    className="block text-xs font-medium text-[#57534E] mb-1.5"
                  >
                    الرابط الرسمي للوثيقة (اختياري)
                  </label>
                  <input
                    id="rec-url"
                    type="url"
                    dir="ltr"
                    value={activeRecord.officialUrl || ''}
                    onChange={(e) =>
                      updateRecord(activeRecord.id, { officialUrl: e.target.value })
                    }
                    className="w-full px-3 py-2 text-xs font-mono bg-[#F8F7F4] border border-[#D6CEBE] focus:bg-white focus:border-[#14532D] rounded-md text-[#1C1917]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="rec-content"
                      className="text-xs font-medium text-[#57534E]"
                    >
                      النص الرسمي المعتمد (المستندات المطلوبة، جهة التقديم، الخطوات، التواريخ المعتمدة)
                    </label>
                    <span className="font-mono tabular-nums text-[11px] text-[#78716C]">
                      {activeRecord.content.length} حرف
                    </span>
                  </div>
                  <textarea
                    id="rec-content"
                    rows={12}
                    value={activeRecord.content}
                    onChange={(e) =>
                      updateRecord(activeRecord.id, { content: e.target.value })
                    }
                    className="w-full px-3.5 py-3 text-sm leading-relaxed bg-[#F8F7F4] border border-[#D6CEBE] focus:bg-white focus:border-[#14532D] rounded-md text-[#1C1917]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
