import React from 'react';

interface FormattedMessageProps {
  text: string;
}

function isMostlyLatin(text: string): boolean {
  const arabicChars = (text.match(/[\u0600-\u06FF]/g) || []).length;
  const latinChars = (text.match(/[A-Za-z]/g) || []).length;
  return latinChars > arabicChars * 1.4;
}

function renderInline(line: string, keyPrefix: string): React.ReactNode[] {
  // Split by markdown bold **...** or URLs https://...
  const tokenRegex = /(\*\*[^*]+\*\*|https?:\/\/[^\s)»"']+)/g;
  const parts = line.split(tokenRegex);

  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={key} className="font-semibold text-[#1C1917]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (/^https?:\/\//.test(part)) {
      const cleanUrl = part.replace(/[.,،؛:]+$/, '');
      const trailing = part.slice(cleanUrl.length);
      return (
        <React.Fragment key={key}>
          <a
            href={cleanUrl}
            target="_blank"
            rel="noopener noreferrer"
            dir="ltr"
            className="inline-block font-mono text-[13px] text-[#14532D] underline decoration-[#14532D]/40 underline-offset-4 hover:decoration-[#14532D] transition-colors break-all"
          >
            {cleanUrl}
          </a>
          {trailing}
        </React.Fragment>
      );
    }
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

export const FormattedMessage: React.FC<FormattedMessageProps> = ({ text }) => {
  const ltr = isMostlyLatin(text);
  const lines = text.split(/\r?\n/);

  const blocks: React.ReactNode[] = [];
  let listItems: Array<{ ordered: boolean; marker: string; content: string }> = [];

  const flushList = (keyIdx: number) => {
    if (listItems.length === 0) return;
    const isOrdered = listItems[0].ordered;
    if (isOrdered) {
      blocks.push(
        <ol key={`ol-${keyIdx}`} className="my-2.5 space-y-2 list-none ps-0">
          {listItems.map((item, i) => (
            <li key={i} className="flex items-start gap-2.5 text-[15px] leading-[1.75] text-[#292524]">
              <span className="font-mono tabular-nums text-xs font-medium text-[#14532D] bg-[#14532D]/8 px-1.5 py-0.5 rounded shrink-0 mt-1">
                {item.marker}
              </span>
              <span className="flex-1">{renderInline(item.content, `ol-${keyIdx}-${i}`)}</span>
            </li>
          ))}
        </ol>
      );
    } else {
      blocks.push(
        <ul key={`ul-${keyIdx}`} className="my-2.5 space-y-1.5 list-none ps-0">
          {listItems.map((item, i) => (
            <li key={i} className="flex items-start gap-2.5 text-[15px] leading-[1.75] text-[#292524]">
              <span className="text-[#78350F] mt-[3px] shrink-0" aria-hidden="true">
                •
              </span>
              <span className="flex-1">{renderInline(item.content, `ul-${keyIdx}-${i}`)}</span>
            </li>
          ))}
        </ul>
      );
    }
    listItems = [];
  };

  lines.forEach((rawLine, index) => {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushList(index);
      return;
    }

    const orderedMatch = trimmed.match(/^([0-9\u0660-\u0669]+)[.)\-]\s+(.+)$/);
    const bulletMatch = trimmed.match(/^[-*•]\s+(.+)$/);

    if (orderedMatch) {
      if (listItems.length > 0 && !listItems[0].ordered) {
        flushList(index);
      }
      listItems.push({
        ordered: true,
        marker: orderedMatch[1],
        content: orderedMatch[2],
      });
    } else if (bulletMatch) {
      if (listItems.length > 0 && listItems[0].ordered) {
        flushList(index);
      }
      listItems.push({
        ordered: false,
        marker: '•',
        content: bulletMatch[1],
      });
    } else {
      flushList(index);
      blocks.push(
        <p key={`p-${index}`} className="text-[15px] leading-[1.75] text-[#292524] my-1.5">
          {renderInline(trimmed, `p-${index}`)}
        </p>
      );
    }
  });

  flushList(lines.length);

  return (
    <div dir={ltr ? 'ltr' : 'rtl'} className={`max-w-2xl ${ltr ? 'text-left' : 'text-right'}`}>
      {blocks}
    </div>
  );
};
