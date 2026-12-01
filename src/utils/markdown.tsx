import React from 'react';

export function sanitizeMediaUrl(url: string | undefined): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('/src/assets/') || trimmed.startsWith('/assets/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyCounter = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={`b-${keyCounter++}`} className="font-semibold text-neutral-950 dark:text-white">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={`i-${keyCounter++}`} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

interface MarkdownArticleBodyProps {
  content: string;
  inArticleSlot?: React.ReactNode;
}

export const MarkdownArticleBody: React.FC<MarkdownArticleBodyProps> = ({ content, inArticleSlot }) => {
  const rawBlocks = content
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  let paragraphIndex = 0;
  let adInserted = false;

  return (
    <div className="space-y-6 text-[17px] leading-[1.8] text-neutral-800 dark:text-neutral-200">
      {rawBlocks.map((block, index) => {
        const shouldShowAdAfter =
          inArticleSlot && !adInserted && paragraphIndex === 2 && index >= 2;
        if (shouldShowAdAfter) {
          adInserted = true;
        }

        let element: React.ReactNode;

        if (block.startsWith('### ')) {
          element = (
            <h3
              key={`h3-${index}`}
              className="font-serif text-xl sm:text-2xl font-semibold text-neutral-950 dark:text-white pt-4"
            >
              {block.slice(4)}
            </h3>
          );
        } else if (block.startsWith('## ')) {
          element = (
            <h2
              key={`h2-${index}`}
              className="font-serif text-2xl sm:text-[28px] font-semibold text-neutral-950 dark:text-white pt-5 tracking-tight"
            >
              {block.slice(3)}
            </h2>
          );
        } else if (block.startsWith('> ')) {
          const quoteText = block
            .split('\n')
            .map((line) => line.replace(/^>\s?/, ''))
            .join(' ');
          element = (
            <blockquote
              key={`q-${index}`}
              className="my-8 py-6 border-y border-neutral-200 dark:border-neutral-800 font-serif italic text-xl sm:text-2xl leading-relaxed text-neutral-900 dark:text-neutral-100"
            >
              {quoteText}
            </blockquote>
          );
        } else if (block.split('\n').every((line) => /^[-*]\s+/.test(line.trim()))) {
          const items = block.split('\n').map((line) => line.trim().replace(/^[-*]\s+/, ''));
          element = (
            <ul
              key={`ul-${index}`}
              className="space-y-3 pl-5 list-disc marker:text-red-700 dark:marker:text-red-500"
            >
              {items.map((item, idx) => (
                <li key={`li-${idx}`} className="pl-1">
                  {renderInlineFormatting(item)}
                </li>
              ))}
            </ul>
          );
        } else {
          const isLeadParagraph = paragraphIndex === 0;
          paragraphIndex += 1;
          element = (
            <p
              key={`p-${index}`}
              className={isLeadParagraph ? 'editorial-dropcap' : undefined}
            >
              {renderInlineFormatting(block.replace(/\n/g, ' '))}
            </p>
          );
        }

        return (
          <React.Fragment key={`blk-${index}`}>
            {element}
            {shouldShowAdAfter ? <div className="my-8">{inArticleSlot}</div> : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};
