import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface RichMessageTextProps {
  text: string;
}

function renderInline(line: string, keyPrefix: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold text-slate-900 dark:text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={`${keyPrefix}-c-${idx}`}
          dir="ltr"
          className="inline-block rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[13px] font-mono text-[#0F766E] dark:text-[#5EEAD4]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={`${keyPrefix}-i-${idx}`} className="italic text-slate-700 dark:text-slate-200">
          {token.slice(1, -1)}
        </em>
      );
    }
    lastIndex = regex.lastIndex;
    idx += 1;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }
  return parts;
}

function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div dir="ltr" className="my-3 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-950 text-slate-100">
      <div className="flex items-center justify-between border-b border-slate-800 px-3.5 py-2 text-xs text-slate-400">
        <span className="font-mono">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          aria-label="نسخ الكود"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'تم النسخ' : 'نسخ'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 text-[13px] leading-relaxed font-mono">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export const RichMessageText: React.FC<RichMessageTextProps> = ({ text }) => {
  const blocks: React.ReactNode[] = [];
  const fenceParts = text.split(/```/);

  fenceParts.forEach((segment, segIdx) => {
    if (segIdx % 2 === 1) {
      const firstNewline = segment.indexOf('\n');
      const language = firstNewline >= 0 ? segment.slice(0, firstNewline).trim() : '';
      const code = firstNewline >= 0 ? segment.slice(firstNewline + 1).replace(/\n$/, '') : segment;
      blocks.push(<CodeBlock key={`code-${segIdx}`} code={code} language={language} />);
      return;
    }

    const lines = segment.split('\n');
    let listBuffer: { type: 'ul' | 'ol'; items: string[] } | null = null;

    const flushList = (keySuffix: string) => {
      if (!listBuffer) return;
      if (listBuffer.type === 'ul') {
        blocks.push(
          <ul key={`ul-${segIdx}-${keySuffix}`} className="my-2 space-y-1.5 pr-5 list-disc text-slate-700 dark:text-slate-200">
            {listBuffer.items.map((item, i) => (
              <li key={i} className="leading-7">
                {renderInline(item, `ul-${segIdx}-${keySuffix}-${i}`)}
              </li>
            ))}
          </ul>
        );
      } else {
        blocks.push(
          <ol key={`ol-${segIdx}-${keySuffix}`} className="my-2 space-y-1.5 pr-5 list-decimal text-slate-700 dark:text-slate-200">
            {listBuffer.items.map((item, i) => (
              <li key={i} className="leading-7">
                {renderInline(item, `ol-${segIdx}-${keySuffix}-${i}`)}
              </li>
            ))}
          </ol>
        );
      }
      listBuffer = null;
    };

    lines.forEach((rawLine, lineIdx) => {
      const line = rawLine.trim();
      if (!line) {
        flushList(`${lineIdx}`);
        return;
      }

      if (line.startsWith('### ')) {
        flushList(`${lineIdx}`);
        blocks.push(
          <h4 key={`h4-${segIdx}-${lineIdx}`} className="mt-4 mb-1.5 text-[15px] font-semibold text-slate-900 dark:text-white">
            {renderInline(line.slice(4), `h4-${segIdx}-${lineIdx}`)}
          </h4>
        );
        return;
      }

      if (line.startsWith('## ')) {
        flushList(`${lineIdx}`);
        blocks.push(
          <h3 key={`h3-${segIdx}-${lineIdx}`} className="mt-4 mb-2 text-base font-bold text-slate-900 dark:text-white">
            {renderInline(line.slice(3), `h3-${segIdx}-${lineIdx}`)}
          </h3>
        );
        return;
      }

      if (line.startsWith('# ')) {
        flushList(`${lineIdx}`);
        blocks.push(
          <h2 key={`h2-${segIdx}-${lineIdx}`} className="mt-4 mb-2 text-lg font-bold text-slate-900 dark:text-white">
            {renderInline(line.slice(2), `h2-${segIdx}-${lineIdx}`)}
          </h2>
        );
        return;
      }

      if (/^[-*•]\s+/.test(line)) {
        const content = line.replace(/^[-*•]\s+/, '');
        if (!listBuffer || listBuffer.type !== 'ul') {
          flushList(`${lineIdx}`);
          listBuffer = { type: 'ul', items: [] };
        }
        listBuffer.items.push(content);
        return;
      }

      if (/^\d+[.)]\s+/.test(line)) {
        const content = line.replace(/^\d+[.)]\s+/, '');
        if (!listBuffer || listBuffer.type !== 'ol') {
          flushList(`${lineIdx}`);
          listBuffer = { type: 'ol', items: [] };
        }
        listBuffer.items.push(content);
        return;
      }

      flushList(`${lineIdx}`);
      blocks.push(
        <p key={`p-${segIdx}-${lineIdx}`} className="my-1.5 leading-7 text-slate-800 dark:text-slate-100">
          {renderInline(line, `p-${segIdx}-${lineIdx}`)}
        </p>
      );
    });

    flushList('end');
  });

  return <div className="text-[15px] break-words">{blocks}</div>;
};
