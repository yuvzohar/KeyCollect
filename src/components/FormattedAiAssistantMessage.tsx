import React, { useMemo } from 'react';
import { Sparkles } from 'lucide-react';

export function FormattedAiAssistantMessage({ content, isLight, isRTL }: { content: string, isLight: boolean, isRTL: boolean }) {
  const renderedElements = useMemo(() => {
    if (!content) return null;
    const lines = content.split('\n');
    const elements: React.ReactNode[] = [];
    let currentParagraph: string[] = [];

    const flushParagraph = (keyPrefix: string) => {
      if (currentParagraph.length > 0) {
        const text = currentParagraph.join(' ').trim();
        if (text) {
          elements.push(
            <p key={`${keyPrefix}-${elements.length}`} className={`text-xs sm:text-[13px] leading-relaxed font-normal ${isLight ? 'text-[#1c291e]' : 'text-[#d6e3d7]'}`}>
              {formatInlineText(text, isLight)}
            </p>
          );
        }
        currentParagraph = [];
      }
    };

    let tableRows: string[][] = [];
    const flushTable = (keyPrefix: string) => {
      if (tableRows.length > 0) {
        elements.push(
          <div key={`table-${keyPrefix}-${elements.length}`} className="my-2.5 overflow-x-auto rounded-xl border border-[#2ecc71]/25 bg-[#0e150f]/60 shadow-sm">
            <table className="w-full text-left text-xs border-collapse">
              <tbody>
                {tableRows.map((row, rIdx) => {
                  if (row.every(c => c.trim().match(/^:?-+:?$/))) return null; // Divider row
                  return (
                    <tr key={`tr-${rIdx}`} className={`border-b border-[#3d4a3e]/20 ${rIdx % 2 === 0 ? 'bg-white/[0.02]' : 'bg-transparent'}`}>
                      {row.map((cell, cIdx) => (
                        <td key={`td-${cIdx}`} className={`p-2.5 text-xs ${cIdx === 0 ? 'font-bold text-[#869486] w-1/3' : 'text-white'}`}>
                          {formatInlineText(cell.trim(), isLight)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        );
        tableRows = [];
      }
    };

    lines.forEach((line, idx) => {
      const trimmed = line.trim();

      // Table row (starts and ends with | or contains |)
      if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
        flushParagraph(`table-pre-${idx}`);
        const cells = trimmed.split('|').slice(1, -1);
        tableRows.push(cells);
        return;
      } else {
        flushTable(`flush-tbl-${idx}`);
      }

      if (!trimmed) {
        flushParagraph(`empty-${idx}`);
        return;
      }

      // Title header (###)
      if (trimmed.startsWith('### ')) {
        flushParagraph(`h3-pre-${idx}`);
        const headerText = trimmed.replace(/^###\s+/, '');
        elements.push(
          <div key={`h3-${idx}`} className={`pt-1 pb-1.5 border-b mb-2 mt-2 ${isLight ? 'border-[#2ecc71]/20' : 'border-[#2ecc71]/25'}`}>
            <h3 className={`text-xs sm:text-sm font-black tracking-tight ${isLight ? 'text-[#0f5424]' : 'text-[#2ecc71]'} flex items-center gap-1.5`}>
              <Sparkles size={14} className="text-[#2ecc71] shrink-0" />
              <span>{formatInlineText(headerText, isLight)}</span>
            </h3>
          </div>
        );
        return;
      }

      // Subsection header (####)
      if (trimmed.startsWith('#### ')) {
        flushParagraph(`h4-pre-${idx}`);
        const subheaderText = trimmed.replace(/^####\s+/, '');
        elements.push(
          <div key={`h4-${idx}`} className="mt-3 mb-1.5">
            <h4 className={`text-[11px] sm:text-xs font-black uppercase tracking-wider ${isLight ? 'text-[#1a3821]' : 'text-[#a1e8b9]'}`}>
              {formatInlineText(subheaderText, isLight)}
            </h4>
          </div>
        );
        return;
      }

      // Horizontal separator (---)
      if (trimmed === '---' || trimmed === '***') {
        flushParagraph(`hr-${idx}`);
        elements.push(<hr key={`hr-${idx}`} className="my-3 border-t border-[#3d4a3e]/30" />);
        return;
      }

      // Blockquote / Tip (> ...)
      if (trimmed.startsWith('> ')) {
        flushParagraph(`quote-pre-${idx}`);
        const quoteText = trimmed.replace(/^>\s+/, '');
        elements.push(
          <div key={`quote-${idx}`} className={`p-3 my-2 rounded-xl border flex items-start gap-2 text-xs leading-relaxed ${
            isLight ? 'bg-[#2ecc71]/10 border-[#2ecc71]/30 text-[#0f5424]' : 'bg-[#2ecc71]/10 border-[#2ecc71]/25 text-[#9be4b4]'
          }`}>
            <span className="shrink-0 font-black">💡</span>
            <div className="font-medium">{formatInlineText(quoteText, isLight)}</div>
          </div>
        );
        return;
      }

      // Numbered List Item (1. ...)
      const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
      if (numMatch) {
        flushParagraph(`num-pre-${idx}`);
        const num = numMatch[1];
        const itemText = numMatch[2];
        elements.push(
          <div key={`num-${idx}`} className={`p-2.5 my-1.5 rounded-xl border flex items-start gap-2.5 transition-colors ${
            isLight ? 'bg-slate-50/80 border-slate-200/80 hover:bg-slate-100/80' : 'bg-[#152016]/90 border-[#3d4a3e]/30 hover:bg-[#1a281c]'
          }`}>
            <span className="w-5 h-5 rounded-full bg-[#2ecc71] text-[#0a110b] font-black text-[10px] flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
              {num}
            </span>
            <div className={`text-xs sm:text-[12.5px] leading-relaxed font-normal flex-1 ${isLight ? 'text-[#1f2e22]' : 'text-[#d6e3d7]'}`}>
              {formatInlineText(itemText, isLight)}
            </div>
          </div>
        );
        return;
      }

      // Bullet List Item (- ... or * ...)
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        flushParagraph(`bullet-pre-${idx}`);
        const bulletText = trimmed.replace(/^[-*]\s+/, '');
        elements.push(
          <div key={`bullet-${idx}`} className="flex items-start gap-2 my-1 pl-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#2ecc71] shrink-0 mt-1.5" />
            <div className={`text-xs sm:text-[12.5px] leading-relaxed font-normal flex-1 ${isLight ? 'text-[#1f2e22]' : 'text-[#d6e3d7]'}`}>
              {formatInlineText(bulletText, isLight)}
            </div>
          </div>
        );
        return;
      }

      // Regular sentence / paragraph accumulator
      currentParagraph.push(line);
    });

    flushTable('final');
    flushParagraph('final');
    return elements;
  }, [content, isLight]);

  return (
    <div className="space-y-1.5" style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
      {renderedElements}
    </div>
  );
}

// Inline formatting helper for **bold** and `code` markers
export function formatInlineText(text: string, isLight: boolean): React.ReactNode {
  const parts = text.split(/(\*\*.*?\*\*|\$\$.*?\$\$|`.*?`)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={`bold-${index}`} className={`font-black ${isLight ? 'text-[#0a1a0f]' : 'text-white'}`}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    if ((part.startsWith('$$') && part.endsWith('$$')) || (part.startsWith('`') && part.endsWith('`'))) {
      const codeContent = part.startsWith('$$') ? part.slice(2, -2) : part.slice(1, -1);
      return (
        <span key={`code-${index}`} className="inline-block font-mono font-bold text-[11px] px-1.5 py-0.5 my-0.5 rounded-md bg-[#2ecc71]/15 text-[#2ecc71] border border-[#2ecc71]/25">
          {codeContent}
        </span>
      );
    }
    return <React.Fragment key={`text-${index}`}>{part}</React.Fragment>;
  });
}
export default FormattedAiAssistantMessage;
