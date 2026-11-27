import React from 'react';
import { ArrowUpLeft, ExternalLink } from 'lucide-react';
import { GAZZA_DIRECTORATES, TRIAGE_CATEGORIES } from '../data/defaultKnowledgeBase';
import type { KnowledgeRecord, PortalSettings } from '../types';

interface ServicesDirectoryProps {
  records: KnowledgeRecord[];
  portalSettings: PortalSettings;
  onAskAboutTopic: (prompt: string) => void;
  onOpenKnowledgeRecord: (recordId: string) => void;
}

const SERVICE_DESKS = [
  'قسم الامتحانات والثانوية العامة',
  'قسم القبول والتسجيل والنقل',
  'قسم الشهادات والتصديق',
  'قسم الشؤون الإدارية والموظفين',
  'وحدة الشكاوى وخدمة الجمهور',
];

export const ServicesDirectory: React.FC<ServicesDirectoryProps> = ({
  records,
  portalSettings,
  onAskAboutTopic,
  onOpenKnowledgeRecord,
}) => {
  const activeRecords = records.filter((r) => r.active);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-8 sm:py-10 space-y-12">
      {/* Editorial Intro */}
      <section className="border-b border-[#E2DDD5] pb-8">
        <p className="text-xs text-[#57534E] mb-2">
          دليل مرجعي رسمي <span aria-hidden="true">·</span> وزارة التربية والتعليم – قطاع غزة
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#1C1917] leading-tight">
          دليل الخدمات والمديريات التعليمية
        </h1>
        <p className="mt-3 text-[15px] text-[#57534E] max-w-2xl leading-relaxed">
          مرجع موحّد للمديريات التعليمية السبع والأقسام المختصة واللوائح الإجرائية المعتمدة في
          قاعدة المعرفة. يمكنك الاستفسار مباشرة عن أي إجراء عبر المساعد الرقمي.
        </p>

        {/* Official Portals Operational Strip */}
        <div className="mt-6 pt-5 border-t border-[#E2DDD5] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#57534E]">
          <span>الروابط الرسمية المعتمدة:</span>
          <a
            href={portalSettings.officialPortalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[#14532D] font-medium hover:underline"
          >
            <span>المنصة الرسمية للوزارة</span>
            <ExternalLink
              className="w-3.5 h-3.5"
              role="img"
              aria-label="رابط خارجي يفتح في نافذة جديدة"
            />
          </a>
          <span aria-hidden="true">·</span>
          <a
            href={portalSettings.complaintsPortalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[#14532D] font-medium hover:underline"
          >
            <span>بوابة الشكاوى والتظلمات</span>
            <ExternalLink
              className="w-3.5 h-3.5"
              role="img"
              aria-label="رابط خارجي يفتح في نافذة جديدة"
            />
          </a>
          <span aria-hidden="true">·</span>
          <a
            href={portalSettings.elearningPortalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[#14532D] font-medium hover:underline"
          >
            <span>بوابة التعليم الإلكتروني (روافد)</span>
            <ExternalLink
              className="w-3.5 h-3.5"
              role="img"
              aria-label="رابط خارجي يفتح في نافذة جديدة"
            />
          </a>
        </div>
      </section>

      {/* 7 Directorates Registry Table */}
      <section aria-labelledby="directorates-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <h2 id="directorates-heading" className="text-2xl font-bold text-[#1C1917]">
              مديريات التربية والتعليم السبع
            </h2>
            <p className="text-sm text-[#57534E] mt-1">
              المديريات المعتمدة لتلقي معاملات الجمهور والطلبة والمعلمين في قطاع غزة
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-[#57534E]">
            7 مديريات معتمدة
          </span>
        </div>

        <div className="bg-white border border-[#E2DDD5] rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-[#E2DDD5] bg-[#F8F7F4] text-xs font-medium text-[#57534E]">
                  <th className="py-3 px-4 w-14">الرقم</th>
                  <th className="py-3 px-4">المديرية التعليمية</th>
                  <th className="py-3 px-4">الأقسام المتاحة لخدمة الجمهور</th>
                  <th className="py-3 px-4 w-44 text-left">إجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {GAZZA_DIRECTORATES.map((dir, index) => (
                  <tr
                    key={dir}
                    className="hover:bg-[#FAF9F6] transition-colors text-sm text-[#1C1917]"
                  >
                    <td className="py-3.5 px-4 font-mono tabular-nums text-xs text-[#57534E]">
                      0{index + 1}
                    </td>
                    <td className="py-3.5 px-4 font-medium whitespace-nowrap">{dir}</td>
                    <td className="py-3.5 px-4 text-xs text-[#57534E] leading-relaxed">
                      {SERVICE_DESKS.join(' · ')}
                    </td>
                    <td className="py-3.5 px-4 text-left">
                      <button
                        type="button"
                        onClick={() =>
                          onAskAboutTopic(
                            `ما هي الخدمات والأقسام المتوفرة في ${dir} وكيف أراجعها لإتمام معاملة طالب؟`
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#14532D] hover:text-[#166534] whitespace-nowrap cursor-pointer"
                      >
                        <span>استفسر عن المديرية</span>
                        <ArrowUpLeft
                          className="w-3.5 h-3.5"
                          role="img"
                          aria-label="بدء الاستفسار عن المديرية"
                        />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Services Grouped by Official Triage Categories */}
      <section aria-labelledby="categories-directory-heading">
        <div className="mb-6">
          <h2 id="categories-directory-heading" className="text-2xl font-bold text-[#1C1917]">
            الأدلة الإجرائية المعتمدة حسب التصنيف
          </h2>
          <p className="text-sm text-[#57534E] mt-1">
            تُعرض هنا الوثائق النشطة حالياً في قاعدة المعرفة والتي يستند إليها المساعد الرقمي حصراً.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {TRIAGE_CATEGORIES.map((category, idx) => {
            const catRecords = activeRecords.filter((r) => r.category === category);
            return (
              <div
                key={category}
                className="bg-white border border-[#E2DDD5] rounded-lg p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#57534E] mb-2">
                    <span className="font-mono tabular-nums">0{idx + 1}</span>
                    <span>{catRecords.length} سجل معتمد</span>
                  </div>
                  <h3 className="text-lg font-semibold text-[#1C1917] mb-4">{category}</h3>

                  {catRecords.length === 0 ? (
                    <p className="text-sm text-[#78716C] py-3 border-t border-[#EFECE6]">
                      لا توجد وثائق نشطة مضافة ضمن هذا التصنيف حالياً.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[#EFECE6] border-t border-[#EFECE6]">
                      {catRecords.map((rec) => (
                        <li key={rec.id} className="py-3">
                          <div className="flex items-start justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => onOpenKnowledgeRecord(rec.id)}
                              className="text-right text-sm font-medium text-[#1C1917] hover:text-[#14532D] transition-colors cursor-pointer"
                            >
                              {rec.title}
                            </button>
                            <span className="font-mono tabular-nums text-[11px] text-[#78716C] shrink-0 mt-0.5">
                              {rec.refNumber}
                            </span>
                          </div>
                          <p className="text-xs text-[#57534E] mt-1 line-clamp-2 leading-relaxed">
                            {rec.content.replace(/\n+/g, ' ')}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-[#EFECE6] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      onAskAboutTopic(`أحتاج مساعدة بخصوص خدمات قسم (${category})، ما الإجراءات المعتمدة؟`)
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14532D] hover:text-[#166534] whitespace-nowrap cursor-pointer"
                  >
                    <span>اسأل المساعد في هذا التصنيف</span>
                    <ArrowUpLeft
                      className="w-3.5 h-3.5"
                      role="img"
                      aria-label="بدء الاستفسار في هذا التصنيف"
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
