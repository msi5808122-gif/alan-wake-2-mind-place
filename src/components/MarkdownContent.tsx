import React from 'react';

interface MarkdownContentProps {
  markdown: string;
}

export const MarkdownContent: React.FC<MarkdownContentProps> = ({ markdown }) => {
  const lines = markdown.split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keyPrefix: string) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={`${keyPrefix}-ul`} className="my-3 list-disc space-y-1.5 pl-6 text-[#dfd5c7]">
        {listItems.map((item, idx) => (
          <li key={idx} dir="auto" className="leading-relaxed">
            {renderInline(item)}
          </li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trimEnd();
    const trimmed = line.trim();

    if (!trimmed) {
      flushList(`b-${index}`);
      return;
    }

    if (trimmed.startsWith('- ') || trimmed.startsWith('* ') || /^\d+\.\s/.test(trimmed)) {
      const clean = trimmed.replace(/^(-|\*|\d+\.)\s+/, '');
      listItems.push(clean);
      return;
    }

    flushList(`b-${index}`);

    if (trimmed.startsWith('# ')) {
      blocks.push(
        <h1
          key={`h1-${index}`}
          dir="auto"
          className="font-display border-b border-[#d4a373]/25 pb-2.5 text-2xl font-bold tracking-wide text-[#fff7ea]"
        >
          {renderInline(trimmed.slice(2))}
        </h1>
      );
    } else if (trimmed.startsWith('## ')) {
      blocks.push(
        <h2
          key={`h2-${index}`}
          dir="auto"
          className="mt-5 mb-2 text-lg font-semibold text-[#e89e43]"
        >
          {renderInline(trimmed.slice(3))}
        </h2>
      );
    } else if (trimmed.startsWith('### ')) {
      blocks.push(
        <h3
          key={`h3-${index}`}
          dir="auto"
          className="mt-4 mb-1.5 text-sm font-semibold tracking-wider text-[#e89e43] uppercase"
        >
          {renderInline(trimmed.slice(4))}
        </h3>
      );
    } else if (trimmed.startsWith('> ')) {
      blocks.push(
        <blockquote
          key={`bq-${index}`}
          dir="auto"
          className="my-3 rounded-sm border border-[#e89e43]/30 bg-[#1d150f] px-4 py-2.5 text-sm italic text-[#f3e6d3]"
        >
          {renderInline(trimmed.slice(2))}
        </blockquote>
      );
    } else {
      blocks.push(
        <p key={`p-${index}`} dir="auto" className="my-2.5 text-[14.5px] leading-7 text-[#ddd3c4]">
          {renderInline(trimmed)}
        </p>
      );
    }
  });

  flushList('end');

  return <div className="space-y-1">{blocks}</div>;
};

function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={idx}
          className="font-mono-code mx-0.5 rounded-sm bg-[#241b15] px-1.5 py-0.5 text-[12.5px] text-[#f2b05e]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return (
        <strong key={idx} className="font-semibold text-[#fff4e2]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}
